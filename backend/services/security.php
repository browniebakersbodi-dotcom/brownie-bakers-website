<?php
/**
 * Shared security, config, storage, and validation helpers.
 */

function bb_config(): array {
    static $cfg = null;
    if ($cfg !== null) {
        return $cfg;
    }
    $file = dirname(__DIR__) . '/config/config.php';
    $loaded = file_exists($file) ? require $file : [];
    $cfg = is_array($loaded) ? $loaded : [];
    return $cfg;
}

function bb_private_dir(): string {
    static $dir = null;
    if ($dir !== null) {
        return $dir;
    }
    $cfg = bb_config();
    $custom = trim((string)($cfg['private_dir'] ?? ''));
    if ($custom !== '') {
        $dir = rtrim($custom, '/\\');
    } else {
        // Prefer private/ located OUTSIDE public_html if it exists
        $outside = dirname(__DIR__, 3) . '/private';
        $inside = dirname(__DIR__, 2) . '/private';
        $dir = is_dir($outside) ? $outside : $inside;
    }
    if (!is_dir($dir)) {
        @mkdir($dir, 0750, true);
    }
    // Defense-in-depth: ensure .htaccess blocks HTTP access if private/ is inside public_html
    $ht = $dir . '/.htaccess';
    if (is_dir($dir) && !file_exists($ht)) {
        @file_put_contents(
            $ht,
            "<IfModule mod_authz_core.c>\n    Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n    Order allow,deny\n    Deny from all\n</IfModule>\n",
            LOCK_EX
        );
    }
    return $dir;
}

function bb_is_https(): bool {
    if (!empty($_SERVER['HTTPS']) && strtolower((string)$_SERVER['HTTPS']) !== 'off') {
        return true;
    }
    $proto = strtolower((string)($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? ''));
    return $proto === 'https' || ((int)($_SERVER['SERVER_PORT'] ?? 0) === 443);
}

function bb_json_response(array $data, int $code = 200): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: no-store, no-cache, must-revalidate');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function bb_require_post(): void {
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
        header('Allow: POST');
        bb_json_response(['ok' => false, 'error' => 'Method not allowed'], 405);
    }
}

function bb_read_json_body(int $maxBytes = 32768): array {
    $len = (int)($_SERVER['CONTENT_LENGTH'] ?? 0);
    if ($len > $maxBytes) {
        bb_json_response(['ok' => false, 'error' => 'Payload too large'], 413);
    }
    $raw = file_get_contents('php://input', false, null, 0, $maxBytes + 1);
    if ($raw === false || $raw === '' || strlen($raw) > $maxBytes) {
        bb_json_response(['ok' => false, 'error' => 'Invalid or oversized payload'], 400);
    }
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        bb_json_response(['ok' => false, 'error' => 'Invalid JSON'], 400);
    }
    return $data;
}

function bb_client_ip(): string {
    return (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown');
}

function bb_ratelimit_path(string $bucket): string {
    $dir = bb_private_dir() . '/ratelimit';
    if (!is_dir($dir)) {
        @mkdir($dir, 0750, true);
    }
    $safe = preg_replace('/[^a-zA-Z0-9_-]/', '', $bucket);
    return $dir . '/' . $safe . '_' . sha1(bb_client_ip()) . '.json';
}

function bb_is_rate_limited(string $bucket, int $maxHits, int $windowSeconds, bool $increment = true): bool {
    $file = bb_ratelimit_path($bucket);
    $now = time();
    $fh = @fopen($file, 'c+');
    if (!$fh) {
        return false;
    }
    flock($fh, LOCK_EX);
    $raw = stream_get_contents($fh);
    $hits = json_decode($raw ?: '[]', true);
    if (!is_array($hits)) {
        $hits = [];
    }
    $hits = array_values(array_filter($hits, function ($t) use ($now, $windowSeconds) {
        return is_int($t) && ($now - $t) < $windowSeconds;
    }));
    $limited = count($hits) >= $maxHits;
    if ($increment && !$limited) {
        $hits[] = $now;
    }
    ftruncate($fh, 0);
    rewind($fh);
    fwrite($fh, json_encode($hits));
    fflush($fh);
    flock($fh, LOCK_UN);
    fclose($fh);
    @chmod($file, 0640);
    return $limited;
}

function bb_record_failure(string $bucket, int $windowSeconds = 900): void {
    bb_is_rate_limited($bucket, PHP_INT_MAX, $windowSeconds, true);
}

function bb_clear_failures(string $bucket): void {
    $file = bb_ratelimit_path($bucket);
    if (file_exists($file)) {
        @unlink($file);
    }
}

function bb_clean_str($value, int $maxLen = 300): string {
    if (!is_scalar($value)) {
        return '';
    }
    $s = str_replace("\0", '', (string)$value);
    $s = trim($s);
    if (function_exists('mb_substr')) {
        return mb_substr($s, 0, $maxLen, 'UTF-8');
    }
    return substr($s, 0, $maxLen);
}

function bb_verify_pin(string $provided, string $hashKey, string $plainKey): bool {
    if ($provided === '') {
        return false;
    }
    $cfg = bb_config();
    $hash = (string)($cfg[$hashKey] ?? '');
    if ($hash !== '') {
        return password_verify($provided, $hash);
    }
    $plain = (string)($cfg[$plainKey] ?? '');
    if ($plain === '') {
        return false;
    }
    return hash_equals($plain, $provided);
}

function bb_extract_pin(array $body): string {
    $headerPin = (string)($_SERVER['HTTP_X_AUTH_PIN'] ?? '');
    if ($headerPin !== '') {
        return bb_clean_str($headerPin, 128);
    }
    return bb_clean_str($body['pin'] ?? '', 128);
}

function bb_read_jsonl(string $filename, int $maxLines = 5000): array {
    $path = bb_private_dir() . '/' . basename($filename);
    if (!file_exists($path)) {
        return [];
    }
    $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if (!is_array($lines)) {
        return [];
    }
    if (count($lines) > $maxLines) {
        $lines = array_slice($lines, -$maxLines);
    }
    $out = [];
    foreach ($lines as $line) {
        $decoded = json_decode($line, true);
        if (is_array($decoded)) {
            $out[] = $decoded;
        }
    }
    return array_reverse($out);
}

function bb_load_json_file(string $filename, array $default = []): array {
    $path = bb_private_dir() . '/' . basename($filename);
    if (!is_file($path)) {
        return $default;
    }
    $raw = @file_get_contents($path);
    $decoded = json_decode($raw ?: '', true);
    return is_array($decoded) ? $decoded : $default;
}

function bb_save_json_file(string $filename, array $data): bool {
    $encoded = json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    if ($encoded === false) {
        return false;
    }
    $path = bb_private_dir() . '/' . basename($filename);
    $fp = @fopen($path, 'c+');
    if (!$fp) {
        return false;
    }
    flock($fp, LOCK_EX);
    ftruncate($fp, 0);
    rewind($fp);
    $ok = fwrite($fp, $encoded) !== false;
    fflush($fp);
    flock($fp, LOCK_UN);
    fclose($fp);
    @chmod($path, 0640);
    return $ok;
}

function bb_menu_catalog(): array {
    static $menu = null;
    if ($menu !== null) {
        return $menu;
    }
    $file = dirname(__DIR__) . '/config/menu.json';
    if (!file_exists($file)) {
        $menu = [];
        return $menu;
    }
    $decoded = json_decode((string)file_get_contents($file), true);
    $menu = is_array($decoded) ? $decoded : [];
    return $menu;
}

/**
 * Recomputes the total from backend/config/menu.json for known items.
 * Returns ['total' => float, 'matched' => int, 'unmatched' => array].
 */
function bb_recompute_total(array $items): array {
    $catalog = bb_menu_catalog();
    $total = 0.0;
    $matched = 0;
    $unmatched = [];
    foreach ($items as $it) {
        $name = strtolower(trim((string)($it['name'] ?? '')));
        $qty = max(1, min(500, intval($it['qty'] ?? 1)));
        $rawPrice = floatval($it['price'] ?? 0);
        $clientPrice = (is_finite($rawPrice) && $rawPrice >= 0) ? min(1000000.0, $rawPrice) : 0.0;
        if ($name !== '' && isset($catalog[$name]['prices']) && is_array($catalog[$name]['prices'])) {
            $allowed = array_map('floatval', $catalog[$name]['prices']);
            $chosen = null;
            foreach ($allowed as $ap) {
                if (abs($ap - $clientPrice) < 0.01) {
                    $chosen = $ap;
                    break;
                }
            }
            if ($chosen === null) {
                $chosen = $allowed[0];
            }
            $total += $chosen * $qty;
            $matched++;
        } else {
            $total += $clientPrice * $qty;
            $unmatched[] = $name;
        }
    }
    return ['total' => round($total, 2), 'matched' => $matched, 'unmatched' => $unmatched];
}
