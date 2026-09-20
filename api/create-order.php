<?php
/**
 * API Route: /api/create-order.php
 * Order Controller with Cloudflare Turnstile Verification in PHP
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
    echo json_encode(['success' => false, 'message' => 'Méthode non autorisée. Utilisez POST.']);
    exit;
}

$secretKey = getenv('TURNSTILE_SECRET_KEY') ?: '0x4AAAAAAE9_n3RawCiYz9swB8CUh9KkQSc';
$verifyUrl = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

$supabaseUrl = getenv('SUPABASE_URL') ?: 'https://aagwbecelhmdwmwsulzf.supabase.co';
$supabaseKey = getenv('SUPABASE_ANON_KEY') ?: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFhZ3diZWNlbGhtZHdtd3N1bHpmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk0MDcwMzEsImV4cCI6MjEwNDk4MzAzMX0.TdDThHk9WuOtgWSN5CvOlA5ToPGxz1cxcAk-SvcBs1s';

$inputRaw = file_get_contents('php://input');
$data = json_decode($inputRaw, true) ?: $_POST;

// 1. Récupère le paramètre cf-turnstile-response envoyé depuis le formulaire
$token = $data['cf-turnstile-response'] ?? $data['turnstileToken'] ?? $data['token'] ?? null;

if (!$token) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'La vérification de sécurité est obligatoire (jeton Turnstile manquant).'
    ]);
    exit;
}

// Récupération de l'adresse IP client
$remoteIp = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? $_SERVER['HTTP_CLIENT_IP'] ?? $_SERVER['REMOTE_ADDR'] ?? '';
if (strpos($remoteIp, ',') !== false) {
    $remoteIp = trim(explode(',', $remoteIp)[0]);
}

// 2. Envoie une requête POST à l'API de vérification Cloudflare Turnstile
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
$cfResponse = curl_exec($ch);
curl_close($ch);

$cfResult = json_decode($cfResponse, true);

// 3. Vérifie la réponse JSON renvoyée par Cloudflare
if (empty($cfResult['success'])) {
    http_response_code(403);
    echo json_encode([
        'success' => false,
        'message' => 'La vérification de sécurité a échoué. Veuillez réessayer.',
        'errors' => $cfResult['error-codes'] ?? []
    ]);
    exit;
}

// 4. Si success est true -> Poursuivre le traitement et enregistrer la commande
$order = $data['order'] ?? null;
$items = $data['items'] ?? [];
$authUserId = $data['authUserId'] ?? null;

if (!$order) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Données de commande manquantes.']);
    exit;
}

// Insertion dans Supabase table 'orders'
$orderPayload = [
    'id' => $order['id'],
    'customer_id' => $authUserId,
    'customer_name' => $order['client_name'] ?? '',
    'customer_phone' => $order['client_phone'] ?? '',
    'customer_city' => $order['client_city'] ?? '',
    'customer_address' => $order['client_address'] ?? '',
    'customer_notes' => $order['notes'] ?? '',
    'total_amount' => $order['total_amount'] ?? 0,
    'status' => 'pending',
    'payment_method' => 'cod'
];

$chOrder = curl_init($supabaseUrl . '/rest/v1/orders');
curl_setopt($chOrder, CURLOPT_RETURNTRANSFER, true);
curl_setopt($chOrder, CURLOPT_POST, true);
curl_setopt($chOrder, CURLOPT_POSTFIELDS, json_encode($orderPayload));
curl_setopt($chOrder, CURLOPT_HTTPHEADER, [
    'apikey: ' . $supabaseKey,
    'Authorization: Bearer ' . $supabaseKey,
    'Content-Type: application/json',
    'Prefer: return=minimal'
]);
$orderRes = curl_exec($chOrder);
$orderStatus = curl_getinfo($chOrder, CURLINFO_HTTP_CODE);
curl_close($chOrder);

if ($orderStatus < 200 || $orderStatus >= 300) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Erreur lors de l\'enregistrement dans la base de données.',
        'details' => $orderRes
    ]);
    exit;
}

// Insertion des articles dans Supabase table 'order_items'
if (!empty($items)) {
    $orderItemsPayload = array_map(function($item) use ($order) {
        return [
            'order_id' => $order['id'],
            'product_id' => (int)($item['id'] ?? 1),
            'product_name' => (string)($item['name'] ?? 'Chaussure CasaShoes'),
            'product_price' => (float)($item['price'] ?? 199),
            'size' => (string)($item['size'] ?? '42'),
            'quantity' => (int)($item['quantity'] ?? $item['qty'] ?? 1),
            'image' => (string)($item['image'] ?? '')
        ];
    }, $items);

    $chItems = curl_init($supabaseUrl . '/rest/v1/order_items');
    curl_setopt($chItems, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($chItems, CURLOPT_POST, true);
    curl_setopt($chItems, CURLOPT_POSTFIELDS, json_encode($orderItemsPayload));
    curl_setopt($chItems, CURLOPT_HTTPHEADER, [
        'apikey: ' . $supabaseKey,
        'Authorization: Bearer ' . $supabaseKey,
        'Content-Type: application/json',
        'Prefer: return=minimal'
    ]);
    curl_exec($chItems);
    curl_close($chItems);
}

http_response_code(200);
echo json_encode([
    'success' => true,
    'message' => 'Commande validée et enregistrée avec succès.',
    'orderId' => $order['id']
]);
