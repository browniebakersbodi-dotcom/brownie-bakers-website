var kotSeen = new Set(), kotFirst = true;
function kotEsc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function(c) {
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
}
function kotPrint(o) {
  var f = document.getElementById('kotFrame');
  if (f === null) {
    f = document.createElement('iframe');
    f.id = 'kotFrame';
    f.setAttribute('sandbox', 'allow-same-origin allow-modals');
    f.style.display = 'none';
    document.body.appendChild(f);
  }
  var items = '';
  if (o.items && Array.isArray(o.items)) {
    o.items.forEach(function(i) {
      items += '<tr><td>' + kotEsc(i.name || i.title || 'Item') + '</td><td align="right">x' + kotEsc(i.qty || i.quantity || 1) + '</td><td align="right">' + kotEsc(i.price || '') + '</td></tr>';
    });
  }
  var fields = '';
  if (o.fields) {
    Object.keys(o.fields).forEach(function(k) {
      fields += '<div>' + kotEsc(k) + ': ' + kotEsc(o.fields[k]) + '</div>';
    });
  }
  var html = '<html><head><style>@page{size:80mm auto;margin:2mm}body{width:76mm;font-family:monospace;font-size:13px;margin:0}h2,h3{text-align:center;margin:2px}table{width:100%;border-collapse:collapse}td{padding:2px 0;border-bottom:1px dashed #999}.big{font-size:16px;font-weight:bold}</style></head><body><h2>BROWNIE BAKERS</h2><h3>KOT</h3><div>' + kotEsc(o.received_at || new Date().toLocaleString()) + '</div><hr><table>' + items + '</table>' + fields + '<div>' + kotEsc(o.summary || '') + '</div><hr><div class="big">Total: Rs.' + kotEsc(o.amount || '') + '</div><div>Payment: ' + kotEsc(o.payment_method || '') + '</div><hr><h3>Thank you</h3></body></html>';
  f.srcdoc = html;
  f.onload = function() {
    setTimeout(function() { f.contentWindow.focus(); f.contentWindow.print(); }, 300);
  };
}
var ordersEl = document.getElementById('orders');
if (ordersEl) {
  var kotBar = document.createElement('div');
  kotBar.innerHTML = '<label style="display:block;margin:12px 0;font-weight:bold"><input type="checkbox" id="kotAuto" checked> Auto print KOT (3 inch / 80mm) on new order</label><button id="kotTest" type="button">Test KOT print</button>';
  document.body.insertBefore(kotBar, ordersEl);
  document.getElementById('kotTest').onclick = function() {
    kotPrint({received_at: new Date().toLocaleString(), items: [{name: 'Test Brownie', qty: 1, price: 89}], fields: {Branch: 'Bodi', Table: '1'}, amount: 89, payment_method: 'UPI/cash at shop'});
  };
  setInterval(function() {
    var pinEl = document.getElementById('pin');
    var branchEl = document.getElementById('branch');
    var pin = pinEl ? pinEl.value : '';
    if (pin.length < 4 || !branchEl) return;
    fetch('/staff-orders.php', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({pin: pin, branch: branchEl.value})
    }).then(function(r) { return r.json(); }).then(function(d) {
      if (d.ok !== true || !Array.isArray(d.orders)) return;
      d.orders.forEach(function(o) {
        var key = (o.order_id || o.received_at || '') + JSON.stringify(o.summary || o.amount);
        if (!kotSeen.has(key)) {
          kotSeen.add(key);
          var autoEl = document.getElementById('kotAuto');
          if (!kotFirst && autoEl && autoEl.checked) kotPrint(o);
        }
      });
      kotFirst = false;
    }).catch(function() {});
  }, 15000);
}
