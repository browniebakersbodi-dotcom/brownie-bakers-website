<?php
require_once dirname(__DIR__) . '/services/security.php';

bb_require_post();

// Per-IP rate limit: max 30 searches per 10 minutes
if (bb_is_rate_limited('cake_search', 30, 600, true)) {
    bb_json_response(['ok' => false, 'error' => 'Too many searches. Please wait a moment.'], 429);
}

$raw = bb_read_json_body(2048);
$query = bb_clean_str($raw['query'] ?? '', 140);
if ($query === '') {
    bb_json_response(['ok' => false, 'error' => 'Missing query'], 400);
}

// Keep search focused on cake designs
if (stripos($query, 'cake') === false) {
    $query .= ' cake design';
}

$googleUrl = 'https://www.google.com/search?udm=2&q=' . rawurlencode($query);
$cfg = bb_config();
$apiKey = trim((string)($cfg['google_cse_api_key'] ?? ''));
$cx = trim((string)($cfg['google_cse_cx'] ?? ''));

if ($apiKey === '' || $cx === '') {
    bb_json_response([
        'ok' => true,
        'configured' => false,
        'query' => $query,
        'search_url' => $googleUrl,
        'results' => [],
    ]);
}

// 24-hour file cache inside private/cache to save Google API quota
$cacheDir = bb_private_dir() . '/cache';
if (!is_dir($cacheDir)) {
    @mkdir($cacheDir, 0750, true);
}
$cacheFile = $cacheDir . '/cse_' . sha1(strtolower($query)) . '.json';
if (file_exists($cacheFile) && (time() - filemtime($cacheFile)) < 86400) {
    $cached = json_decode((string)file_get_contents($cacheFile), true);
    if (is_array($cached)) {
        bb_json_response($cached);
    }
}

$endpoint = 'https://www.googleapis.com/customsearch/v1?' . http_build_query([
    'key' => $apiKey,
    'cx' => $cx,
    'q' => $query,
    'searchType' => 'image',
    'num' => 6,
    'safe' => 'active',
    'imgType' => 'photo',
]);

$ch = curl_init($endpoint);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 8,
    CURLOPT_FOLLOWLOCATION => false,
]);
$body = curl_exec($ch);
$httpCode = (int)curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
$curlErr = curl_error($ch);
curl_close($ch);

if ($curlErr !== '' || $httpCode < 200 || $httpCode >= 300) {
    bb_json_response([
        'ok' => true,
        'configured' => true,
        'query' => $query,
        'search_url' => $googleUrl,
        'results' => [],
        'error' => 'Google lookup temporarily unavailable',
    ]);
}

$json = json_decode((string)$body, true);
$items = is_array($json['items'] ?? null) ? $json['items'] : [];
$results = [];
foreach ($items as $it) {
    if (!is_array($it)) {
        continue;
    }
    $img = (string)($it['link'] ?? '');
    $thumb = (string)($it['image']['thumbnailLink'] ?? $img);
    $ctx = (string)($it['image']['contextLink'] ?? $googleUrl);
    if (!preg_match('#^https?://#i', $img) || !preg_match('#^https?://#i', $ctx)) {
        continue;
    }
    $results[] = [
        'title' => bb_clean_str($it['title'] ?? 'Cake design', 120),
        'image' => $img,
        'thumb' => preg_match('#^https?://#i', $thumb) ? $thumb : $img,
        'context_link' => $ctx,
        'source' => bb_clean_str($it['displayLink'] ?? '', 80),
    ];
}

$response = [
    'ok' => true,
    'configured' => true,
    'query' => $query,
    'search_url' => $googleUrl,
    'results' => $results,
];
@file_put_contents($cacheFile, json_encode($response), LOCK_EX);
bb_json_response($response);
