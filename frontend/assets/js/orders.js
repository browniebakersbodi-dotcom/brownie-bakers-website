(function () {
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function active(label) {
    document.querySelectorAll('#bb-bottombar button, #bb-bottom-nav button').forEach(function (b) {
      var on = (b.textContent || '').indexOf(label) > -1;
      b.classList.toggle('bb-z-active', on);
      b.style.color = on ? '#E23744' : '';
      b.style.background = on ? '#FFF5F6' : '';
      b.style.fontWeight = on ? '700' : '';
    });
  }

  function close() {
    var d = document.getElementById('bb-orders-page');
    if (d) d.remove();
    document.body.style.overflow = '';
    active('Home');
  }

  function show() {
    close();
    active('Orders');
    var c = {};
    try { c = JSON.parse(localStorage.getItem('bb_customer') || '{}'); } catch (e) {}
    var phone = localStorage.getItem('bb_last_order_mobile') || localStorage.getItem('bb_phone') || c.phone || c.mobile || '';
    var ids = [];
    try { ids = JSON.parse(localStorage.getItem('bb_order_ids') || '[]'); } catch (e) {}
    var lastId = localStorage.getItem('bb_last_order_id') || '';
    if (lastId && ids.indexOf(lastId) < 0) ids.unshift(lastId);

    var d = document.createElement('div');
    d.id = 'bb-orders-page';
    d.style.cssText = 'position:fixed;inset:0;background:#F8F8F8;z-index:99996;overflow:auto;font-family:"DM Sans",system-ui,sans-serif';
    d.innerHTML =
      '<div style="max-width:600px;margin:0 auto;padding:18px 16px 100px">' +
      '<div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">' +
      '<button id="bb-ord-close" type="button" aria-label="Back" style="border:1px solid #E8E8E8;background:#fff;border-radius:50%;width:40px;height:40px;font-size:18px;cursor:pointer;color:#1C1C1C">\u2190</button>' +
      '<div><h2 style="color:#1C1C1C;margin:0;font-size:22px;font-weight:700">Your Orders</h2><div style="color:#696969;font-size:13px">Live order status</div></div>' +
      '</div>' +
      '<div id="bb-ord-list" style="color:#696969;text-align:center;padding:30px">Loading your orders...</div>' +
      '</div>';
    document.body.appendChild(d);
    document.body.style.overflow = 'hidden';
    document.getElementById('bb-ord-close').onclick = close;

    function load() {
      var el = document.getElementById('bb-ord-list');
      if (!el) return;
      if (!phone && !ids.length) {
        el.innerHTML = '<div style="background:#fff;border:1px solid #E8E8E8;border-radius:16px;padding:32px;text-align:center;color:#696969">No orders yet. Add something delicious from the menu!</div>';
        return;
      }
      fetch('/staff-dashboard.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'customer_status',
          phone: phone,
          order_id: lastId,
          order_ids: ids.slice(0, 10)
        })
      })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          var os = (j && j.orders) || [];
          var listEl = document.getElementById('bb-ord-list');
          if (!listEl) return;
          if (!os.length) {
            listEl.innerHTML = '<div style="background:#fff;border:1px solid #E8E8E8;border-radius:16px;padding:32px;text-align:center;color:#696969">No orders found yet.</div>';
            return;
          }
          var steps = ['New', 'Received', 'Preparing', 'Ready', 'Delivered'];
          listEl.innerHTML = os.slice(0, 10).map(function (o) {
            var st = o.status || 'New';
            var idx = steps.indexOf(st);
            if (idx < 0) idx = 0;
            var its = Array.isArray(o.items) ? o.items : [];
            var itemsHtml = its.length
              ? its.map(function (i) {
                  var q = parseInt(i.qty || i.quantity || 1, 10) || 1;
                  return esc(q) + ' \u00d7 ' + esc(i.name || i.title || 'Item') + (i.price ? ' \u2014 \u20b9' + esc(i.price) : '');
                }).join('<br>')
              : esc(o.items_text || o.summary || 'Items');
            var tot = o.total || its.reduce(function (a, i) {
              return a + (Number(i.price) || 0) * (Number(i.qty || i.quantity) || 1);
            }, 0);
            var tl = steps.map(function (s, i) {
              var done = i <= idx;
              var cur = i === idx;
              return '<span style="flex:1;text-align:center;font-size:11px;color:' + (done ? '#E23744' : '#9E9E9E') + ';font-weight:' + (cur ? '700' : '500') + '">' + (done ? '\u25cf' : '\u25cb') + '<br>' + esc(s) + '</span>';
            }).join('');
            return '<div style="background:#fff;border:1px solid #E8E8E8;border-radius:16px;padding:18px;margin-bottom:14px;text-align:left;box-shadow:0 2px 12px rgba(28,28,28,.06)">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">' +
              '<b style="color:#1C1C1C;font-size:15px">Order #' + esc(o.id) + '</b>' +
              '<span style="background:#FFF5F6;color:#E23744;border:1px solid #F7C6CA;border-radius:999px;padding:4px 12px;font-weight:700;font-size:12px">' + esc(st) + '</span>' +
              '</div>' +
              '<div style="color:#4F4F4F;margin:10px 0;font-size:14px;line-height:1.5">' + itemsHtml + '</div>' +
              '<div style="display:flex;margin:14px 0 8px;padding-top:10px;border-top:1px dashed #E8E8E8">' + tl + '</div>' +
              '<div style="display:flex;justify-content:space-between;color:#1C1C1C;font-size:14px;padding-top:8px;border-top:1px solid #F2F2F2">' +
              '<span style="color:#696969">' + esc(o.branch || '') + (o.table ? ' \u00b7 Table ' + esc(o.table) : '') + '</span>' +
              '<b>\u20b9' + esc(tot || 0) + '</b>' +
              '</div></div>';
          }).join('');
        })
        .catch(function () {
          var listEl = document.getElementById('bb-ord-list');
          if (listEl) listEl.innerHTML = '<div style="background:#fff;border:1px solid #E8E8E8;border-radius:16px;padding:24px;color:#C62828">Could not load orders. Please try again.</div>';
        });
    }

    load();
    d._t = setInterval(load, 15000);
    var origRemove = d.remove.bind(d);
    d.remove = function () {
      clearInterval(d._t);
      origRemove();
    };
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('button,a');
    if (!b || b.closest('#bb-orders-page') || b.closest('#bb-account')) return;
    var inBar = b.closest && (b.closest('#bb-bottombar') || b.closest('#bb-bottom-nav'));
    if (inBar) {
      var label = b.textContent || '';
      if (/Orders/i.test(label)) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        show();
      } else {
        close();
      }
      return;
    }
    if (/^(track order|your orders|my orders)$/i.test((b.textContent || '').trim())) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      show();
    }
  }, true);

  window.bbOpenOrdersOnly = show;
})();
