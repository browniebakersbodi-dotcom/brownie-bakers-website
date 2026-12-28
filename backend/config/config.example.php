<?php
/**
 * Brownie Bakers configuration template.
 * Copy to config.php (or set environment variables in Hostinger hPanel).
 * NEVER commit real secrets or expose this directory publicly.
 */
return [
    // Generate hashes on the server with:
    //   php -r "echo password_hash('YOUR_STRONG_PASSWORD', PASSWORD_DEFAULT), PHP_EOL;"
    'owner_pin_hash' => getenv('BB_OWNER_PIN_HASH') ?: '',
    'staff_pin_hash' => getenv('BB_STAFF_PIN_HASH') ?: '',

    // Optional plain fallback (leave empty once *_pin_hash is set)
    'owner_pin' => getenv('BB_OWNER_PIN') ?: '',
    'staff_pin' => getenv('BB_STAFF_PIN') ?: '',

    // Google Apps Script webhook (rotate this secret after deployment)
    'gas_webhook_url' => getenv('BB_GAS_WEBHOOK_URL') ?: '',
    'gas_webhook_secret' => getenv('BB_GAS_WEBHOOK_SECRET') ?: '',

    // Razorpay API credentials (for server-side Orders API + HMAC signature verification)
    'razorpay_key_id' => getenv('BB_RAZORPAY_KEY_ID') ?: '',
    'razorpay_key_secret' => getenv('BB_RAZORPAY_KEY_SECRET') ?: '',

    // Order notification email addresses
    'order_email_to' => getenv('BB_ORDER_EMAIL_TO') ?: 'orders@example.com',
    'order_email_from' => getenv('BB_ORDER_EMAIL_FROM') ?: 'orders@browniebakers.in',

    // Google Custom Search JSON API (for live Google cake images in Brownie AI)
    'google_cse_api_key' => getenv('BB_GOOGLE_CSE_API_KEY') ?: '',
    'google_cse_cx' => getenv('BB_GOOGLE_CSE_CX') ?: '',

    // Optional: set explicit path outside public_html, e.g. '/home/user/bb-private'
    'private_dir' => getenv('BB_PRIVATE_DIR') ?: '',
];
