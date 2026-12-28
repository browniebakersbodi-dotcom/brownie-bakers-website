(function () {
  function cust() {
    try { return JSON.parse(localStorage.getItem('bb_customer') || '{}'); } catch (e) { return {}; }
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function row(id, icon, label, sub) {
    return '<button type="button" data-a="' + esc(id) + '" style="display:flex;gap:14px;align-items:center;width:100%;background:#fff;border:0;border-bottom:1px solid #F2F2F2;padding:15px 18px;text-align:left;font-size:15px;cursor:pointer;color:#1C1C1C">' +
      '<span style="font-size:20px">' + icon + '</span>' +
      '<span style="flex:1"><b>' + esc(label) + '</b>' + (sub ? '<br><small style="color:#696969">' + sub + '</small>' : '') + '</span>' +
      '<span style="color:#9E9E9E;font-size:18px">\u203a</span></button>';
  }
  function fullLogout() {
    ['bb_customer', 'bb_phone', 'bb_name', 'bb_email', 'bb_address', 'bb_lat', 'bb_lng',
     'bb_last_order_id', 'bb_last_order_mobile', 'bb_order_ids', 'customerName', 'customerPhone']
      .forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
    document.cookie = 'bb_name=; max-age=0; path=/';
    document.cookie = 'bb_phone=; max-age=0; path=/';
    location.reload();
  }

  function show() {
    var c = cust();
    var name = c.name || c.customerName || c.fullName || localStorage.getItem('bb_name') || localStorage.getItem('customerName') || 'Guest';
    var phone = c.phone || c.mobile || c.customerPhone || c.number || localStorage.getItem('bb_phone') || '';
    var email = c.email || localStorage.getItem('bb_email') || '';
    var old = document.getElementById('bb-account');
    if (old) old.remove();

    var d = document.createElement('div');
    d.id = 'bb-account';
    d.style.cssText = 'position:fixed;inset:0;background:#F8F8F8;z-index:99996;overflow:auto;font-family:"DM Sans",system-ui,sans-serif';
    d.innerHTML =
      '<div style="max-width:560px;margin:0 auto;padding:18px 16px 100px">' +
      '<button id="bb-acc-close" type="button" aria-label="Back" style="border:1px solid #E8E8E8;background:#fff;border-radius:50%;width:40px;height:40px;font-size:18px;cursor:pointer;color:#1C1C1C">\u2190</button>' +
      '<div style="display:flex;gap:16px;align-items:center;margin:18px 4px">' +
      '<div style="width:68px;height:68px;border-radius:50%;background:#E23744;color:#fff;display:flex;align-items:center;justify-content:center;font-size:30px;font-weight:700">' + esc(name.charAt(0).toUpperCase()) + '</div>' +
      '<div><h2 style="margin:0;color:#1C1C1C;font-size:22px">' + esc(name) + '</h2>' +
      '<div style="color:#696969;font-size:14px">' + esc(phone) + '</div>' +
      '<div style="color:#696969;font-size:14px">' + esc(email) + '</div></div></div>' +
      '<button id="bb-acc-google" type="button" style="width:100%;background:#fff;border:1px solid #E8E8E8;border-radius:12px;padding:13px;font-size:15px;font-weight:600;margin:0 0 14px;cursor:pointer;color:#1C1C1C"><span style="color:#4285f4;font-weight:800">G</span>&nbsp; Continue with Google</button>' +
      '<div id="bb-acc-body" style="background:#fff;border:1px solid #E8E8E8;border-radius:16px;overflow:hidden;box-shadow:0 2px 12px rgba(28,28,28,.05)">' +
      row('edit', '\u270f\ufe0f', 'Edit profile', 'Name, mobile, email') +
      row('orders', '\ud83e\uddfe', 'Your orders', '<span id="bb-acc-orders">Loading...</span>') +
      row('address', '\ud83d\udccd', 'Address book', esc(localStorage.getItem('bb_address') || 'Add your delivery address')) +
      row('fav', '\u2764\ufe0f', 'Favourites', 'Your saved items') +
      row('feedback', '\ud83d\udcac', 'Feedback', 'Tell us how we did') +
      row('about', '\u2139\ufe0f', 'About', 'Brownie Bakers \u00b7 Bodi \u00b7 Chinnamanur \u00b7 Cumbum') +
      row('settings', '\u2699\ufe0f', 'Settings', 'Language: ' + esc(localStorage.getItem('bb-lang') || 'tanglish')) +
      row('logout', '\ud83d\udeaa', 'Log out', '') +
      '</div><div id="bb-acc-detail" style="margin-top:14px"></div></div>';
    document.body.appendChild(d);
    document.body.style.overflow = 'hidden';

    document.getElementById('bb-acc-close').onclick = function () {
      d.remove();
      document.body.style.overflow = '';
    };

    var gb = document.getElementById('bb-acc-google');
    if (c.google || email) {
      if (gb) gb.remove();
    } else if (gb) {
      gb.onclick = function () {
        var btn = this;
        var cid = window.BB_GOOGLE_CLIENT_ID;
        if (!cid) { alert('Google Sign-In is not configured yet.'); return; }
        function init() {
          google.accounts.id.initialize({
            client_id: cid,
            callback: function (r) {
              try {
                var p = JSON.parse(atob(r.credential.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
                var cc = cust();
                cc.name = p.name || cc.name || '';
                cc.email = p.email || '';
                cc.google = true;
                localStorage.setItem('bb_customer', JSON.stringify(cc));
                if (cc.name) localStorage.setItem('bb_name', cc.name);
                if (cc.email) localStorage.setItem('bb_email', cc.email);
                location.reload();
              } catch (e) {}
            }
          });
          var holder = document.createElement('div');
          holder.style.cssText = 'display:flex;justify-content:center;margin:0 0 14px';
          btn.replaceWith(holder);
          google.accounts.id.renderButton(holder, { theme: 'outline', size: 'large', text: 'continue_with', width: 320 });
        }
        if (window.google && google.accounts) init();
        else {
          var sc = document.createElement('script');
          sc.src = 'https://accounts.google.com/gsi/client';
          sc.onload = init;
          document.head.appendChild(sc);
        }
      };
    }

    if (phone || localStorage.getItem('bb_last_order_id')) {
      fetch('/staff-dashboard.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'customer_status',
          phone: phone,
          order_id: localStorage.getItem('bb_last_order_id') || ''
        })
      }).then(function (r) { return r.json(); }).then(function (j) {
        var os = (j && j.orders) || [];
        var p = os.filter(function (x) {
          var t = Date.parse(x.created_at || '');
          return (!t || Date.now() - t < 172800000) && !/deliver|cancel|complete/i.test(String(x.status || ''));
        }).length;
        var e = document.getElementById('bb-acc-orders');
        if (e) e.textContent = os.length + ' orders \u00b7 ' + p + ' active';
      }).catch(function () {});
    } else {
      var ordEl = document.getElementById('bb-acc-orders');
      if (ordEl) ordEl.textContent = 'Track your orders';
    }

    d.querySelectorAll('[data-a]').forEach(function (b) {
      b.onclick = function () {
        var a = b.getAttribute('data-a');
        var det = document.getElementById('bb-acc-detail');
        setTimeout(function () { det.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 80);
        var box = 'background:#fff;border:1px solid #E8E8E8;border-radius:16px;padding:18px';
        var inp = 'width:100%;padding:12px;border:1px solid #D8D8D8;border-radius:10px;margin:6px 0 12px;box-sizing:border-box;font-size:16px';
        var btn = 'background:#E23744;color:#fff;border:0;border-radius:10px;padding:12px 22px;font-weight:700;width:100%;cursor:pointer';

        if (a === 'logout') {
          fullLogout();
        } else if (a === 'orders') {
          d.remove();
          document.body.style.overflow = '';
          if (window.bbOpenOrdersOnly) window.bbOpenOrdersOnly();
        } else if (a === 'edit') {
          det.innerHTML = '<div style="' + box + '"><h3 style="margin:0 0 12px">Edit profile</h3>Name<input id="bb-e-name" style="' + inp + '" value="' + esc(name) + '">Mobile<input id="bb-e-phone" inputmode="tel" style="' + inp + '" value="' + esc(phone) + '">Email<input id="bb-e-email" type="email" style="' + inp + '" value="' + esc(email) + '"><button id="bb-e-save" type="button" style="' + btn + '">Save profile</button></div>';
          document.getElementById('bb-e-save').onclick = function () {
            var n = document.getElementById('bb-e-name').value.trim();
            var p = document.getElementById('bb-e-phone').value.replace(/\D/g, '').slice(-10);
            var e = document.getElementById('bb-e-email').value.trim();
            var cc = cust();
            cc.name = n; cc.phone = p; cc.mobile = p; cc.email = e;
            localStorage.setItem('bb_customer', JSON.stringify(cc));
            localStorage.setItem('bb_phone', p);
            localStorage.setItem('customerPhone', p);
            localStorage.setItem('bb_email', e);
            localStorage.setItem('bb_name', n);
            show();
          };
        } else if (a === 'address') {
          var savedLat = localStorage.getItem('bb_lat');
          var savedLng = localStorage.getItem('bb_lng');
          det.innerHTML = '<div style="' + box + '"><h3 style="margin:0 0 12px">Address book</h3><div id="bb-map" style="height:260px;border-radius:12px;overflow:hidden;background:#F2F2F2"></div><button id="bb-loc" type="button" style="' + btn + ';margin:12px 0">\ud83d\udccd Use current location</button><div id="bb-pin" style="color:#696969;margin-bottom:8px;font-size:13px">' + (savedLat && savedLng ? 'Pin: ' + esc(savedLat) + ', ' + esc(savedLng) : 'Tap the map to drop a pin') + '</div><textarea id="bb-addr" rows="3" style="' + inp + '" placeholder="Full delivery address">' + esc(localStorage.getItem('bb_address') || '') + '</textarea><button id="bb-addr-save" type="button" style="' + btn + '">Save address</button></div>';
          var lat = parseFloat(savedLat || '10.0104');
          var lng = parseFloat(savedLng || '77.3497');
          if (isNaN(lat)) lat = 10.0104;
          if (isNaN(lng)) lng = 77.3497;
          var map, marker;
          function setPin(a1, b1) {
            lat = a1; lng = b1;
            var pinEl = document.getElementById('bb-pin');
            if (pinEl) pinEl.textContent = 'Pin: ' + a1.toFixed(6) + ', ' + b1.toFixed(6);
            if (marker) marker.setLatLng([a1, b1]);
          }
          function initMap() {
            map = L.map('bb-map').setView([lat, lng], 15);
            L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: 'OpenStreetMap' }).addTo(map);
            marker = L.marker([lat, lng], { draggable: true }).addTo(map);
            marker.on('dragend', function () { var p = marker.getLatLng(); setPin(p.lat, p.lng); });
            map.on('click', function (ev) { setPin(ev.latlng.lat, ev.latlng.lng); });
          }
          if (window.L) initMap();
          else {
            var css = document.createElement('link');
            css.rel = 'stylesheet';
            css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
            document.head.appendChild(css);
            var sc = document.createElement('script');
            sc.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
            sc.onload = initMap;
            document.head.appendChild(sc);
          }
          document.getElementById('bb-loc').onclick = function () {
            navigator.geolocation.getCurrentPosition(function (p) {
              setPin(p.coords.latitude, p.coords.longitude);
              if (map) map.setView([lat, lng], 16);
            }, function () { alert('Please allow location permission.'); });
          };
          document.getElementById('bb-addr-save').onclick = function () {
            localStorage.setItem('bb_address', document.getElementById('bb-addr').value);
            localStorage.setItem('bb_lat', String(lat));
            localStorage.setItem('bb_lng', String(lng));
            show();
          };
        } else if (a === 'fav') {
          var favs = [];
          Object.keys(localStorage).forEach(function (k) {
            if (/fav/i.test(k)) {
              try {
                var v = JSON.parse(localStorage.getItem(k));
                if (Array.isArray(v)) favs = favs.concat(v);
              } catch (e) {}
            }
          });
          det.innerHTML = '<div style="' + box + '"><h3 style="margin:0 0 10px">Favourites</h3>' + (favs.length ? favs.map(function (f) { return '<p style="margin:6px 0">' + esc(f.name || f) + '</p>'; }).join('') : '<p style="color:#696969">No favourites yet. Tap the heart on any item.</p>') + '</div>';
        } else if (a === 'feedback') {
          det.innerHTML = '<div style="' + box + '"><h3 style="margin:0 0 10px">Feedback</h3><textarea id="bb-fb" rows="4" style="' + inp + '" placeholder="Share your feedback..."></textarea><button id="bb-fb-send" type="button" style="' + btn + '">Send feedback</button></div>';
          document.getElementById('bb-fb-send').onclick = function () {
            location.href = 'mailto:browniebakersbodi@gmail.com?subject=Brownie%20Bakers%20feedback&body=' + encodeURIComponent(document.getElementById('bb-fb').value);
          };
        } else if (a === 'about') {
          det.innerHTML = '<div style="' + box + '"><h3 style="margin:0 0 10px">About Brownie Bakers</h3><p style="margin:6px 0">Fresh Cakes, Brownies, Desserts &amp; Pizzas</p><p style="margin:6px 0;color:#696969">Bodi \u00b7 Chinnamanur \u00b7 Cumbum</p><p style="margin:6px 0"><a href="/terms.html">Terms</a> \u00b7 <a href="/privacy.html">Privacy</a> \u00b7 <a href="/refund.html">Refund</a> \u00b7 <a href="/cancellation.html">Cancellation</a></p></div>';
        } else if (a === 'settings') {
          det.innerHTML = '<div style="' + box + '"><h3 style="margin:0 0 10px">Language</h3><button id="bb-lang-t" type="button" style="' + btn + ';margin-bottom:10px">Tanglish</button><button id="bb-lang-e" type="button" style="' + btn + ';background:#1C1C1C">English</button></div>';
          document.getElementById('bb-lang-t').onclick = function () { localStorage.setItem('bb-lang', 'tanglish'); location.reload(); };
          document.getElementById('bb-lang-e').onclick = function () { localStorage.setItem('bb-lang', 'en'); location.reload(); };
        }
      };
    });
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b || b.closest('#bb-account')) return;
    var isAcc = (b.closest('#bb-bottombar, #bb-bottom-nav') && /Account/i.test(b.textContent || '')) ||
      b.id === 'loginBtn' ||
      (b.getAttribute('aria-haspopup') === 'dialog' && /Hi,|Account|Login/i.test(b.textContent || ''));
    if (isAcc) {
      e.preventDefault();
      e.stopPropagation();
      show();
    }
  }, true);
})();
