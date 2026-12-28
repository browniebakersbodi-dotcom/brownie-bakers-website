/* Brownie Bakers — Cart & Modal Fallback (Zomato-styled, conflict-free) */
(function () {
  function cart() {
    try { return JSON.parse(localStorage.getItem('bb_cart') || '[]'); } catch (e) { return []; }
  }
  function setCart(c) {
    localStorage.setItem('bb_cart', JSON.stringify(c));
    window.cart = c;
    badge();
  }
  function total(c) {
    return c.reduce(function (s, i) { return s + (+i.price || 0) * (+i.qty || 1); }, 0);
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }
  function toast(m) {
    var t = document.createElement('div');
    t.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(88px + env(safe-area-inset-bottom,0px));z-index:10001;background:#1C1C1C;color:#fff;padding:11px 18px;border-radius:10px;font-weight:600;box-shadow:0 8px 24px rgba(0,0,0,.28);max-width:90vw;text-align:center;font-family:system-ui,sans-serif';
    t.textContent = m;
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2200);
  }
  function badge() {
    var n = cart().reduce(function (s, i) { return s + (+i.qty || 1); }, 0);
    document.querySelectorAll('#bb-bottombar button').forEach(function (b) {
      if (!/cart/i.test(b.textContent || '')) return;
      var s = b.querySelector('.bb-badge');
      if (n > 0) {
        if (!s) { s = document.createElement('span'); s.className = 'bb-badge'; b.appendChild(s); }
        s.textContent = String(n);
      } else if (s) {
        s.remove();
      }
    });
  }
  function closeModal() {
    var m = document.getElementById('bbModal');
    if (m) m.remove();
  }
  function modal(html) {
    closeModal();
    var m = document.createElement('div');
    m.id = 'bbModal';
    m.style.cssText = 'position:fixed;inset:0;background:rgba(28,28,28,.55);z-index:10000;display:flex;align-items:flex-end;justify-content:center;font-family:system-ui,sans-serif';
    m.innerHTML = '<div style="background:#fff;width:100%;max-width:520px;max-height:90dvh;overflow:auto;border-radius:20px 20px 0 0;padding:22px 20px calc(24px + env(safe-area-inset-bottom,0px))">' + html + '</div>';
    m.addEventListener('click', function (e) { if (e.target === m) closeModal(); });
    document.body.appendChild(m);
  }

  window.bbClose = closeModal;
  window.bbQty = function (x, d) {
    var c = cart();
    if (!c[x]) return;
    c[x].qty = (+c[x].qty || 1) + d;
    if (c[x].qty < 1) c.splice(x, 1);
    setCart(c);
    window.bbShowCart();
  };
  window.bbShowCart = function () {
    var c = cart();
    window.cart = c;
    var btn = 'background:#E23744;color:#fff;border:0;border-radius:10px;padding:13px 18px;font-weight:700;width:100%;margin-top:12px;cursor:pointer;font-size:15px';
    var btn2 = 'background:#F8F8F8;color:#1C1C1C;border:1px solid #E8E8E8;border-radius:10px;padding:12px 18px;font-weight:600;width:100%;margin-top:8px;cursor:pointer;font-size:14px';
    if (!c.length) {
      modal('<h3 style="margin:0 0 8px">Your cart is empty</h3><p style="color:#696969;margin:0 0 14px">Add a fresh cake, brownie, pizza or dessert from the menu.</p><button type="button" style="' + btn + '" onclick="bbClose()">Browse menu</button>');
      return;
    }
    var rows = c.map(function (i, x) {
      var lineTotal = (+i.price || 0) * (+i.qty || 1);
      return '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #F2F2F2"><span><b>' + esc(i.name) + '</b><br><small style="color:#696969">\u20b9' + (+i.price || 0) + ' \u00d7 ' + (+i.qty || 1) + '</small></span><span style="text-align:right"><button type="button" onclick="bbQty(' + x + ',-1)" style="border:1px solid #E23744;background:#FFF5F6;color:#E23744;border-radius:6px;width:28px;height:28px;font-weight:700;cursor:pointer">\u2212</button> ' + (+i.qty || 1) + ' <button type="button" onclick="bbQty(' + x + ',1)" style="border:1px solid #E23744;background:#FFF5F6;color:#E23744;border-radius:6px;width:28px;height:28px;font-weight:700;cursor:pointer">+</button><br><b>\u20b9' + lineTotal + '</b></span></div>';
    }).join('');
    modal('<h3 style="margin:0 0 12px">Your cart</h3>' + rows + '<div style="display:flex;justify-content:space-between;padding:12px 0;font-size:17px"><b>Total</b><b>\u20b9' + total(c) + '</b></div><button type="button" style="' + btn + '" onclick="bbCheckout()">Proceed to checkout</button><button type="button" style="' + btn2 + '" onclick="bbClose()">Continue shopping</button>');
  };
  window.bbCheckout = function () {
    var c = cart();
    if (!c.length) { window.bbShowCart(); return; }
    var cu = {};
    try { cu = JSON.parse(localStorage.getItem('bb_customer') || '{}'); } catch (e) {}
    var inp = 'width:100%;padding:11px;border:1px solid #D8D8D8;border-radius:10px;margin:6px 0 12px;font-size:16px;box-sizing:border-box';
    var btn = 'background:#E23744;color:#fff;border:0;border-radius:10px;padding:13px 18px;font-weight:700;width:100%;margin-top:8px;cursor:pointer;font-size:15px';
    var btn2 = 'background:#F8F8F8;color:#1C1C1C;border:1px solid #E8E8E8;border-radius:10px;padding:11px 18px;font-weight:600;width:100%;margin-top:8px;cursor:pointer;font-size:14px';
    modal('<h3 style="margin:0 0 12px">Checkout</h3>' +
      '<div style="display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid #F2F2F2;margin-bottom:10px"><b>Total</b><b>\u20b9' + total(c) + '</b></div>' +
      '<label style="font-size:14px;font-weight:600">Name<input id="bbName" style="' + inp + '" value="' + esc(cu.name || '') + '" placeholder="Your name"></label>' +
      '<label style="font-size:14px;font-weight:600">Phone<input id="bbPhone" inputmode="tel" style="' + inp + '" value="' + esc(cu.phone || '') + '" placeholder="10-digit mobile number"></label>' +
      '<label style="font-size:14px;font-weight:600">Address<textarea id="bbAddr" style="' + inp + '" placeholder="Delivery address">' + esc(cu.address || '') + '</textarea></label>' +
      '<label style="font-size:14px;font-weight:600">Payment<select id="bbPay" style="' + inp + '"><option value="Cash / GPay at shop">Cash / GPay at shop</option><option value="UPI">UPI (QR shared on confirmation)</option></select></label>' +
      '<button type="button" style="' + btn + '" onclick="bbPlaceOrder()">Place order</button>' +
      '<button type="button" style="' + btn2 + '" onclick="bbShowCart()">Back to cart</button>');
  };
  window.bbPlaceOrder = function () {
    var c = cart();
    var name = document.getElementById('bbName').value.trim();
    var phone = document.getElementById('bbPhone').value.replace(/\D/g, '').slice(-10);
    var addr = document.getElementById('bbAddr').value.trim();
    var pay = document.getElementById('bbPay').value;
    if (!/^[6-9]\d{9}$/.test(phone)) { alert('Please enter a valid 10-digit mobile number'); return; }
    if (!addr) { alert('Please enter your delivery address'); return; }
    localStorage.setItem('bb_customer', JSON.stringify({ name: name, phone: phone, address: addr }));
    localStorage.setItem('bb_name', name);
    localStorage.setItem('bb_phone', phone);
    var amt = total(c);
    var summary = 'Your Cart\n' + c.map(function (i) { return i.name + ' x' + (+i.qty || 1) + ' \u20b9' + ((+i.price || 0) * (+i.qty || 1)); }).join('\n') + '\nTotal \u20b9' + amt;
    var order = {
      amount: amt,
      payment_method: pay,
      items: c,
      summary: summary,
      branch: localStorage.getItem('bb_branch') || 'bodi',
      fields: { 'Your name': name, '10-digit mobile number': phone, 'Delivery address': addr, 'Your shop': localStorage.getItem('bb_branch') || 'Bodi' }
    };
    fetch('/order.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(order) })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
      .then(function (d) {
        if (!d || !d.ok) { alert((d && d.error) || 'Could not place order. Please try again.'); return; }
        var oid = d.order_id || d.id || 'WEB';
        localStorage.setItem('bb_last_order_id', oid);
        localStorage.setItem('bb_last_order_mobile', phone);
        setCart([]);
        closeModal();
        toast('Order confirmed! #' + oid);
      })
      .catch(function () { alert('Network error. Please try again.'); });
  };
  window.bbAdd = function (name, price) {
    if (!name || !price) return;
    var c = cart();
    var f = c.find(function (i) { return i.name === name && +i.price === +price; });
    if (f) f.qty = (+f.qty || 1) + 1;
    else c.push({ name: name, price: +price, qty: 1 });
    setCart(c);
    toast(name + ' added to cart');
  };
  window.cart = cart();
})();
