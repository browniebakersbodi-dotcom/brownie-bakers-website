/*
 * owner-clean-v30.js — clean "Recent orders" view for the owner report.
 *
 * After the existing "View report" action is clicked, this reads the owner pin
 * from #pin and fetches /owner-orders.php using the existing POST {pin} flow
 * (authentication/API behavior is left untouched). It renders ONLY clean order
 * records into #list: order ID, branch, customer name, mobile number, items
 * (qty + price), total, and the payment wording "Cash / GPay at shop".
 *
 * It supports the existing Today / Yesterday / Custom date filter buttons and
 * the date input above Recent orders (default Today), filters by Asia/Kolkata
 * calendar date, shows the selected date's order count and total, and re-renders
 * periodically so older rendering logic cannot overwrite the clean #list output.
 *
 * It never renders raw page text, "Vanakkam", categories, navigation, raw JSON,
 * notes, or the order summary dump.
 */
(function () {
  "use strict";

  var STATE = {
    orders: null,   // fetched orders array, or null
    ready: false,   // pin accepted & orders fetched
    mode: "today",  // today | yesterday | custom
    lastHtml: ""    // last rendered #list HTML (to detect overwrites)
  };

  function el(id) { return document.getElementById(id); }

  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function money(n) {
    var v = parseFloat(n);
    if (isNaN(v)) v = 0;
    return "\u20B9" + Math.round(v).toLocaleString("en-IN");
  }

  // YYYY-MM-DD in the Asia/Kolkata calendar.
  function kolkataDate(d) {
    try {
      return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit"
      }).format(d);
    } catch (e) {
      var y = d.getFullYear();
      var m = String(d.getMonth() + 1).padStart(2, "0");
      var da = String(d.getDate()).padStart(2, "0");
      return y + "-" + m + "-" + da;
    }
  }

  function orderDate(o) {
    var s = o.received_at || o.created_at || o.date || o.order_date || "";
    if (!s) return "";
    var d = new Date(String(s).replace(" ", "T"));
    return isNaN(d) ? "" : kolkataDate(d);
  }

  function targetDate() {
    if (STATE.mode === "today") return kolkataDate(new Date());
    if (STATE.mode === "yesterday") return kolkataDate(new Date(Date.now() - 86400000));
    var inp = el("bbCustomDate");
    return inp && inp.value ? inp.value : "";
  }

  function pickField(o, re) {
    var f = o.fields || {};
    var keys = Object.keys(f);
    for (var i = 0; i < keys.length; i++) {
      if (re.test(keys[i]) && f[keys[i]]) return f[keys[i]];
    }
    return "";
  }

  function orderItems(o) {
    var items = o.items || o.cart;
    if (typeof items === "string") {
      try { items = JSON.parse(items); } catch (e) { return []; }
    }
    return Array.isArray(items) ? items : [];
  }

  // Payment wording: shop cash/UPI/GPay orders always read exactly
  // "Cash / GPay at shop" (replacing any older "UPI / cash at shop" wording).
  function paymentWording(o) {
    var m = String(o.payment_method || o.method || "");
    if (/cash|upi|gpay|at\s*shop/i.test(m)) return "Cash / GPay at shop";
    if (/razorpay/i.test(m)) return "Online (Razorpay)";
    return m ? m : "Cash / GPay at shop";
  }

  function filteredOrders() {
    var all = STATE.orders || [];
    var t = targetDate();
    if (!t) return all.slice();
    return all.filter(function (o) { return orderDate(o) === t; });
  }

  function renderHtml() {
    if (!STATE.ready) return null;
    var list = el("list");
    if (!list) return null;

    var orders = filteredOrders();
    var total = 0;
    orders.forEach(function (o) { total += parseFloat(o.amount) || 0; });

    var label = STATE.mode === "today" ? "Today"
      : STATE.mode === "yesterday" ? "Yesterday" : "Custom";
    var t = targetDate();
    var head =
      "<div style=\"margin-bottom:10px;padding:10px 12px;background:#eef2ff;border-radius:10px;font-size:14px\">" +
      "<b>" + esc(label) + (t ? " (" + esc(t) + ")" : "") + "</b> &middot; " +
      orders.length + " order" + (orders.length === 1 ? "" : "s") + " &middot; " +
      esc(money(total)) + "</div>";

    if (!orders.length) {
      return head + "<p style=\"color:#6b7280\">No orders for this date.</p>";
    }

    var cards = orders.map(function (o) {
      var f = o.fields || {};
      var branch = f["Your shop"] || pickField(o, /shop|branch|location|outlet/i) || o.branch || "";
      var name = f["Your name"] || pickField(o, /^your name$|name$/i) || o.name || o.customer_name || "";
      var mobile = f["10-digit mobile number"] || pickField(o, /mobile|phone|contact/i) || o.phone || "";
      var items = orderItems(o);

      var itemsHtml = items.length
        ? items.map(function (it) {
            var n = it.name || it.item || it.title || "Item";
            var q = parseInt(it.qty || it.quantity || 1, 10) || 1;
            var p = parseFloat(it.price || 0) || 0;
            return "<li style=\"display:flex;justify-content:space-between;gap:12px;padding:4px 0;border-bottom:1px solid #f1f4fb\">" +
              "<span>" + esc(q) + " &times; " + esc(n) + "</span>" +
              "<span>" + esc(money(p)) + "</span></li>";
          }).join("")
        : "<li style=\"padding:4px 0;color:#6b7280\">Items not recorded</li>";

      var oid = o.order_id || "";
      var totalVal = money(o.amount != null ? o.amount : o.total);

      return "<div style=\"background:#fff;border:1px solid #e6ebf5;border-radius:12px;padding:14px;margin:10px 0\">" +
        "<div style=\"display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap\">" +
          "<b style=\"color:#1f4fd8\">" + esc(oid ? "#" + oid : "Order") + "</b>" +
          "<span style=\"color:#6b7280;font-size:13px\">" + esc(branch || "Branch —") + "</span>" +
        "</div>" +
        "<div style=\"margin:8px 0;font-size:14px\">" +
          "<b>" + esc(name || "Customer") + "</b>" + (mobile ? " &middot; " + esc(mobile) : "") +
        "</div>" +
        "<ul style=\"list-style:none;margin:0 0 8px;padding:0\">" + itemsHtml + "</ul>" +
        "<div style=\"display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;border-top:1px solid #e6ebf5;padding-top:8px\">" +
          "<span><b>Total:</b> " + esc(totalVal) + "</span>" +
          "<span>" + esc(paymentWording(o)) + "</span>" +
        "</div>" +
      "</div>";
    }).join("");

    return head + cards;
  }

  function render() {
    var list = el("list");
    if (!list) return;
    var html = renderHtml();
    if (html == null) return;
    STATE.lastHtml = html;
    list.innerHTML = html;
  }

  // Restore clean output if older logic overwrote #list.
  function ensure() {
    if (!STATE.ready) return;
    var list = el("list");
    if (!list) return;
    if (list.innerHTML !== STATE.lastHtml) render();
  }

  function setMode(m) {
    STATE.mode = m;
    render();
  }

  // Existing POST pin flow: pin read from #pin, posted to /owner-orders.php.
  async function fetchOrders() {
    var pinEl = el("pin");
    var pin = pinEl ? pinEl.value : "";
    if (!pin) return; // let the existing load() show the password error
    STATE.ready = false;
    var list = el("list");
    if (list) list.innerHTML = "<p style=\"color:#6b7280\">Loading recent orders…</p>";
    try {
      var r = await fetch("/owner-orders.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: pin })
      });
      var j = await r.json();
      if (!j || !j.ok) {
        STATE.orders = null;
        if (list) list.innerHTML = "";
        return;
      }
      STATE.orders = j.orders || [];
      STATE.ready = true;
      STATE.mode = "today";
      render();
    } catch (e) {
      STATE.orders = null;
      STATE.ready = false;
      if (list) list.innerHTML = "";
    }
  }

  function initViewBtn() {
    var pinEl = el("pin");
    if (!pinEl) return;
    var btn = pinEl.nextElementSibling;
    while (btn && btn.tagName !== "BUTTON") btn = btn.nextElementSibling;
    if (btn && !btn.dataset.bbClean) {
      btn.dataset.bbClean = "1";
      btn.addEventListener("click", function () { setTimeout(fetchOrders, 30); });
    }
  }

  function initFilters() {
    // Use the existing Today / Yesterday / Custom buttons + date input.
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("button[data-m]");
      if (!b) return;
      var m = b.getAttribute("data-m");
      if (m === "today" || m === "yesterday" || m === "custom") setMode(m);
    });
    document.addEventListener("change", function (e) {
      if (e.target && e.target.id === "bbCustomDate") setMode("custom");
    });
    var cd = el("bbCustomDate");
    if (cd && !cd.value) cd.value = kolkataDate(new Date());
  }

  function init() {
    initViewBtn();
    initFilters();
    setTimeout(ensure, 700);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
  // Safety net in case controls are injected late by other scripts.
  setTimeout(init, 1000);
})();
