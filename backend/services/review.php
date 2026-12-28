<?php
require_once __DIR__ . '/security.php';

function bb_review(array $d): void {
    try {
        $cfg = bb_config();
        $url = trim((string)($cfg['gas_webhook_url'] ?? ''));
        $secret = (string)($cfg['gas_webhook_secret'] ?? '');
        if ($url === '' || $secret === '') {
            return;
        }
        // SSRF guard: only allow Google Apps Script HTTPS endpoint
        if (strpos($url, 'https://script.google.com/') !== 0) {
            return;
        }

        $summary = (string)($d['summary'] ?? '');
        $fields = is_array($d['fields'] ?? null) ? $d['fields'] : [];
        $isCart = strpos($summary, 'Your Cart') !== false;
        $isCake = false;
        foreach ($fields as $k => $v) {
            if (preg_match('/flavour|flavor|weight|name on cake|cake/i', (string)$k)) {
                $isCake = true;
            }
        }
        if (!$isCart && !$isCake) {
            return;
        }

        $get = function (array $patterns) use ($fields): string {
            foreach ($fields as $k => $v) {
                foreach ($patterns as $p) {
                    if (preg_match($p, (string)$k)) {
                        return trim((string)$v);
                    }
                }
            }
            return '';
        };

        $branch = trim((string)($d['branch'] ?? ''));
        if ($branch === '') {
            $branch = $get(['/your shop/i', '/branch/i', '/shop/i']);
        }
        if ($branch === '') {
            $branch = 'BODI';
        }
        $name = $get(['/your name/i', '/^name$/i']);
        if ($name === '') {
            $name = (string)($d['name'] ?? '');
        }
        $phone = $get(['/mobile/i', '/phone/i']);
        if ($phone === '') {
            $phone = (string)($d['phone'] ?? '');
        }

        $item = '';
        if (!empty($d['items']) && is_array($d['items'])) {
            $parts = [];
            foreach (array_slice($d['items'], 0, 20) as $it) {
                if (is_array($it) && !empty($it['name'])) {
                    $parts[] = trim((string)$it['name']) . ' x' . max(1, intval($it['qty'] ?? 1));
                }
            }
            $item = implode(', ', $parts);
        }
        if ($item === '' && $isCart) {
            $lines = array_values(array_filter(array_map('trim', preg_split('/\n+/', $summary))));
            $a = array_search('Your Cart', $lines, true);
            if ($a !== false) {
                $item = $lines[$a + 1] ?? '';
                foreach (array_slice($lines, $a + 1, 8) as $ln) {
                    if (ctype_digit($ln)) {
                        $item .= ' x' . $ln;
                        break;
                    }
                }
            }
        }
        if ($item === '') {
            $item = trim($get(['/flavour/i', '/flavor/i', '/item/i']) . ' ' . $get(['/weight/i']));
        }

        $cakeName = $get(['/name on cake/i']);
        $total = floatval($d['amount'] ?? ($d['total'] ?? 0));
        $tz = new DateTimeZone('Asia/Kolkata');
        $now = new DateTime('now', $tz);
        $bucket = intval(time() / 600);
        $oid = !empty($d['order_id'])
            ? (string)$d['order_id']
            : 'WEB-' . substr(sha1($phone . '|' . $total . '|' . $item . '|' . $branch . '|' . $bucket), 0, 10);

        $payload = [
            'secret' => $secret,
            'order_id' => $oid,
            'date' => $now->format('Y-m-d'),
            'branch' => strtoupper($branch),
            'customer_name' => $name,
            'phone' => $phone,
            'item' => $item,
            'name_on_cake' => $cakeName,
            'total' => $total,
            'payment_method' => (string)($d['payment_method'] ?? ''),
            'payment_id' => (string)($d['payment_id'] ?? ''),
            'payment_verified' => !empty($d['payment_verified']),
        ];

        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => json_encode($payload),
            CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 8,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_MAXREDIRS => 3,
        ]);
        $res = curl_exec($ch);
        $code = curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
        curl_close($ch);

        $safeRes = preg_replace('/[\r\n]+/', ' ', substr((string)$res, 0, 400));
        $logFile = bb_private_dir() . '/review.log';
        @file_put_contents($logFile, date('c') . ' ' . $oid . ' HTTP ' . $code . ' ' . $safeRes . "\n", FILE_APPEND | LOCK_EX);
        @chmod($logFile, 0640);
    } catch (Throwable $e) {
        $safeErr = preg_replace('/[\r\n]+/', ' ', substr($e->getMessage(), 0, 400));
        $logFile = bb_private_dir() . '/review.log';
        @file_put_contents($logFile, date('c') . ' ERROR ' . $safeErr . "\n", FILE_APPEND | LOCK_EX);
        @chmod($logFile, 0640);
    }
}
