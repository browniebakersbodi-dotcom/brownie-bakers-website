<?php
require_once dirname(__DIR__) . '/services/security.php';

bb_require_post();

// Per-IP rate limit: max 30 login submissions per 10 minutes
if (bb_is_rate_limited('login', 30, 600, true)) {
    bb_json_response(['ok' => false, 'error' => 'Too many requests'], 429);
}

$raw = bb_read_json_body(4096);
$name = bb_clean_str($raw['name'] ?? '', 100);
$mobileRaw = bb_clean_str($raw['mobile'] ?? '', 20);
$digits = preg_replace('/\D/', '', $mobileRaw);
$mobile = strlen($digits) >= 10 ? substr($digits, -10) : '';

if ($name !== '' || $mobile !== '') {
    $entry = [
        'name' => $name,
        'mobile' => $mobile,
        'received_at' => date('c'),
    ];
    $loginsFile = bb_private_dir() . '/logins.json';
    @file_put_contents($loginsFile, json_encode($entry, JSON_UNESCAPED_UNICODE) . PHP_EOL, FILE_APPEND | LOCK_EX);
    @chmod($loginsFile, 0640);
}

bb_json_response(['ok' => true]);
