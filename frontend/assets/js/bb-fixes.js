/* Brownie Bakers bb-fix scripts — organised from inline home-v4.html blocks. Order preserved. */

/* bb-fix-g */
(function(){try{if(navigator.serviceWorker)navigator.serviceWorker.getRegistrations().then(function(r){r.forEach(function(x){x.unregister()})});if(window.caches)caches.keys().then(function(k){k.forEach(function(x){caches.delete(x)})});}catch(e){}
function ids(){try{var a=JSON.parse(localStorage.getItem('bb_order_ids')||'[]');var l=localStorage.getItem('bb_last_order_id');if(l&&a.indexOf(l)<0)a.unshift(l);return a.slice(0,10)}catch(e){return[]}}
var of=window.fetch;if(of&&!window.__bbG){window.__bbG=1;window.fetch=function(u,o){try{var url=String(u&&u.url||u||'');if(o&&o.body&&/staff-dashboard/.test(url)){var b=JSON.parse(o.body);if(b.action==='customer_status'){b.order_ids=ids();var c={};try{c=JSON.parse(localStorage.getItem('bb_customer')||'{}')}catch(e){}var ph=String(b.phone||c.phone||c.mobile||localStorage.getItem('bb_last_order_mobile')||'').replace(/\D/g,'').slice(-10);if(ph)b.phone=ph;o=Object.assign({},o,{body:JSON.stringify(b)});}}}catch(e){}return of.apply(this,[u,o]).then(function(r){try{if(/order\.php/.test(String(u&&u.url||u||'')))r.clone().json().then(function(d){var id=d&&(d.order_id||d.id);if(id){var a=ids();if(a.indexOf(id)<0)a.unshift(id);localStorage.setItem('bb_order_ids',JSON.stringify(a.slice(0,10)));localStorage.setItem('bb_last_order_id',id);}}).catch(function(){});}catch(e){}return r;});};}
function fix(){document.querySelectorAll('button,a').forEach(function(b){var t=(b.textContent||'').trim();if(/whatsapp/i.test(t)&&/(send|order)/i.test(t)){if(b.closest('form')||/place order|pay/i.test(t)||b.type==='submit'){if(b.textContent!=='Pay & place order')b.textContent='Pay & place order';}else{if(b.style.display!=='none')b.style.display='none';}if(b.href&&/wa\.me|whatsapp/.test(b.href))b.removeAttribute('href');}});
var nav=document.getElementById('bb-bottom-nav');if(nav&&!/\bAI\b/.test(nav.textContent)){var ai=document.createElement('button');ai.type='button';ai.textContent='AI';ai.onclick=function(){var el=[].slice.call(document.querySelectorAll('h2,h3')).filter(function(x){return /Brownie AI/.test(x.textContent)})[0];if(el)el.scrollIntoView({behavior:'smooth'});};nav.appendChild(ai);}}
setTimeout(fix,800);setTimeout(fix,2500);fix();var q=new URLSearchParams(location.search);if(q.get('table')){var br=(q.get('branch')||'').replace(/^./,function(c){return c.toUpperCase()});var msg='\uD83D\uDCCD '+br+' branch \u00B7 Table '+q.get('table')+' \u2014 Order intha table-ku varum';}})();


/* bb-qr-lock-status */
(function(){
var params=new URLSearchParams(location.search);
var branch=(params.get('branch')||'').toLowerCase();var table=params.get('table')||'';
var BR={bodi:'Bodi',chinnamanur:'Chinnamanur',cumbum:'Cumbum',bodi2:'Bodi'};
var isQR=!!(BR[branch]&&table);
if(isQR){try{localStorage.setItem('bb_qr',JSON.stringify({branch:branch,table:table}))}catch(e){}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function lockQR(){
 if(!isQR)return;
 document.querySelectorAll('select').forEach(function(sel){
  var opts=[].map.call(sel.options,function(o){return (o.textContent+' '+o.value).toLowerCase()}).join(' ');
  var label='';var lab=sel.closest('label');if(lab)label=lab.textContent.toLowerCase();
  var prev=sel.previousElementSibling;if(prev)label+=' '+prev.textContent.toLowerCase();
  if(/bodi|chinnamanur|cumbum/.test(opts)&&/shop|branch/.test(label+opts)){
   [].forEach.call(sel.options,function(o){if((o.textContent+' '+o.value).toLowerCase().includes(branch))sel.value=o.value});
   sel.dispatchEvent(new Event('change',{bubbles:true}));
   var wrap=sel.closest('label')||sel.parentElement;
   if(wrap&&!wrap.querySelector('.bb-qr-fixed')){var d=document.createElement('div');d.className='bb-qr-fixed';d.style.cssText='background:#f1eafd;color:#4b1d7a;font-weight:800;padding:12px 14px;border-radius:12px';d.textContent='📍 '+BR[branch]+' branch · Table '+table+' — Dine-in';wrap.appendChild(d)}
   sel.style.display='none';sel.setAttribute('aria-hidden','true');
   var lbl=sel.closest('label');if(lbl){[].forEach.call(lbl.childNodes,function(n){if(n.nodeType===3&&/shop|branch/i.test(n.textContent))n.textContent=''})}
  }});
 document.querySelectorAll('input[type=radio]').forEach(function(r){var t=((r.closest('label')||{}).textContent||r.value||'').toLowerCase();if(/dine/.test(t)){r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))}if(/pickup|delivery/.test(t)){var w=r.closest('label')||r.parentElement;if(w)w.style.display='none';r.disabled=true}});
 document.querySelectorAll('a,button').forEach(function(a){if(/^branches$/i.test((a.textContent||'').trim()))a.style.display='none'});
 document.querySelectorAll('h2,h3').forEach(function(h){if(/enga branches|table qr codes/i.test(h.textContent)){var sec=h.closest('section')||h.parentElement;if(sec)sec.style.display='none'}});
}
/* Force QR branch/table into order payloads */
var _fetch=window.fetch;
window.fetch=function(url,opt){try{
 if(isQR&&opt&&opt.body&&typeof opt.body==='string'&&/order/.test(String(url))){
  var b=JSON.parse(opt.body);
  var set=function(o){if(!o||typeof o!=='object')return;o.branch=branch;o.table=table;o.table_no=table;o.order_type='dine-in';o.fulfilment='dine-in';if(o.fields&&typeof o.fields==='object'){o.fields.branch=branch;o.fields.table=table;o.fields['Table']=table;o.fields['Branch']=BR[branch]}};
  set(b);opt.body=JSON.stringify(b);
 }
}catch(e){}
 return _fetch.apply(this,arguments).then(function(r){try{if(/order\.php/.test(String(url))){r.clone().json().then(function(j){var id=j.order_id||j.id||(j.order&&j.order.id);if(id)localStorage.setItem('bb_last_order',id)}).catch(function(){})}}catch(e){}return r})};
/* Customer Orders / status */
function statusPanel(){
 var old=document.getElementById('bbOrdersPanel');if(old){old.scrollIntoView({behavior:'smooth'});return}
 var lastPhone='';try{lastPhone=localStorage.getItem('bb_last_order_mobile')||localStorage.getItem('bb_phone')||''}catch(e){}
 var lastOrder='';try{lastOrder=localStorage.getItem('bb_last_order_id')||localStorage.getItem('bb_last_order')||''}catch(e){}
 var d=document.createElement('section');d.id='bbOrdersPanel';d.style.cssText='max-width:760px;margin:28px auto;padding:22px;background:#fff;border-radius:22px;box-shadow:0 12px 34px #4b1d7a22;font-family:system-ui,Arial,sans-serif';
 d.innerHTML='<h2 style="color:#4b1d7a;margin:0 0 6px">Your Orders — Order Status</h2><p style="color:#666">Mobile number podunga, order status live-a theriyum.</p>'
 +'<div style="display:flex;gap:10px;flex-wrap:wrap"><input id="bbPhone" placeholder="Mobile number" value="'+esc(lastPhone)+'" style="flex:1;min-width:180px;padding:13px;border:1.5px solid #d8cdf0;border-radius:12px"><input id="bbOid" placeholder="Order ID (optional)" value="'+esc(lastOrder)+'" style="flex:1;min-width:160px;padding:13px;border:1.5px solid #d8cdf0;border-radius:12px"><button id="bbTrack" style="background:#4b1d7a;color:#fff;border:0;padding:13px 20px;border-radius:12px;font-weight:800;cursor:pointer">Track order</button></div><div id="bbOrdersList" style="margin-top:16px"></div>';
 var main=document.querySelector('main')||document.body;main.prepend(d);d.scrollIntoView({behavior:'smooth'});
 var timer=null;
 function steps(cur){var all=['New','Received','Preparing','Ready','Delivered'];var idx=all.indexOf(cur);return '<div style="display:flex;gap:6px;flex-wrap:wrap;margin:12px 0">'+all.map(function(s,i){return '<span style="padding:8px 12px;border-radius:999px;font-weight:800;'+(i<=idx?'background:#4b1d7a;color:#fff':'background:#f1eafd;color:#6b6575')+'">'+(i<idx?'✓ ':'')+s+'</span>'}).join('<span style="align-self:center;color:#999">→</span>')+'</div>'}
 function load(){
  var phone=document.getElementById('bbPhone').value.trim(),oid=document.getElementById('bbOid').value.trim();
  try{localStorage.setItem('bb_phone',phone)}catch(e){}
  var list=document.getElementById('bbOrdersList');list.innerHTML='<p>Loading status…</p>';
  _fetch('/staff-dashboard.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'customer_status',phone:phone,order_id:oid})}).then(function(r){return r.json()}).then(function(j){
   if(!j.ok){list.innerHTML='<p style="color:#b42318;font-weight:700">'+esc(j.error||'Could not load orders')+'</p>';return}
   if(!j.orders.length){list.innerHTML='<p>No orders found for this mobile number / order ID.</p>';return}
   list.innerHTML=j.orders.map(function(o){var items=(o.items||[]).map(function(i){return esc(i.qty)+' × '+esc(i.name)}).join(', ');
    return '<div style="border:1.5px solid #e4d7fb;border-radius:18px;padding:18px;margin:12px 0"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><b>Order #'+esc(o.id)+'</b><span style="background:#dcfae6;color:#137a3f;padding:6px 12px;border-radius:999px;font-weight:900">'+esc(o.status)+'</span></div>'+steps(o.status)+'<p style="margin:6px 0">'+items+'</p><p style="margin:6px 0"><b>₹'+esc(o.total)+'</b> · '+esc(o.branch)+(o.table?' · Table '+esc(o.table):'')+'</p></div>'}).join('');
  }).catch(function(){list.innerHTML='<p style="color:#b42318;font-weight:700">Network error. Try again.</p>'})
 }
 document.getElementById('bbTrack').onclick=function(){load();if(timer)clearInterval(timer);timer=setInterval(load,15000)};
 if(lastPhone||lastOrder)document.getElementById('bbTrack').click();
}
document.addEventListener('click',function(e){var a=e.target.closest('a,button');if(a&&/track order|your orders|my orders/i.test(a.textContent||'')){e.preventDefault();statusPanel()}},true);
function init(){lockQR();setTimeout(lockQR,1200)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();


/* bb-checkout-login-gate */
(function(){
var bypass=false;
function saved(){
 var name='',phone='';
 try{name=localStorage.getItem('bb_name')||localStorage.getItem('customerName')||localStorage.getItem('bb_customer_name')||'';phone=localStorage.getItem('bb_last_order_mobile')||localStorage.getItem('bb_phone')||localStorage.getItem('customerPhone')||localStorage.getItem('bb_customer_phone')||'';
  var t=document.querySelector('input[type=tel]');var c=JSON.parse(localStorage.getItem('bb_customer')||'null');if(c){name=name||c.name||'';phone=phone||c.phone||c.mobile||''}}catch(e){}
 document.querySelectorAll('input').forEach(function(i){var lab=((i.closest('label')||{}).textContent||'')+' '+(i.placeholder||'')+' '+(i.name||'')+' '+(i.id||'');
  if(!name&&/your name|customer name|full name/i.test(lab)&&i.value.trim())name=i.value.trim();
  if(!phone&&/mobile|phone|whatsapp/i.test(lab)&&i.value.replace(/\D/g,'').length>=10)phone=i.value.trim()});
 return{name:name.trim(),phone:String(phone).replace(/\D/g,'').slice(-10)}}
function fillForms(name,phone){
 document.querySelectorAll('input').forEach(function(i){var lab=((i.closest('label')||{}).textContent||'')+' '+(i.placeholder||'')+' '+(i.name||'')+' '+(i.id||'');
  if(/your name|customer name|full name/i.test(lab)){i.value=name;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))}
  if(/mobile|phone|whatsapp/i.test(lab)&&!/otp|code/i.test(lab)){i.value=phone;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))}})}
function isPayBtn(el){var t=(el.textContent||'').trim();return /pay\s*&?\s*place order|place order|pay now|pay online|confirm order|checkout/i.test(t)&&!/track/i.test(t)}
document.addEventListener('click',function(e){
 if(bypass)return;
 var btn=e.target.closest('button,a,input[type=submit]');if(!btn||!isPayBtn(btn))return;
 var s=saved();if(s.name&&s.phone.length===10&&!/^(dine-in|guest|table\s*\d+)$/i.test(s.name)&&s.phone!=='9999999999'){fillForms(s.name,s.phone);return}
 e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
 showPopup(btn,s);
},true);
document.addEventListener('submit',function(e){if(bypass)return;var s=saved();if(s.name&&s.phone.length===10)return;var btn=e.submitter||e.target.querySelector('button,input[type=submit]');if(btn&&isPayBtn(btn)){e.preventDefault();showPopup(btn,s)}},true);
function showPopup(btn,s){
 var old=document.getElementById('bbLoginPopup');if(old)old.remove();
 var d=document.createElement('div');d.id='bbLoginPopup';d.style.cssText='position:fixed;inset:0;background:#1d0b36aa;z-index:99999;display:grid;place-items:center;padding:18px;font-family:system-ui,Arial,sans-serif';
 d.innerHTML='<div style="background:#fff;border-radius:24px;padding:28px;width:min(430px,100%);box-shadow:0 24px 70px #0006"><h2 style="color:#4b1d7a;margin:0 0 6px">Ungal name & mobile number</h2><p style="color:#666;margin:0 0 8px">Order confirm panna name + mobile number venum. Cart safe-a irukkum.</p><div id="bbGateErr" style="display:none;background:#fee4e2;color:#b42318;padding:11px;border-radius:12px;font-weight:700;margin:10px 0"></div><label style="display:grid;gap:6px;font-weight:800;margin:14px 0">Your name<input id="bbGateName" value="'+(s.name||'').replace(/"/g,'&quot;')+'" placeholder="Your name" style="padding:13px;border:1.5px solid #d8cdf0;border-radius:12px;font:inherit"></label><label style="display:grid;gap:6px;font-weight:800;margin:14px 0">Mobile number<input id="bbGatePhone" value="'+(s.phone||'')+'" placeholder="10-digit mobile number" inputmode="numeric" maxlength="13" style="padding:13px;border:1.5px solid #d8cdf0;border-radius:12px;font:inherit"></label><button id="bbGateContinue" style="width:100%;background:#4b1d7a;color:#fff;border:0;padding:15px;border-radius:13px;font-weight:900;font-size:16px;cursor:pointer">Save & Continue Order</button><button id="bbGateCancel" style="width:100%;background:#f1eafd;color:#4b1d7a;border:0;padding:13px;border-radius:13px;font-weight:800;cursor:pointer;margin-top:10px">Cancel</button></div>';
 document.body.appendChild(d);
 setTimeout(function(){document.getElementById('bbGateName').focus()},50);
 document.getElementById('bbGateCancel').onclick=function(){d.remove()};
 d.addEventListener('click',function(e){if(e.target===d)d.remove()});
 document.getElementById('bbGateContinue').onclick=function(){
  var name=document.getElementById('bbGateName').value.trim();
  var phone=document.getElementById('bbGatePhone').value.replace(/\D/g,'').slice(-10);
  var err=document.getElementById('bbGateErr');
  if(name.length<2){err.textContent='Please enter your name.';err.style.display='block';return}
  if(!/^[6-9]\d{9}$/.test(phone)){err.textContent='Please enter a valid 10-digit mobile number.';err.style.display='block';return}
  try{localStorage.setItem('bb_name',name);localStorage.setItem('bb_phone',phone);localStorage.setItem('bb_customer',JSON.stringify({name:name,phone:phone}));localStorage.setItem('customerName',name);localStorage.setItem('customerPhone',phone)}catch(e){}
  fillForms(name,phone);d.remove();bypass=true;
  setTimeout(function(){btn.click();setTimeout(function(){bypass=false},3000)},80);
 };
 d.addEventListener('keydown',function(e){if(e.key==='Enter')document.getElementById('bbGateContinue').click();if(e.key==='Escape')d.remove()});
}
})();


/* bb-login-persist */
(function(){
function getCookie(n){var m=document.cookie.match(new RegExp('(?:^|; )'+n+'=([^;]*)'));return m?decodeURIComponent(m[1]):''}
function setCookie(n,v){document.cookie=n+'='+encodeURIComponent(v)+'; max-age='+(180*24*3600)+'; path=/; SameSite=Lax; Secure'}
function saved(){
 var name='',phone='';
 try{name=localStorage.getItem('bb_name')||localStorage.getItem('customerName')||'';phone=localStorage.getItem('bb_last_order_mobile')||localStorage.getItem('bb_phone')||localStorage.getItem('customerPhone')||'';
  var t=document.querySelector('input[type=tel]');var c=JSON.parse(localStorage.getItem('bb_customer')||'null');if(c){name=name||c.name||'';phone=phone||c.phone||c.mobile||''}}catch(e){}
 if(!name)name=getCookie('bb_name');if(!phone)phone=getCookie('bb_phone');
 phone=String(phone||'').replace(/\D/g,'').slice(-10);
 if(/^(dine-in|guest|table\s*\d+)$/i.test(name)||phone==='9999999999')return{name:'',phone:''};
 return{name:(name||'').trim(),phone:phone}}
function persist(name,phone){try{localStorage.setItem('bb_name',name);localStorage.setItem('bb_phone',phone);localStorage.setItem('bb_customer',JSON.stringify({name:name,phone:phone}));localStorage.setItem('customerName',name);localStorage.setItem('customerPhone',phone)}catch(e){}setCookie('bb_name',name);setCookie('bb_phone',phone)}
function fill(name,phone){document.querySelectorAll('input').forEach(function(i){var lab=((i.closest('label')||{}).textContent||'')+' '+(i.placeholder||'')+' '+(i.name||'')+' '+(i.id||'');
 if(name&&/your name|customer name|full name/i.test(lab)&&!i.value){i.value=name;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))}
 if(phone&&/mobile|phone|whatsapp/i.test(lab)&&!/otp|code/i.test(lab)&&!i.value){i.value=phone;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))}})}
function hideLoginPopup(){
 var s=saved();if(!s.name||s.phone.length!==10)return;
 persist(s.name,s.phone);fill(s.name,s.phone);
 document.querySelectorAll('div,section').forEach(function(d){
  var t=(d.textContent||'');
  if(/welcome to brownie bakers/i.test(t)&&/continue/i.test(t)&&d.querySelector('input')){
   var r=d.getBoundingClientRect();
   if(r.width>200&&r.height>150){d.style.display='none'}
  }});
 document.querySelectorAll('button,a').forEach(function(b){if(/^login$/i.test((b.textContent||'').trim()))b.textContent='👤 '+s.name.split(' ')[0]})}
/* Capture name/mobile whenever customer enters them anywhere */
document.addEventListener('change',function(e){var i=e.target;if(!i||i.tagName!=='INPUT')return;var lab=((i.closest('label')||{}).textContent||'')+' '+(i.placeholder||'');var s=saved();
 if(/your name|customer name|full name/i.test(lab)&&i.value.trim().length>=2&&!/^(dine-in|guest)$/i.test(i.value.trim()))s.name=i.value.trim();
 if(/mobile|phone|whatsapp/i.test(lab)){var p=i.value.replace(/\D/g,'').slice(-10);if(/^[6-9]\d{9}$/.test(p))s.phone=p}
 if(s.name&&s.phone.length===10)persist(s.name,s.phone)},true);
document.addEventListener('click',function(e){var b=e.target.closest('button,a');if(b&&/logout|log out|sign out/i.test(b.textContent||'')){try{['bb_name','bb_phone','bb_customer','customerName','customerPhone'].forEach(function(k){localStorage.removeItem(k)})}catch(err){}document.cookie='bb_name=; max-age=0; path=/';document.cookie='bb_phone=; max-age=0; path=/'}},true);
function init(){hideLoginPopup();setTimeout(hideLoginPopup,900)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();


/* bb-auto-order-status */
(function(){
var lastStatus='',timer=null;
function savedPhone(){try{var t=document.querySelector('input[type=tel]');var c=JSON.parse(localStorage.getItem('bb_customer')||'{}');return (localStorage.getItem('bb_last_order_mobile')||c.phone||c.mobile||c.number||(t&&t.value)||localStorage.getItem('bb_phone')||localStorage.getItem('customerPhone')||'').replace(/\D/g,'').slice(-10)}catch(e){return ''}}
function savedOrder(){try{return localStorage.getItem('bb_last_order_id')||localStorage.getItem('bb_last_order')||''}catch(e){return ''}}
function chime(){try{var c=new (window.AudioContext||window.webkitAudioContext)();[880,1174].forEach(function(f,i){var o=c.createOscillator(),g=c.createGain();o.frequency.value=f;o.connect(g);g.connect(c.destination);g.gain.value=.1;o.start(c.currentTime+i*.16);o.stop(c.currentTime+i*.16+.14)})}catch(e){}}
function toast(msg){var d=document.createElement('div');d.textContent=msg;d.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:96px;z-index:99999;background:#4b1d7a;color:#fff;padding:14px 20px;border-radius:999px;font-weight:900;box-shadow:0 14px 36px #0005;font-family:system-ui,Arial,sans-serif';document.body.appendChild(d);setTimeout(function(){d.remove()},5200)}
function pill(order){var p=document.getElementById('bbStatusPill');if(!p){p=document.createElement('button');p.id='bbStatusPill';p.style.cssText='position:fixed;left:16px;bottom:16px;z-index:9998;background:#4b1d7a;color:#fff;border:0;padding:13px 18px;border-radius:999px;font-weight:900;cursor:pointer;box-shadow:0 14px 34px #4b1d7a55;font-family:system-ui,Arial,sans-serif';p.onclick=function(){var a=[].find.call(document.querySelectorAll('a,button'),function(x){return /track order/i.test(x.textContent||'')});if(a)a.click()};document.body.appendChild(p)}
 p.textContent='🧾 Order #'+order.id+' · '+order.status+(order.branch?' · '+order.branch:'')+(order.table?' Table '+order.table:'')}
function poll(){var phone=savedPhone(),oid=savedOrder();if(phone.length!==10&&!oid)return;
 fetch('/staff-dashboard.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'customer_status',phone:phone,order_id:oid})}).then(function(r){return r.json()}).then(function(j){
  if(!j.ok||!j.orders||!j.orders.length)return;var o=j.orders[0];pill(o);
  var key=o.id+':'+o.status;
  if(lastStatus&&lastStatus!==key){toast('Order status updated: '+o.status);chime();var panel=document.getElementById('bbOrdersPanel');if(panel){var b=document.getElementById('bbTrack');if(b)b.click()}}
  lastStatus=key;
 }).catch(function(){})}
function init(){poll();if(timer)clearInterval(timer);timer=setInterval(poll,12000)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
document.addEventListener('visibilitychange',function(){if(!document.hidden)poll()});
})();


/* bb-continue-shopping-home */
(function(){
document.addEventListener('click',function(e){
 var a=e.target.closest('a,button');if(!a)return;
 if(!/continue shopping|add more items/i.test(a.textContent||''))return;
 e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
 document.querySelectorAll('#bbOrdersOnly').forEach(function(d){d.remove()});
 document.body.style.overflow='';
 document.querySelectorAll('[class*=cart],[id*=cart],[class*=drawer],[id*=drawer]').forEach(function(d){var s=getComputedStyle(d);if(s.position==='fixed'&&d.getBoundingClientRect().height>300)d.style.display='none'});
 var params=new URLSearchParams(location.search);var keep=new URLSearchParams();
 ['branch','table'].forEach(function(k){if(params.get(k))keep.set(k,params.get(k))});
 var url='/' + (keep.toString()?'?'+keep.toString():'') + '#menu';
 if(location.pathname==='/'||/brownie-bakers-website/.test(location.pathname)){
  history.replaceState(null,'',url);
  var menu=document.querySelector('#menu')||[].find.call(document.querySelectorAll('h2'),function(h){return /^menu$/i.test(h.textContent.trim())});
  window.scrollTo({top:0,behavior:'smooth'});
  setTimeout(function(){if(menu)menu.scrollIntoView({behavior:'smooth'})},350);
 }else{location.href=url}
},true);
})();


/* bb-bottom-nav-icons */
(function(){
var ICONS={
Home:'<svg class="bb-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10"/><path d="M8 20v-4h8v4"/><path d="M12 13v-2"/><circle cx="12" cy="9.5" r="1" fill="currentColor"/></svg>',
Menu:'<svg class="bb-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20 20 9v11Z"/><path d="M4 20c3-2 5 1 8-1s5 1 8-1"/><path d="M15 7c0-2 3-2 3-4"/><circle cx="18" cy="3" r="1" fill="currentColor"/></svg>',
Cart:'<svg class="bb-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.4 12h10.8L20 8H6"/><circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/><path d="M10 8c1-2 4-2 5 0"/></svg>',
Orders:'<svg class="bb-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-2-1.5L14 21l-2-1.5L10 21l-2-1.5L6 21Z"/><path d="M9 8h6M9 12h6"/><path d="M10 16h4"/></svg>',
Account:'<svg class="bb-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 5-6 8-6s6.5 2 8 6"/></svg>'};
function labelOf(el){var t=(el.textContent||'').trim();for(var k in ICONS){if(new RegExp('\\b'+k+'\\b','i').test(t))return k}return ''}
function apply(){
 document.querySelectorAll('nav a,nav button,footer a,footer button,[class*=bottom] a,[class*=bottom] button,[class*=tab] a,[class*=tab] button').forEach(function(el){
  var r=el.getBoundingClientRect();if(r.top<window.innerHeight-140)return;
  var lab=labelOf(el);if(!lab||el.dataset.bbIcon)return;
  el.dataset.bbIcon='1';
  var old=el.querySelector('svg,img,i,span');
  var wrap=document.createElement('span');wrap.innerHTML=ICONS[lab];
  if(old&&old.textContent.trim().length<3)old.replaceWith(wrap.firstChild);else el.prepend(wrap.firstChild);
  el.style.textAlign='center';el.style.fontSize='12px';
 });
}
function init(){apply();setTimeout(apply,1200);
 document.addEventListener('click',function(e){var a=e.target.closest('a,button');if(!a||!a.dataset.bbIcon)return;document.querySelectorAll('[data-bb-icon]').forEach(function(x){x.classList.remove('bb-nav-active')});a.classList.add('bb-nav-active')},true)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();


/* bb-ai-bottom-bar */
(function(){
var ICON='<svg class="bb-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.7 4.3L18 9l-4.3 1.7L12 15l-1.7-4.3L6 9l4.3-1.7Z"/><path d="M5 20c2-1.5 4 1 7-1s5 .5 7-1"/><path d="M5 20v-3c2-1.5 4 1 7-1s5 .5 7-1v3"/></svg>';
function hideFab(){var f=document.getElementById('aiFab');if(f)f.style.display='none'}
function addAI(){
 hideFab();
 if(document.getElementById('bbAiNav'))return;
 var items=[].filter.call(document.querySelectorAll('nav a,nav button,footer a,footer button,[class*=bottom] a,[class*=bottom] button'),function(el){var r=el.getBoundingClientRect();return r.top>window.innerHeight-140&&/home|menu|cart|orders|account/i.test(el.textContent||'')});
 if(!items.length)return;
 var parent=items[0].parentElement;
 var btn=document.createElement(items[0].tagName==='A'?'a':'button');
 btn.id='bbAiNav';btn.href='#';btn.className=items[0].className;btn.style.cssText='text-align:center;font-size:12px;color:#4b1d7a;font-weight:800;background:none;border:0;cursor:pointer';
 btn.innerHTML=ICON+'AI';
 btn.onclick=function(e){e.preventDefault();var f=document.getElementById('aiFab');if(f){f.style.display='';f.click();setTimeout(hideFab,300)}else{var h=[].find.call(document.querySelectorAll('h2,h3'),function(x){return /brownie ai/i.test(x.textContent)});if(h)h.scrollIntoView({behavior:'smooth'})}};
 parent.appendChild(btn);
}
function init(){addAI();setTimeout(addAI,1200)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();


/* bb-pay-above-nav-js */
(function(){
function lift(){
 document.querySelectorAll('button,a').forEach(function(b){
  var t=(b.textContent||'').trim();
  if(/pay\s*&?\s*place order|place order|pay now/i.test(t)){
   b.style.position='relative';b.style.zIndex='130';b.style.marginBottom='calc(96px + env(safe-area-inset-bottom))';
   var bar=b.closest('[class*=cart],[id*=cart],[class*=checkout],[id*=checkout]');
   if(bar&&getComputedStyle(bar).position==='fixed')bar.style.bottom='calc(76px + env(safe-area-inset-bottom))';
  }});
 var cb=document.getElementById('cartBar');if(cb)cb.style.bottom='calc(76px + env(safe-area-inset-bottom))';
}
setTimeout(lift,900);lift();
})();


/* bb-popup-above-nav-js */
(function(){
function isPopup(el){var r=el.getBoundingClientRect();var cs=getComputedStyle(el);return (cs.position==='fixed'||cs.position==='absolute')&&r.height>220&&r.width>240&&r.bottom>window.innerHeight-140&&/quantity|add|order|size/i.test(el.textContent||'')}
function fix(){
 var any=false;
 document.querySelectorAll('dialog,[role=dialog],div,section').forEach(function(el){
  if(!isPopup(el))return;any=true;
  el.style.zIndex='99990';
  el.style.maxHeight='calc(100dvh - 96px - env(safe-area-inset-bottom))';
  el.style.overflowY='auto';
  el.style.paddingBottom='calc(110px + env(safe-area-inset-bottom))';
  el.style.bottom='calc(84px + env(safe-area-inset-bottom))';
 });
 document.querySelectorAll('button,a').forEach(function(b){var t=(b.textContent||'').trim();var r=b.getBoundingClientRect();var cs=getComputedStyle(b);
  if(any&&cs.position==='fixed'&&r.width<70&&r.height<70&&r.bottom>window.innerHeight-220&&/↑|top/i.test(t+b.getAttribute('aria-label')))if(b.style.display!=='none')b.style.display='none';
  if(any&&/add to order|add \+|add item/i.test(t)){b.style.position='relative';b.style.zIndex='99995';b.style.marginBottom='calc(96px + env(safe-area-inset-bottom))'}
 });
}
setTimeout(fix,600);fix();
document.addEventListener('click',function(){setTimeout(fix,80);setTimeout(fix,350)},true);
})();


/* bb-lang-move */
(function(){function place(){var b=document.getElementById("bb-lang-tog");var h=document.querySelector("header .wrap")||document.querySelector("header");if(!h)return;if(!b){var cur=localStorage.getItem("bb-lang")||"tanglish";b=document.createElement("button");b.id="bb-lang-tog";b.type="button";b.textContent=(cur==="english"?"Thanglish":"English");b.style.cssText="background:#5b2a1a;color:#fff;border:0;cursor:pointer;font-weight:700";b.onclick=function(){localStorage.setItem("bb-lang",cur==="english"?"tanglish":"english");location.reload();};}var first=h.querySelector(".brand")||h.firstElementChild;if(b.parentNode!==h){if(first&&first.nextSibling)h.insertBefore(b,first.nextSibling);else h.appendChild(b);}b.style.setProperty("position","static","important");b.style.setProperty("display","inline-flex","important");b.style.setProperty("visibility","visible","important");b.style.setProperty("opacity","1","important");}place();setTimeout(place,800);setTimeout(place,2500);document.addEventListener("click",function(){setTimeout(place,80);},true);})();


/* bb-noqr */
(function(){function clean(){document.querySelectorAll("h1,h2,h3").forEach(function(h){if(/table qr|qr codes/i.test(h.textContent||"")){var s=h.closest("section")||h.parentElement;if(s)s.remove();}});document.querySelectorAll("a,button").forEach(function(a){if(/download qr|table qr|qr codes/i.test(a.textContent||""))a.remove();});document.querySelectorAll("img").forEach(function(i){if(/qr code/i.test(i.alt||""))i.remove();});document.querySelectorAll("[id*=qr i],[class*=qr i]").forEach(function(el){if(el.id!=="bb-noqr")el.remove();});}clean();setTimeout(clean,800);setTimeout(clean,2500);document.addEventListener("click",function(){setTimeout(clean,200);},true);})();


/* bb-nopill */
(function(){function clean(){document.querySelectorAll("div,a,button,section").forEach(function(el){if(el.id==="bb-bottombar"||el.closest("#bb-bottombar")||el.closest("dialog"))return;var t=(el.textContent||"").trim();var cs=getComputedStyle(el);if(cs.position==="fixed"&&/Order #/.test(t)&&t.length<90)el.remove();});document.querySelectorAll("main h2,main h3").forEach(function(h){if(/track order|order status/i.test(h.textContent||"")){var s=h.closest("section")||h.parentElement;if(s)s.style.display="none";}});}clean();setTimeout(clean,800);setTimeout(clean,2000);setTimeout(clean,4000);document.addEventListener("click",function(e){if(e.target.closest("#bb-bottombar"))return;setTimeout(clean,300);},true);})();


/* bb-google */
(function(){function save(p){try{var c=JSON.parse(localStorage.getItem("bb_customer")||"{}");c.name=p.name||c.name;c.email=p.email;c.google=true;localStorage.setItem("bb_customer",JSON.stringify(c));}catch(e){}location.reload();}function insert(){document.querySelectorAll("#loginBackdrop,dialog").forEach(function(d){if(d.querySelector("#bb-google-btn"))return;var t=d.textContent||"";if(!/login|account|mobile|name/i.test(t))return;var wrap=document.createElement("div");wrap.innerHTML="<button id=\"bb-google-btn\" type=\"button\" style=\"width:100%;padding:12px;border:1px solid #E8E8E8;border-radius:10px;background:#fff;font-weight:700;cursor:pointer;margin:10px 0\">G&nbsp; Continue with Google</button><button id=\"bb-google-out\" type=\"button\" style=\"width:100%;padding:10px;border:0;background:none;color:#E23744;font-weight:700;cursor:pointer\">Logout</button>";d.appendChild(wrap);wrap.querySelector("#bb-google-out").onclick=function(){localStorage.removeItem("bb_customer");localStorage.removeItem("bb_phone");localStorage.removeItem("customerPhone");location.reload();};wrap.querySelector("#bb-google-btn").onclick=function(){var cid=window.BB_GOOGLE_CLIENT_ID;if(!cid){alert("Google Sign-In setup pending: owner Google OAuth Client ID add pannanum.");return;}var s=document.createElement("script");s.src="https://accounts.google.com/gsi/client";s.onload=function(){google.accounts.id.initialize({client_id:cid,callback:function(r){try{var p=JSON.parse(atob(r.credential.split(".")[1].replace(/-/g,"+").replace(/_/g,"/")));save(p);}catch(e){}}});google.accounts.id.prompt();};document.head.appendChild(s);};});}insert();setTimeout(insert,900);document.addEventListener("click",function(){setTimeout(insert,300);},true);})();


/* bb-no-arrow */
(function(){
function kill(root){
  (root.querySelectorAll?root.querySelectorAll('button,a'):[]).forEach(function(b){
    var t=(b.textContent||'').trim();
    var label=(b.getAttribute('aria-label')||'').toLowerCase();
    if(t==='\u2191'||t==='\u2303'||label.indexOf('back to top')>-1||label==='top'){b.remove();}
  });
}
function cartState(){
  var bar=document.getElementById('cartBar');
  var drawer=document.getElementById('cartBackdrop');
  var open=drawer&&(drawer.classList.contains('open')||drawer.classList.contains('show')||getComputedStyle(drawer).display!=='none'&&drawer.getBoundingClientRect().height>0&&drawer.getBoundingClientRect().width>0&&drawer.querySelector('dialog[open],.open'));
  var dlg=document.querySelector('dialog[open]');
  if(bar){bar.style.visibility=(open||dlg)?'hidden':'';bar.style.pointerEvents=(open||dlg)?'none':'';}
}
function run(){kill(document);cartState();}
run();
document.addEventListener('DOMContentLoaded',run);
document.addEventListener('click',function(){setTimeout(run,60);setTimeout(run,350);},true);

})();


/* bb-cat-fix */
(function(){
var MAP={'all':null,'desserts & pastry':'p-desserts','desserts':'p-desserts','pastry & bakes':'p-desserts','cakes':'p-cakes','custom cakes':'p-custom','custom cake & add-ons':'p-custom','pizza':'p-pizza','pure veg pizza':'p-pizza','non-veg pizza':'p-pizza','pasta & burgers':'p-cafe','pasta':'p-cafe','burgers':'p-cafe','sandwiches':'p-cafe','french fries':'p-cafe','signature cakes':'p-cakes','chocolate cakes':'p-cakes','fresh cream cakes':'p-cakes','nuts cakes':'p-cakes','special flavours':'p-cakes','made to be remembered':'p-cakes'};
function openPanel(id){
  document.querySelectorAll('.panel').forEach(function(p){
    var on = !id || p.id===id;
    p.classList.toggle('on',on);
    p.style.display = on ? '' : 'none';
  });
  var target = id ? document.getElementById(id) : document.querySelector('.panel');
  return target;
}
document.addEventListener('click',function(e){
  var btn=e.target.closest('button,a');
  if(!btn) return;
  var label=(btn.getAttribute('aria-label')||'').replace(/^Open /,'').replace(/ category$/,'').trim().toLowerCase();
  var text=(btn.textContent||'').replace(/\s+/g,' ').trim().toLowerCase();
  var key = MAP.hasOwnProperty(text) ? text : (MAP.hasOwnProperty(label) ? label : null);
  if(key===null) return;
  // Only handle menu category chips and home category circles, not item ADD etc.
  var isChip = btn.closest('.filters,.cats,#catGrid') || /chip|cat-btn|tab/.test(btn.className||'');
  if(!isChip && text!=='pizza' && text!=='pasta & burgers') return;
  var target=openPanel(MAP[key]);
  document.querySelectorAll('.filters button,.filter-chip').forEach(function(c){
    var ct=(c.textContent||'').replace(/\s+/g,' ').trim().toLowerCase();
    c.classList.toggle('on',ct===key); c.classList.toggle('active',ct===key);
  });
  setTimeout(function(){
    var card=null;
    if(label && MAP[label]){
      document.querySelectorAll('.mcard h3').forEach(function(h){
        if(h.textContent.replace(/\d+ items?$/,'').trim().toLowerCase()===label) card=h.closest('.mcard');
      });
    }
    (card||target||document.getElementById('menuTop')).scrollIntoView({behavior:'smooth',block:'start'});
  },60);
},true);
})();


/* bb-fix-v3 */
(function(){
var MAP={'all':null,'desserts & pastry':'p-desserts','desserts':'p-desserts','pastry & bakes':'p-desserts','cakes':'p-cakes','custom cakes':'p-custom','custom cake & add-ons':'p-custom','pizza':'p-pizza','pure veg pizza':'p-pizza','non-veg pizza':'p-pizza','pasta & burgers':'p-cafe','pasta':'p-cafe','burgers':'p-cafe','sandwiches':'p-cafe','french fries':'p-cafe','signature cakes':'p-cakes','chocolate cakes':'p-cakes','fresh cream cakes':'p-cakes','nuts cakes':'p-cakes','special flavours':'p-cakes','made to be remembered':'p-cakes'};
function openPanel(id){
  document.querySelectorAll('.panel').forEach(function(p){
    var on=!id||p.id===id;
    p.classList.toggle('on',on);
    p.style.setProperty('display',on?'block':'none','important');
  });
  return id?document.getElementById(id):document.querySelector('.panel');
}
document.addEventListener('click',function(e){
  var btn=e.target.closest('button,a'); if(!btn) return;
  var label=(btn.getAttribute('aria-label')||'').replace(/^Open /,'').replace(/ category$/,'').trim().toLowerCase();
  var text=(btn.textContent||'').replace(/\s+/g,' ').trim().toLowerCase();
  var key=MAP.hasOwnProperty(text)?text:(MAP.hasOwnProperty(label)?label:null);
  if(key===null) return;
  var isChip=btn.closest('.filters,.cats,#catGrid')||/chip|cat-btn/.test(btn.className||'');
  if(!isChip) return;
  e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
  var target=openPanel(MAP[key]);
  document.querySelectorAll('.filters button,.filter-chip').forEach(function(c){
    var ct=(c.textContent||'').replace(/\s+/g,' ').trim().toLowerCase();
    c.classList.toggle('on',ct===key); c.classList.toggle('active',ct===key);
    c.setAttribute('aria-selected',ct===key?'true':'false');
  });
  setTimeout(function(){
    var card=null;
    if(label&&MAP[label]) document.querySelectorAll('.mcard h3').forEach(function(h){
      if(h.textContent.replace(/\d+ items?$/,'').trim().toLowerCase()===label) card=h.closest('.mcard');
    });
    (card||target||document.getElementById('menuTop')).scrollIntoView({behavior:'smooth',block:'start'});
  },60);
},true);
function killArrow(){
  document.querySelectorAll('button,a,div').forEach(function(b){
    var cs=getComputedStyle(b); if(cs.position!=='fixed') return;
    var r=b.getBoundingClientRect();
    if(r.width<36||r.width>76||r.height<36||r.height>76) return;
    if(r.right<window.innerWidth-90) return;
    if(r.bottom<window.innerHeight-340) return;
    var t=(b.textContent||'').trim();
    if(t && !/^[\u2191\u2303^]$/.test(t)) return;
    if(b.closest('#bb-bottombar,.tabbar,#cartBar,dialog')) return;
    b.remove();
  });
}
function cartState(){
  var bar=document.getElementById('cartBar'); if(!bar) return;
  var open=!!document.querySelector('dialog[open],#bbModal');
  if(!open) document.querySelectorAll('div,section,aside').forEach(function(d){
    if(open) return;
    var cs=getComputedStyle(d), r=d.getBoundingClientRect();
    if((cs.position==='fixed'||cs.position==='absolute')&&r.width>240&&r.height>220&&/your cart/i.test(d.textContent||'')&&cs.display!=='none'&&cs.visibility!=='hidden') open=true;
  });
  bar.style.setProperty('visibility',open?'hidden':'visible','important');
  bar.style.setProperty('pointer-events',open?'none':'auto','important');
}
function run(){killArrow();cartState();}
run(); document.addEventListener('DOMContentLoaded',run);
document.addEventListener('click',function(){setTimeout(run,60);setTimeout(run,400);},true);
new MutationObserver(function(){run();}).observe(document.documentElement,{childList:true,subtree:true});
})();


/* bb-fix-v5 */
(function(){
function showPanels(id){
  document.querySelectorAll('.panel').forEach(function(p){
    var on=!id||p.id===id;
    p.hidden=!on;
    p.classList.toggle('on',on);
    p.style.setProperty('display',on?'block':'none','important');
  });
  document.querySelectorAll('.mcard').forEach(function(c){c.hidden=false});
  document.querySelectorAll('.mlist li').forEach(function(li){li.hidden=false});
}
function setRail(btn){
  document.querySelectorAll('.rail-btn').forEach(function(b){b.classList.toggle('on',b===btn)});
}
document.addEventListener('click',function(e){
  var rail=e.target.closest('.rail-btn');
  if(rail){
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    setRail(rail);
    var target=rail.dataset.target;
    if(!target||target==='menuTop'){
      showPanels(null);
      var top=document.getElementById('menuTop');
      if(top)top.scrollIntoView({behavior:'smooth',block:'start'});
    }else{
      showPanels(target);
      var el=document.getElementById(target);
      if(el)setTimeout(function(){el.scrollIntoView({behavior:'smooth',block:'start'})},60);
    }
    return;
  }
  var cat=e.target.closest('.cat-btn');
  if(cat){
    var label=(cat.getAttribute('aria-label')||'').replace(/^Open /,'').replace(/ category$/,'').trim().toLowerCase();
    var map={'pure veg':'p-pizza','non-veg':'p-pizza','pasta':'p-cafe','burgers':'p-cafe','sandwiches':'p-cafe','french fries':'p-cafe','desserts':'p-desserts','pastry & bakes':'p-desserts','custom cakes':'p-custom'};
    var pid=map[label]||(/cake|flavour|remembered/.test(label)?'p-cakes':null);
    if(pid){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();showPanels(pid);
      var card=null;document.querySelectorAll('.mcard h3').forEach(function(h){if(h.textContent.replace(/\d+ items?$/,'').trim().toLowerCase()===label)card=h.closest('.mcard')});
      setTimeout(function(){(card||document.getElementById(pid)).scrollIntoView({behavior:'smooth',block:'start'})},60);
    }
  }
},true);
function fixNav(){
  document.querySelectorAll('#bb-bottombar,.tabbar').forEach(function(bar){
    var btns=[].slice.call(bar.querySelectorAll('button'));
    var hasMenu=btns.some(function(b){return /menu/i.test(b.textContent||'')});
    btns.forEach(function(b){
      var t=(b.textContent||'').trim();
      if(/home/i.test(t)){
        if(hasMenu){/* keep Home */}
        else{
          var span=b.querySelector('span:not(.tab-badge)');
          if(span)span.textContent='Menu'; else b.childNodes.forEach(function(n){if(n.nodeType===3&&/home/i.test(n.textContent))n.textContent='Menu'});
          b.dataset.tab='menu'; hasMenu=true;
        }
      }
    });
  });
}
function cartItems(){if(window.__cart&&window.__cart.length)return window.__cart;try{var c=JSON.parse(localStorage.getItem('bb_cart')||'[]');if(c.length)return c}catch(e){}return (window.__cart||[])}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(m){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]})}
function goMenu(){
  var bd=document.getElementById('cartBackdrop');if(bd)bd.hidden=true;document.querySelectorAll('dialog[open]').forEach(function(d){try{d.close()}catch(x){}});
  var m=document.getElementById('bbCartModal');if(m)m.remove();
  ['bb-orders-page','bb-account','bb-ai-page'].forEach(function(id){var e=document.getElementById(id);if(e)e.remove()});document.body.style.overflow='';
  showPanels(null);
  document.querySelectorAll('.rail-btn').forEach(function(b){b.classList.toggle('on',b.dataset.target==='menuTop')});
  var t=document.getElementById('menuTop');if(t)t.scrollIntoView({behavior:'smooth',block:'start'});
}
window.bbGoMenu=goMenu;
function showCart(){
  ['bb-orders-page','bb-account','bb-ai-page'].forEach(function(id){var e=document.getElementById(id);if(e)e.remove()});document.body.style.overflow='';
  var bar=document.getElementById('cartBar');
  if(bar&&!bar.hidden&&/item/i.test(bar.textContent||'')){bar.click();setTimeout(function(){document.querySelectorAll('button').forEach(function(b){if(/add more items/i.test(b.textContent||''))b.textContent='Add items'})},300);return;}
  var old=document.getElementById('bbCartModal');if(old)old.remove();
  var c=cartItems(), total=c.reduce(function(s,i){return s+(+i.price||0)*(+i.qty||1)},0);
  var btn='background:#E23744;color:#fff;border:0;border-radius:10px;padding:13px 18px;font-weight:700;width:100%;margin-top:12px;cursor:pointer;font-size:15px';
  var btn2='background:#F8F8F8;color:#1C1C1C;border:1px solid #E8E8E8;border-radius:10px;padding:12px 18px;font-weight:600;width:100%;margin-top:8px;cursor:pointer;font-size:14px';
  var body=!c.length
    ? '<h3 style="margin:0 0 8px">Cart empty</h3><p style="color:#696969;margin:0 0 14px">Cart-la innum items illa.</p><button type="button" style="'+btn+'" onclick="bbGoMenu()">Add items</button>'
    : '<h3 style="margin:0 0 12px">Your cart</h3>'+c.map(function(i){return '<div style="display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid #F2F2F2"><span><b>'+esc(i.name)+'</b><br><small style="color:#696969">\u20B9'+(+i.price||0)+' \u00D7 '+(+i.qty||1)+'</small></span><b>\u20B9'+((+i.price||0)*(+i.qty||1))+'</b></div>'}).join('')+'<div style="display:flex;justify-content:space-between;padding:12px 0;font-size:17px"><b>Total</b><b>\u20B9'+total+'</b></div><button type="button" style="'+btn2+'" onclick="bbGoMenu()">Add items</button><button type="button" style="'+btn+'" id="bbCartCheckout5">Checkout</button>';
  var m=document.createElement('div');m.id='bbCartModal';
  m.style.cssText='position:fixed;inset:0;background:rgba(28,28,28,.55);z-index:2147482999;display:flex;align-items:flex-end;padding-bottom:calc(76px + env(safe-area-inset-bottom,0px));justify-content:center;font-family:system-ui,sans-serif';
  m.innerHTML='<div style="background:#fff;width:100%;max-width:520px;max-height:90dvh;overflow:auto;border-radius:20px 20px 0 0;padding:22px 20px calc(24px + env(safe-area-inset-bottom,0px))">'+body+'</div>';
  m.addEventListener('click',function(e){if(e.target===m)m.remove()});
  document.body.appendChild(m);
  var co=document.getElementById('bbCartCheckout5');
  if(co)co.onclick=function(){m.remove();var cb=document.getElementById('cartBar')||document.getElementById('cartIconBtn');if(cb)cb.click();};
}
document.addEventListener('click',function(e){
  var btn=e.target.closest('#bb-bottombar button,.tabbar .tab-btn');if(!btn)return;
  var t=(btn.textContent||'').trim();
  if(/cart/i.test(t)){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();showCart();}
  else if(/menu/i.test(t)){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();goMenu();}
},true);
function hideCartBar(){
  var open=!!document.querySelector('dialog[open],#bbModal,#bbCartModal');
  if(!open)document.querySelectorAll('div,section,aside').forEach(function(d){
    if(open)return;var cs=getComputedStyle(d),r=d.getBoundingClientRect();
    if(cs.position==='fixed'&&r.width>240&&r.height>220&&/your cart|your order/i.test(d.textContent||'')&&cs.display!=='none')open=true;
  });
  document.querySelectorAll('#cartBar,button,a,div').forEach(function(b){
    var t=(b.textContent||'').replace(/\s+/g,' ').trim();
    if(b.id==='cartBar'||(/item.*cart-la|view cart/i.test(t)&&t.length<60&&getComputedStyle(b).position==='fixed')){
      b.style.setProperty('visibility',open?'hidden':'visible','important');
      b.style.setProperty('pointer-events',open?'none':'auto','important');
    }
  });
}
function run(){fixNav();hideCartBar();}
run();document.addEventListener('DOMContentLoaded',run);
document.addEventListener('click',function(){setTimeout(run,60);setTimeout(run,400)},true);

})();


/* bb-fix-v6 */
(function(){
function ensureBar(){
  var bar=document.getElementById('bb-bottombar');
  var tab=document.querySelector('.tabbar');
  if(bar){bar.style.setProperty('display','grid','important');bar.style.setProperty('z-index','2147483000','important');if(tab)tab.style.setProperty('display','none','important');}
  else if(tab){tab.style.setProperty('display','block','important');tab.style.setProperty('position','fixed','important');tab.style.setProperty('left','0','important');tab.style.setProperty('right','0','important');tab.style.setProperty('bottom','0','important');tab.style.setProperty('z-index','2147483000','important');}
  ['bb-orders-page','bb-account','bb-ai-page'].forEach(function(id){
    var p=document.getElementById(id);
    if(p){p.style.paddingBottom='calc(92px + env(safe-area-inset-bottom,0px))';}
  });
}
ensureBar();document.addEventListener('DOMContentLoaded',ensureBar);
document.addEventListener('click',function(){setTimeout(ensureBar,60);setTimeout(ensureBar,400)},true);

})();


/* bb-fix-v7 */
(function(){
function hideBar(){
  var open=!!document.querySelector('#bbCartModal,#bbModal,dialog[open]');
  var bar=document.getElementById('cartBar');
  if(bar){bar.style.setProperty('display',open?'none':'','important');bar.style.setProperty('visibility',open?'hidden':'visible','important');}
}
hideBar();document.addEventListener('click',function(){setTimeout(hideBar,30);setTimeout(hideBar,300)},true);

})();


/* bb-fix-v8 */
(function(){
document.addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b)return;
  if(/^(add items|add more items)$/i.test((b.textContent||'').trim())&&b.closest('#cartBackdrop,dialog,[role="dialog"]')){
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    var bd=document.getElementById('cartBackdrop');if(bd)bd.hidden=true;
    document.querySelectorAll('dialog[open]').forEach(function(d){try{d.close()}catch(x){}});
    if(window.bbGoMenu)window.bbGoMenu();
  }
},true);
function rename(){document.querySelectorAll('button').forEach(function(b){if(/add more items/i.test(b.textContent||''))b.textContent='Add items'})}
rename();
})();


/* bb-fix-v10 */
(function(){
document.addEventListener('click',function(e){
  var b=e.target.closest('button,a');if(!b)return;
  if(/continue shopping/i.test((b.textContent||'').trim())){
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    ['bb-order-confirm','bbCartModal','bbModal'].forEach(function(id){var el=document.getElementById(id);if(el)el.remove()});
    document.querySelectorAll('dialog[open]').forEach(function(d){try{d.close()}catch(x){}});
    var bd=document.getElementById('cartBackdrop');if(bd)bd.hidden=true;
    document.body.style.overflow='';
    if(window.bbGoMenu)window.bbGoMenu();
    else{var t=document.getElementById('menuTop');if(t)t.scrollIntoView({behavior:'smooth',block:'start'})}
  }
},true);
})();


/* bb-fix-v11 */
(function(){
function ensureHome(){
  document.querySelectorAll('#bb-bottombar,.tabbar').forEach(function(bar){
    var btns=[].slice.call(bar.querySelectorAll('button'));
    if(btns.some(function(b){return /^home$/i.test((b.textContent||'').trim())}))return;
    var menu=btns.find(function(b){return /menu/i.test(b.textContent||'')});
    if(!menu)return;
    var home=menu.cloneNode(true);
    home.querySelectorAll('.bb-badge,.tab-badge').forEach(function(x){x.remove()});
    var span=home.querySelector('span:not(.bb-badge):not(.tab-badge)');
    if(span)span.textContent='Home';
    home.dataset.tab='home';
    bar.insertBefore(home,bar.firstChild);
  });
}
document.addEventListener('click',function(e){
  var btn=e.target.closest('#bb-bottombar button,.tabbar .tab-btn');if(!btn)return;
  if(/^home$/i.test((btn.textContent||'').trim())){
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    ['bb-orders-page','bb-account','bb-ai-page','bbCartModal','bbModal','bb-order-confirm'].forEach(function(id){var el=document.getElementById(id);if(el)el.remove()});
    document.querySelectorAll('dialog[open]').forEach(function(d){try{d.close()}catch(x){}});
    var bd=document.getElementById('cartBackdrop');if(bd)bd.hidden=true;
    document.body.style.overflow='';
    window.scrollTo({top:0,behavior:'smooth'});
  }
},true);
ensureHome();document.addEventListener('DOMContentLoaded',ensureHome);

})();


/* bb-fix-v16 */
(function(){
var dismissed=0;
function build(){
  if(document.getElementById('bb-float-cart'))return;
  var el=document.createElement('div');el.id='bb-float-cart';
  el.innerHTML='<img src="/frontend/assets/img/brownie-bakers-logo.png" alt="" onerror="this.style.display=\'none\'"><div class="bb-fc-main"><div class="bb-fc-name">Brownie Bakers</div><button type="button" class="bb-fc-menu">View Menu \u203A</button></div><button type="button" class="bb-fc-view">View Cart<small id="bb-fc-count">1 item</small></button><button type="button" class="bb-fc-x" aria-label="Close">\u00D7</button>';
  document.body.appendChild(el);
  el.querySelector('.bb-fc-menu').onclick=function(){if(window.bbGoMenu)window.bbGoMenu()};
  el.querySelector('.bb-fc-view').onclick=function(){var b=document.getElementById('cartBar');if(b)b.click()};
  el.querySelector('.bb-fc-x').onclick=function(){dismissed=count();el.classList.remove('show')};
}
function count(){
  var bar=document.getElementById('cartBar');
  var m=bar&&(bar.textContent||'').match(/(\d+)\s*item/);
  if(m)return parseInt(m[1],10);
  if(window.__cart)return window.__cart.reduce(function(s,i){return s+(+i.qty||1)},0);
  return 0;
}
function total(){
  var t=document.getElementById('cartBarTotal');
  return t?t.textContent.trim():'';
}
function run(){
  build();
  var el=document.getElementById('bb-float-cart');if(!el)return;
  var n=count();
  var open=!!document.querySelector('#bbCartModal,#bbModal,dialog[open]')||(document.getElementById('cartBackdrop')&&!document.getElementById('cartBackdrop').hidden);
  if(n!==dismissed&&n>0)dismissed=0;
  var show=n>0&&!open&&dismissed!==n;
  el.classList.toggle('show',show);
  var c=document.getElementById('bb-fc-count');
  if(c)c.textContent=n+(n===1?' item':' items')+(total()?' \u00B7 '+total():'');
}
run();document.addEventListener('DOMContentLoaded',run);


})();


/* bb-fix-v22 */
(function(){
function run(){
  var laptop=window.matchMedia('(pointer:fine)').matches;
  var bar=document.querySelector('.tabbar');
  if(bar)bar.style.setProperty('display',laptop?'none':'block','important');
}
run();document.addEventListener('DOMContentLoaded',run);
})();


/* bb-fix-v31 */
(function(){function run(){var el=document.getElementById('bb-float-cart'),bar=document.getElementById('cartBar');if(!el||!bar)return;var m=(bar.textContent||'').match(/(\d+)\s*item/);var n=m?parseInt(m[1],10):0;var open=document.getElementById('cartBackdrop')&&!document.getElementById('cartBackdrop').hidden;if(n>0&&!open){el.classList.add('show');var c=document.getElementById('bb-fc-count');if(c)c.textContent=n+(n===1?' item':' items');}else if(open){el.classList.remove('show');}}
document.addEventListener('click',function(){setTimeout(run,180)});})();
