<?php
require_once dirname(__DIR__) . '/services/security.php';

bb_require_post();

// Per-IP rate limit: max 20 payment order creations per 10 minutes
if (bb_is_rate_limited('rzp_create', 20, 600, true)) {
    bb_json_response(['ok' => false, 'error' => 'Too many requests. Please wait and try again.'], 429);
}

$cfg = bb_config();
$keyId = trim((string)($cfg['razorpay_key_id'] ?? ''));
$keySecret = trim((string)($cfg['razorpay_key_secret'] ?? ''));

if ($keyId === '' || $keySecret === '') {
    bb_json_response([
        'ok' => false,
        'error' => 'Server-side Razorpay secret is not configured yet.',
        'configured' => false,
    ], 503);
}

$raw = bb_read_json_body(16384);
$items = [];
if (isset($raw['items']) && is_array($raw['items'])) {
    foreach (array_slice($raw['items'], 0, 50) as $it) {
        if (!is_array($it)) {
            continue;
        }
        $rawPrice = floatval($it['price'] ?? 0);
        if (!is_finite($rawPrice) || $rawPrice < 0) {
            bb_json_response(['ok' => false, 'error' => 'Invalid item price'], 400);
        }
        $items[] = [
            'name' => bb_clean_str($it['name'] ?? ($it['title'] ?? ''), 120),
            'qty' => max(1, min(500, intval($it['qty'] ?? ($it['quantity'] ?? 1)))),
            'price' => min(1000000.0, $rawPrice),
        ];
    }
}

$amount = 0.0;
if (!empty($items)) {
    $calc = bb_recompute_total($items);
    // Always enforce catalog prices for matched items; never let an unmatched item lower the total
    if ($calc['matched'] > 0) {
        $amount = $calc['total'];
    } else {
        $amount = max($calc['total'], floatval($raw['amount'] ?? 0));
    }
} else {
    $amount = floatval($raw['amount'] ?? 0);
}

if (!is_finite($amount) || $amount < 1 || $amount > 1000000) {
    bb_json_response(['ok' => false, 'error' => 'Invalid order amount'], 400);
}

$amountPaise = (int)round($amount * 100);
$receipt = 'bb_' . date('YmdHis') . '_' . substr(bin2hex(random_bytes(4)), 0, 8);

$payload = [
    'amount' => $amountPaise,
    'currency' => 'INR',
    'receipt' => $receipt,
    'payment_capture' => 1,
];

$ch = curl_init('https://api.razorpay.com/v1/orders');
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_USERPWD => $keyId . ':' . $keySecret,
    CURLOPT_POSTFIELDS => json_encode($payload),
    CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 10,
]);
$resp = curl_exec($ch);
$httpCode = (int)curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
$curlErr = curl_error($ch);
curl_close($ch);

if ($curlErr !== '' || $httpCode < 200 || $httpCode >= 300) {
    bb_json_response(['ok' => false, 'error' => 'Failed to create Razorpay order'], 502);
}

$data = json_decode((string)$resp, true);
if (!is_array($data) || empty($data['id'])) {
    bb_json_response(['ok' => false, 'error' => 'Unexpected Razorpay response'], 502);
}

$rzpOrderId = (string)$data['id'];

// Persist order binding for amount + replay verification in order.php
$rzpOrders = bb_load_json_file('rzp_orders.json', []);
$rzpOrders[$rzpOrderId] = [
    'amount_paise' => $amountPaise,
    'amount' => round($amount, 2),
    'receipt' => $receipt,
    'used' => false,
    'created_at' => date('c'),
];
if (count($rzpOrders) > 2000) {
    $rzpOrders = array_slice($rzpOrders, -2000, null, true);
}
bb_save_json_file('rzp_orders.json', $rzpOrders);

bb_json_response([
    'ok' => true,
    'key' => $keyId,
    'order_id' => $rzpOrderId,
    'amount_paise' => $amountPaise,
    'amount' => round($amount, 2),
    'currency' => 'INR',
    'receipt' => $receipt,
]);
