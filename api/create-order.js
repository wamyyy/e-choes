/**
 * CasaShoes — POST /api/create-order  (Vercel serverless function)
 *
 * 1. Verifies the Cloudflare Turnstile token server-side with the SECRET key
 *    (read from the TURNSTILE_SECRET_KEY environment variable — never hardcoded).
 * 2. Only if verification succeeds, writes the order + items to Supabase.
 */

const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://aagwbecelhmdwmwsulzf.supabase.co';
// Public anon key (same one used in js/supabase-client.js). Inserts are allowed by RLS policies.
const SUPABASE_KEY =
  process.env.SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFhZ3diZWNlbGhtZHdtd3N1bHpmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk0MDcwMzEsImV4cCI6MjEwNDk4MzAzMX0.TdDThHk9WuOtgWSN5CvOlA5ToPGxz1cxcAk-SvcBs1s';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ORDER_ID_RE = /^CS-\d{4,10}$/;

function send(res, status, body) {
  res.status(status).setHeader('Cache-Control', 'no-store');
  res.json(body);
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body); } catch (e) { return null; }
  }
  return null;
}

function clientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (fwd) return String(fwd).split(',')[0].trim();
  return req.headers['x-real-ip'] || undefined;
}

async function verifyTurnstile(token, ip) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    return { ok: false, config: true, codes: ['missing-secret-env'] };
  }
  const form = new URLSearchParams();
  form.append('secret', secret);
  form.append('response', token);
  if (ip) form.append('remoteip', ip);

  const r = await fetch(TURNSTILE_VERIFY_URL, { method: 'POST', body: form });
  const data = await r.json();
  return { ok: data.success === true, codes: data['error-codes'] || [] };
}

async function sb(path, rows) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal'
    },
    body: JSON.stringify(rows)
  });
  if (!r.ok) {
    const text = await r.text().catch(() => '');
    const err = new Error(`Supabase ${path} ${r.status}: ${text}`);
    err.status = r.status;
    throw err;
  }
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { success: false, message: 'Method not allowed.' });
  }

  const body = await readBody(req);
  if (!body) return send(res, 400, { success: false, message: 'Requête invalide.' });

  // ---- 1. Turnstile verification ----
  const token = body['cf-turnstile-response'];
  if (!token || typeof token !== 'string') {
    return send(res, 400, { success: false, message: 'Veuillez compléter la vérification de sécurité.' });
  }

  try {
    const v = await verifyTurnstile(token, clientIp(req));
    if (v.config) {
      console.error('[create-order] TURNSTILE_SECRET_KEY is not set in the environment.');
      return send(res, 500, { success: false, message: 'Configuration serveur manquante (Turnstile).' });
    }
    if (!v.ok) {
      console.warn('[create-order] Turnstile rejected:', v.codes);
      return send(res, 403, {
        success: false,
        message: 'La vérification de sécurité a échoué. Veuillez réessayer.'
      });
    }
  } catch (e) {
    console.error('[create-order] Turnstile request failed:', e);
    return send(res, 502, { success: false, message: 'Impossible de vérifier la sécurité. Réessayez.' });
  }

  // ---- 2. Validate order ----
  const order = body.order || {};
  const items = Array.isArray(body.items) ? body.items : [];

  const name = String(order.client_name || '').trim();
  const phone = String(order.client_phone || '').trim();
  const city = String(order.client_city || '').trim();
  const address = String(order.client_address || '').trim();
  const total = Number(order.total_amount);
  const orderId = String(order.id || '');

  if (!ORDER_ID_RE.test(orderId) || !name || !phone || !city || !address || !(total >= 0) || items.length === 0 || items.length > 50) {
    return send(res, 400, { success: false, message: 'Données de commande invalides.' });
  }

  const customerId = UUID_RE.test(String(body.authUserId || '')) ? body.authUserId : null;

  // ---- 3. Save to Supabase ----
  try {
    await sb('orders', [{
      id: orderId,
      customer_id: customerId,
      customer_name: name.slice(0, 200),
      customer_phone: phone.slice(0, 50),
      customer_city: city.slice(0, 100),
      customer_address: address.slice(0, 500),
      customer_notes: String(order.notes || '').slice(0, 1000),
      total_amount: total,
      status: 'pending',
      payment_method: 'cod'
    }]);
  } catch (e) {
    console.error('[create-order] orders insert failed:', e.message);
    if (e.status === 409) {
      return send(res, 409, { success: false, message: 'Cette commande existe déjà ou est invalide.' });
    }
    return send(res, 500, { success: false, message: "Erreur d'enregistrement de la commande." });
  }

  try {
    await sb('order_items', items.map((it) => ({
      order_id: orderId,
      product_id: Number(it.id) || 1,
      product_name: String(it.name || 'Chaussure CasaShoes').slice(0, 200),
      product_price: Number(it.price) || 0,
      size: String(it.size || '42'),
      quantity: Math.max(1, Math.min(99, Number(it.quantity || it.qty || 1))),
      image: String(it.image || '').slice(0, 500)
    })));
  } catch (e) {
    // Order itself is saved; don't fail the customer over item rows.
    console.warn('[create-order] order_items insert failed:', e.message);
  }

  return send(res, 200, { success: true, orderId });
};
