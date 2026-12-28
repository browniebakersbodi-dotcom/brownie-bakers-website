# Brownie Bakers Website

Customer website + staff/owner dashboards (sanitized public copy).

- Live site is deployed separately on Hostinger; this repo is for editing.
- Mobile flow: Amazon-style bottom bar — Home / You / Cart / Menu / AI, each full page; Menu has a left category rail + right grid (`frontend/assets/js/amazon-flow.js`).
- Secrets are NOT in this repo. Copy `backend/config/config.example.php` to `backend/config/config.php` on the server and set real values there / via environment variables. Never commit `config.php`.

## Organised bb-fix files
- `frontend/assets/css/bb-fixes.css` — all former inline `bb-*` style blocks from home HTML, order preserved (incl. cart-bottom v31).
- `frontend/assets/js/bb-fixes.js` — all former inline `bb-*` script blocks from home HTML, order preserved.
- `frontend/assets/js/bb-owner.js` — former inline owner recent script.
- `frontend/assets/js/checkout-v28.js` — Razorpay checkout with UPI intent (GPay/PhonePe/Paytm); key is a placeholder in this public repo.
- `frontend/assets/css/amazon-flow.css` + `frontend/assets/js/amazon-flow.js` — Amazon-style mobile flow.
Home HTML files link bb-fixes.css/js before amazon-flow.js. Live site is deployed separately; this repo copy is sanitized.
