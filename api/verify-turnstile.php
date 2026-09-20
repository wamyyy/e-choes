<?php
/**
 * API Route: /api/verify-turnstile.php
 * Cloudflare Turnstile Server-Side Verification in PHP
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Méthode non autorisée. Utilisez la méthode POST.'
    ]);
    exit;
}

$secretKey = getenv('TURNSTILE_SECRET_KEY') ?: '0x4AAAAAAE9_n3RawCiYz9swB8CUh9KkQSc';
$verifyUrl = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

// Récupération des données POST (JSON ou Form-Data)
$inputRaw = file_get_contents('php://input');
$data = json_decode($inputRaw, true) ?: $_POST;

$token = $data['cf-turnstile-response'] ?? $data['turnstileToken'] ?? $data['token'] ?? null;

if (!$token) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Jeton de vérification Turnstile manquant.'
    ]);
    exit;
}

// Récupération de l'adresse IP client
$remoteIp = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? $_SERVER['HTTP_CLIENT_IP'] ?? $_SERVER['REMOTE_ADDR'] ?? '';
if (strpos($remoteIp, ',') !== false) {
    $remoteIp = trim(explode(',', $remoteIp)[0]);
}

// Requête POST vers Cloudflare Turnstile
$postFields = [
    'secret' => $secretKey,
    'response' => $token
];
if (!empty($remoteIp)) {
    $postFields['remoteip'] = $remoteIp;
}

$ch = curl_init($verifyUrl);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($postFields));
curl_setopt($ch, CURLOPT_TIMEOUT, 10);
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($response === false) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Impossible de contacter l\'API Cloudflare.'
    ]);
    exit;
}

$cfResult = json_decode($response, true);

if (!empty($cfResult['success'])) {
    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'Vérification Turnstile réussie.'
    ]);
} else {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'La vérification de sécurité a échoué. Veuillez réessayer.',
        'errors' => $cfResult['error-codes'] ?? []
    ]);
}
