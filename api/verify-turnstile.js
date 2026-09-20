/**
 * API Route: /api/verify-turnstile
 * Cloudflare Turnstile Server-Side Verification Endpoint
 * Compatible with Vercel Serverless Functions & Node.js
 */

const TURNSTILE_SECRET_KEY = process.env.TURNSTILE_SECRET_KEY || '0x4AAAAAAE9_n3RawCiYz9swB8CUh9KkQSc';
const CLOUDFLARE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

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
    const token = body['cf-turnstile-response'] || body.turnstileToken || body.token;

    // 1. Check if token is present
    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Jeton de vérification Turnstile manquant.'
      });
    }

    // 2. Extract client remote IP
    const clientIp = 
      req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      req.headers['x-real-ip'] ||
      req.socket?.remoteAddress ||
      '';

    // 3. Prepare POST data for Cloudflare Turnstile
    const formData = new URLSearchParams();
    formData.append('secret', TURNSTILE_SECRET_KEY);
    formData.append('response', token);
    if (clientIp) {
      formData.append('remoteip', clientIp);
    }

    // 4. Send POST request to Cloudflare Turnstile API
    const cfResponse = await fetch(CLOUDFLARE_VERIFY_URL, {
      method: 'POST',
      body: formData,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });

    const cfData = await cfResponse.json();

    // 5. Verify response
    if (cfData.success) {
      return res.status(200).json({
        success: true,
        message: 'Vérification de sécurité réussie.',
        challenge_ts: cfData.challenge_ts,
        hostname: cfData.hostname
      });
    } else {
      console.warn('[Turnstile Backend] Échec vérification Cloudflare:', cfData['error-codes']);
      return res.status(400).json({
        success: false,
        message: 'La vérification de sécurité a échoué. Veuillez réessayer.',
        errors: cfData['error-codes'] || []
      });
    }
  } catch (error) {
    console.error('[Turnstile Backend Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur interne lors de la vérification de sécurité.'
    });
  }
}
