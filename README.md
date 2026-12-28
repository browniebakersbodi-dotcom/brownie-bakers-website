# Brownie Bakers Website

Customer website + staff/owner dashboards (sanitized public copy).

- Live site is deployed separately on Hostinger; this repo is for editing.
- Mobile flow: Amazon-style bottom bar — Home / You / Cart / Menu / AI, each full page; Menu has a left category rail + right grid (`frontend/assets/js/amazon-flow.js`).
- Secrets are NOT in this repo. Copy `backend/config/config.example.php` to `backend/config/config.php` on the server and set real values there / via environment variables. Never commit `config.php`.
