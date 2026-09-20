/**
 * API Route: /api/create-order
 * Order Creation & Turnstile Verification Controller
 * Compatible with Vercel Serverless Functions & Node.js
 */

const TURNSTILE_SECRET_KEY = process.env.TURNSTILE_SECRET_KEY || '0x4AAAAAAE9_n3RawCiYz9swB8CUh9KkQSc';
const CLOUDFLARE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://aagwbecelhmdwmwsulzf.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFhZ3diZWNlbGhtZHdtd3N1bHpmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk0MDcwMzEsImV4cCI6MjEwNDk4MzAzMX0.TdDThHk9WuOtgWSN5CvOlA5ToPGxz1cxcAk-SvcBs1s';

export default async function handler(req, res) {
  // CORS configuration
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      message: 'Méthode non autorisée. Utilisez la méthode POST.'
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    
    // 1. Récupère le paramètre cf-turnstile-response envoyé depuis le formulaire
    const turnstileToken = body['cf-turnstile-response'] || body.turnstileToken || body.token;

    if (!turnstileToken) {
      return res.status(400).json({
        success: false,
        message: 'La vérification de sécurité est obligatoire (jeton Turnstile manquant).'
      });
    }

    // Récupération de l'adresse IP du client
    const clientIp = 
      req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      req.headers['x-real-ip'] ||
      req.socket?.remoteAddress ||
      '';

    // 2. Envoie une requête POST à l'API de vérification Cloudflare Turnstile
    const formData = new URLSearchParams();
    formData.append('secret', TURNSTILE_SECRET_KEY);
    formData.append('response', turnstileToken);
    if (clientIp) {
      formData.append('remoteip', clientIp);
    }

    const cfResponse = await fetch(CLOUDFLARE_VERIFY_URL, {
      method: 'POST',
      body: formData,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });

    const cfData = await cfResponse.json();

    // 3. Vérifie la réponse JSON renvoyée par Cloudflare
    if (!cfData.success) {
      console.warn('[Order Controller] Turnstile verification failed:', cfData['error-codes']);
      return res.status(403).json({
        success: false,
        message: 'La vérification de sécurité a échoué. Veuillez réessayer.',
        errors: cfData['error-codes'] || []
      });
    }

    // 4. Si success est true -> Poursuivre le traitement et enregistrer la commande
    const orderData = body.order;
    const itemsData = body.items || [];
    const authUserId = body.authUserId || null;

    if (!orderData) {
      return res.status(400).json({
        success: false,
        message: 'Données de commande manquantes.'
      });
    }

    // Insertion dans Supabase (table 'orders')
    const supabaseOrderPayload = {
      id: orderData.id,
      customer_id: authUserId,
      customer_name: orderData.client_name,
      customer_phone: orderData.client_phone,
      customer_city: orderData.client_city,
      customer_address: orderData.client_address,
      customer_notes: orderData.notes,
      total_amount: orderData.total_amount,
      status: 'pending',
      payment_method: 'cod'
    };

    const orderInsertRes = await fetch(`${SUPABASE_URL}/rest/v1/orders`, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify(supabaseOrderPayload)
    });

    if (!orderInsertRes.ok) {
      const errText = await orderInsertRes.text();
      console.error('[Order Controller] Supabase order insert error:', errText);
      return res.status(500).json({
        success: false,
        message: 'Erreur lors de l\'enregistrement de la commande dans la base de données.',
        details: errText
      });
    }

    // Insertion des articles dans 'order_items'
    if (itemsData.length > 0) {
      const orderItems = itemsData.map(item => ({
        order_id: orderData.id,
        product_id: Number(item.id) || 1,
        product_name: String(item.name || 'Chaussure CasaShoes'),
        product_price: Number(item.price) || 199,
        size: String(item.size || '42'),
        quantity: Number(item.quantity || item.qty || 1),
        image: item.image || ''
      }));

      const itemsInsertRes = await fetch(`${SUPABASE_URL}/rest/v1/order_items`, {
        method: 'POST',
        headers: {
          'apikey': SUPABASE_KEY,
          'Authorization': `Bearer ${SUPABASE_KEY}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify(orderItems)
      });

      if (!itemsInsertRes.ok) {
        console.warn('[Order Controller] Supabase order_items insert warning:', await itemsInsertRes.text());
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Commande validée et enregistrée avec succès.',
      orderId: orderData.id
    });

  } catch (error) {
    console.error('[Order Controller Fatal Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors du traitement de la commande.'
    });
  }
}
