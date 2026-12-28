/* bb-owner-recent — organised from inline owner.html */
(function(){
function el(id){return document.getElementById(id)}
function esc(x){return String(x==null?'':x).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function ist(d){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(d)}
function pick(o,ks){for(var i=0;i<ks.length;i++){if(o&&o[ks[i]])return o[ks[i]]}var f=(o&&o.fields)||{};for(var i=0;i<ks.length;i++){if(f[ks[i]])return f[ks[i]];var lk=ks[i].toLowerCase();for(var k in f){if(k.toLowerCase()===lk&&f[k])return f[k]}}var t=(o&&typeof o.summary==='string')?o.summary:'';var labels={'customer_name':['Customer Name','Customer','Name','Party Name'],'name':['Customer Name','Name'],'phone':['Mobile Number','Phone Number','Mobile','Phone','Contact'],'mobile':['Mobile Number','Mobile'],'created_at':['Received','Order Date'],'received_at':['Received']};for(var i=0;i<ks.length;i++){var ls=labels[ks[i]]||[];for(var j=0;j<ls.length;j++){var m=t.match(new RegExp('(?:^|\\n)\\s*'+ls[j]+'\\s*[:\\-]\\s*([^\\n|]+)','i'));if(m)return m[1].trim()}}return''}
async function loadRecent(mode){
 var pw=el('pin')?el('pin').value:''; var list=el('list'); if(!list)return;
 if(!pw){list.innerHTML='<p>Enter owner password above, then choose Today / Yesterday / Custom.</p>';return}
 list.innerHTML='<p>Loading recent orders…</p>';
 try{var r=await fetch('/owner-orders.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({pin:pw,password:pw})});var j=await r.json();
 if(!j.ok)throw new Error(j.error||'Could not load orders');
 var target=mode==='today'?ist(new Date()):mode==='yesterday'?ist(new Date(Date.now()-864e5)):(el('bbCustomDate')?el('bbCustomDate').value:'');
 var orders=(j.orders||[]).filter(function(o){if(!target)return true;var d=new Date(String(pick(o,['received_at','created_at','created','date','order_date'])).replace(' ','T'));return !isNaN(d)&&ist(d)===target});
 orders.sort(function(a,b){return String(pick(b,['created_at','created','date'])).localeCompare(String(pick(a,['created_at','created','date'])))})
 list.innerHTML=orders.length?orders.map(function(o){var items=o.items||o.cart||[];if(typeof items==='string'){try{items=JSON.parse(items)}catch(e){items=[{name:items,qty:1}]}}
 var it=(Array.isArray(items)?items:[]).map(function(i){return esc((i.qty||i.quantity||1)+' x '+(i.name||i.item||i.title||'Item'))}).join(', ');
 return '<div style="background:#fff;border:1px solid #e4d7fb;border-radius:14px;padding:14px;margin:10px 0"><b>'+esc(pick(o,['customer_name','party_name','name','customer','full_name'])||'Guest')+'</b> · '+esc(pick(o,['phone','mobile','contact','customer_phone','mobile_number','phone_number','whatsapp']))+'<br>'+it+'<br><b>₹'+esc(pick(o,['total','grand_total','amount'])||0)+'</b></div>'}).join(''):'<p>No orders for this date.</p>';
 }catch(e){list.innerHTML='<p>'+esc(e.message)+'</p>'}
}
function init(){var sec=el('ordersec')||el('list');if(!sec||el('bbRecentTools'))return;
 var d=document.createElement('div');d.id='bbRecentTools';d.style.cssText='display:flex;gap:8px;flex-wrap:wrap;margin:12px 0';
 d.innerHTML='<button type="button" data-m="today">Today</button><button type="button" data-m="yesterday">Yesterday</button><input type="date" id="bbCustomDate"><button type="button" data-m="custom">Custom</button><a href="/staff.html#staff" style="background:#4b1d7a;color:#fff;padding:10px 14px;border-radius:10px;text-decoration:none;font-weight:700">Staff Management / Create Staff</a>';
 sec.parentNode.insertBefore(d,sec);
 d.addEventListener('click',function(e){var b=e.target.closest('button');if(b)loadRecent(b.dataset.m)});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();setTimeout(init,800);
})();
