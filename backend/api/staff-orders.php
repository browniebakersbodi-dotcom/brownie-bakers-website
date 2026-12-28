<?php
require_once dirname(__DIR__) . '/services/security.php';

bb_require_post();

// Brute-force lockout: max 10 failed PIN attempts per 15 minutes per IP
if (bb_is_rate_limited('staff_auth_fail', 10, 900, false)) {
    bb_json_response(['ok' => false, 'error' => 'Too many failed attempts. Try again in 15 minutes.'], 429);
}

$body = bb_read_json_body(4096);
$pin = bb_extract_pin($body);

if (!bb_verify_pin($pin, 'staff_pin_hash', 'staff_pin')) {
    bb_record_failure('staff_auth_fail', 900);
    usleep(350000);
    bb_json_response(['ok' => false, 'error' => 'Invalid PIN'], 403);
}

bb_clear_failures('staff_auth_fail');

$orders = bb_read_jsonl('orders.json');
$branch = strtolower(bb_clean_str($body['branch'] ?? '', 40));
if ($branch !== '' && $branch !== 'all') {
    $norm = function ($val): string {
        $s = strtolower(trim((string)$val));
        if (strpos($s, 'cumbum') !== false || $s === 'cbm') return 'cumbum';
        if (strpos($s, 'chinnamanur') !== false || $s === 'cmr') return 'chinnamanur';
        if (strpos($s, 'bodi') !== false) return 'bodi';
        return $s;
    };
    $target = $norm($branch);
    $orders = array_values(array_filter($orders, function ($o) use ($norm, $target) {
        if (!is_array($o)) return false;
        $fields = is_array($o['fields'] ?? null) ? $o['fields'] : [];
        $candidate = $o['branch'] ?? ($fields['branch'] ?? ($fields['Branch'] ?? ($fields['Your shop'] ?? ($fields['shop'] ?? ''))));
        if ($candidate !== '') {
            return $norm($candidate) === $target;
        }
        return false;
    }));
}

bb_json_response(['ok' => true, 'orders' => $orders]);
