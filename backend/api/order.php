<?php
require_once dirname(__DIR__) . '/services/security.php';
require_once dirname(__DIR__) . '/services/review.php';

bb_require_post();

// Per-IP rate limit: max 20 order submissions per 10 minutes
if (bb_is_rate_limited('order', 20, 600, true)) {
    bb_json_response(['ok' => false, 'error' => 'Too many requests. Please wait and try again.'], 429);
}

$raw = bb_read_json_body(32768);

// Sanitize & bound allowed fields (prevents disk exhaustion & junk keys)
$amount = isset($raw['amount']) ? floatval($raw['amount']) : 0.0;
if (!is_finite($amount) || $amount < 0 || $amount > 1000000) {
    bb_json_response(['ok' => false, 'error' => 'Invalid amount'], 400);
}

$fields = [];
if (isset($raw['fields']) && is_array($raw['fields'])) {
    $count = 0;
    foreach ($raw['fields'] as $k => $v) {
        if ($count >= 40) {
            break;
        }
        $ck = bb_clean_str($k, 80);
        if ($ck !== '') {
            $fields[$ck] = bb_clean_str($v, 300);
            $count++;
        }
    }
}

$branch = bb_clean_str($raw['branch'] ?? ($fields['branch'] ?? ($fields['Branch'] ?? ($fields['Your shop'] ?? ''))), 60);
$table = bb_clean_str($raw['table'] ?? ($raw['table_no'] ?? ($fields['table'] ?? ($fields['Table'] ?? ''))), 30);
$orderType = bb_clean_str($raw['order_type'] ?? ($raw['fulfilment'] ?? ''), 40);

$items = [];
if (isset($raw['items']) && is_array($raw['items'])) {
    foreach (array_slice($raw['items'], 0, 50) as $it) {
        if (!is_array($it)) {
            continue;
        }
        $rawPrice = floatval($it['price'] ?? 0);
        $items[] = [
            'name' => bb_clean_str($it['name'] ?? ($it['title'] ?? ''), 120),
            'qty' => max(1, min(500, intval($it['qty'] ?? ($it['quantity'] ?? 1)))),
            'price' => (is_finite($rawPrice) && $rawPrice >= 0) ? min(1000000.0, $rawPrice) : 0.0,
            'weight' => bb_clean_str($it['weight'] ?? '', 40),
            'flavour' => bb_clean_str($it['flavour'] ?? ($it['flavor'] ?? ''), 60),
        ];
    }
}

$paymentMethod = bb_clean_str($raw['payment_method'] ?? ($raw['method'] ?? ''), 100);
$paymentId = bb_clean_str($raw['payment_id'] ?? '', 100);
$razorpayOrderId = bb_clean_str($raw['razorpay_order_id'] ?? '', 100);
$razorpaySig = bb_clean_str($raw['razorpay_signature'] ?? '', 256);

// Server-side catalog total recomputation
$serverComputedAmount = null;
$priceMismatch = false;
$clientSubmittedAmount = $amount;
if (!empty($items)) {
    $calc = bb_recompute_total($items);
    $serverComputedAmount = $calc['total'];
    if ($calc['matched'] > 0 && empty($calc['unmatched'])) {
        if (abs($serverComputedAmount - $amount) > 1.0) {
            $priceMismatch = true;
            // Enforce authoritative catalog total so client cannot tamper with order amount
            $amount = $serverComputedAmount;
        }
    } elseif ($calc['matched'] > 0 && $amount < $serverComputedAmount - 1.0) {
        $priceMismatch = true;
        $amount = $serverComputedAmount;
    }
}

// Server-side Razorpay signature + order binding + replay verification
$cfg = bb_config();
$rzpSecret = (string)($cfg['razorpay_key_secret'] ?? '');
$paymentVerified = false;
if (stripos($paymentMethod, 'razorpay') !== false) {
    if ($rzpSecret !== '') {
        if ($razorpayOrderId === '' || $paymentId === '' || $razorpaySig === '') {
            bb_json_response(['ok' => false, 'error' => 'Missing Razorpay verification parameters'], 400);
        }
        $expected = hash_hmac('sha256', $razorpayOrderId . '|' . $paymentId, $rzpSecret);
        if (!hash_equals($expected, $razorpaySig)) {
            bb_json_response(['ok' => false, 'error' => 'Payment signature verification failed'], 400);
        }
        // Verify Razorpay order was created by our server and has not been replayed
        $rzpOrders = bb_load_json_file('rzp_orders.json', []);
        if (isset($rzpOrders[$razorpayOrderId]) && is_array($rzpOrders[$razorpayOrderId])) {
            $rec = $rzpOrders[$razorpayOrderId];
            if (!empty($rec['used'])) {
                bb_json_response(['ok' => false, 'error' => 'This payment has already been used for another order.'], 409);
            }
            $paidAmount = floatval($rec['amount'] ?? 0);
            if ($paidAmount > 0 && $amount > $paidAmount + 1.0) {
                bb_json_response(['ok' => false, 'error' => 'Paid amount does not match order total.'], 400);
            }
            $amount = $paidAmount > 0 ? $paidAmount : $amount;
            $rzpOrders[$razorpayOrderId]['used'] = true;
            $rzpOrders[$razorpayOrderId]['payment_id'] = $paymentId;
            $rzpOrders[$razorpayOrderId]['used_at'] = date('c');
            bb_save_json_file('rzp_orders.json', $rzpOrders);
        }
        $paymentVerified = true;
    }
}

// Generate cryptographically random order ID (accept valid WEB-* ID if well-formed)
$clientOrderId = bb_clean_str($raw['order_id'] ?? '', 64);
if ($clientOrderId !== '' && preg_match('/^WEB-[A-Z0-9-]{4,32}$/', $clientOrderId)) {
    $id = $clientOrderId;
} else {
    $id = 'WEB-' . strtoupper(bin2hex(random_bytes(4)));
}

$order = [
    'order_id' => $id,
    'id' => $id,
    'amount' => round($amount, 2),
    'payment_method' => $paymentMethod,
    'payment_id' => $paymentId,
    'payment_verified' => $paymentVerified,
    'items' => $items,
    'summary' => bb_clean_str($raw['summary'] ?? ($raw['details'] ?? ''), 3000),
    'fields' => $fields,
    'received_at' => date('c'),
];
if ($branch !== '') {
    $order['branch'] = $branch;
}
if ($table !== '') {
    $order['table'] = $table;
}
if ($orderType !== '') {
    $order['order_type'] = $orderType;
}
if ($razorpayOrderId !== '') {
    $order['razorpay_order_id'] = $razorpayOrderId;
}
if ($serverComputedAmount !== null) {
    $order['server_computed_amount'] = $serverComputedAmount;
    $order['price_mismatch'] = $priceMismatch;
    if ($priceMismatch) {
        $order['client_submitted_amount'] = $clientSubmittedAmount;
    }
}

$ordersFile = bb_private_dir() . '/orders.json';
$encodedOrder = json_encode($order, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
if ($encodedOrder === false || @file_put_contents($ordersFile, $encodedOrder . "\n", FILE_APPEND | LOCK_EX) === false) {
    bb_json_response(['ok' => false, 'error' => 'Failed to save order'], 500);
}
@chmod($ordersFile, 0640);

// Return JSON response immediately before running webhook/email
http_response_code(200);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store, no-cache, must-revalidate');
echo json_encode([
    'ok' => true,
    'order_id' => $id,
    'id' => $id,
    'amount' => round($amount, 2),
    'payment_verified' => $paymentVerified,
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

if (function_exists('fastcgi_finish_request')) {
    fastcgi_finish_request();
}

bb_review($order);

$mailTo = trim((string)($cfg['order_email_to'] ?? ''));
$mailFrom = trim((string)($cfg['order_email_from'] ?? 'orders@browniebakers.in'));
if ($mailTo !== '' && filter_var($mailTo, FILTER_VALIDATE_EMAIL) && filter_var($mailFrom, FILTER_VALIDATE_EMAIL)) {
    $subjectId = preg_replace('/[^A-Z0-9-]/', '', $id);
    $body = "New Brownie Bakers order ({$subjectId})\n\n" . json_encode($order, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    $headers = "From: {$mailFrom}\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\n";
    @mail($mailTo, "New Brownie Bakers order #{$subjectId}", $body, $headers);
}
