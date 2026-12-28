(function(){var css=document.createElement('style');css.id='bb-mobile-fix-v29';css.textContent='@media(max-width:820px){#bb-bottom-nav{position:fixed!important;left:0!important;right:0!important;bottom:0!important;z-index:2147483000!important}dialog[open]{max-height:calc(100dvh - 84px)!important;overflow-y:auto!important;overscroll-behavior:contain!important}body{padding-bottom:170px!important}}';document.head.appendChild(css);
function vis(e){if(!e)return false;var r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&s.opacity!=='0';}
function set(e,p,v){e.style.setProperty(p,v,'important');}
function run(){
var nav=document.getElementById('bb-bottom-nav');var navH=vis(nav)?Math.round(nav.getBoundingClientRect().height):62;if(navH<40||navH>110)navH=62;
var cart=null;document.querySelectorAll('button').forEach(function(b){var t=(b.textContent||'').replace(/\s+/g,' ');if(/cart-la/.test(t)&&/Order/.test(t))cart=b;});
var cartH=0,cartVis=vis(cart);
if(cartVis){cartH=Math.round(cart.getBoundingClientRect().height)||54;set(cart,'position','fixed');set(cart,'left','12px');set(cart,'right','12px');set(cart,'width','auto');set(cart,'bottom',(navH+10)+'px');set(cart,'z-index','2147482900');set(cart,'margin','0');}
var dialogs=[];document.querySelectorAll('dialog[open],[role="dialog"]').forEach(function(d){if(vis(d))dialogs.push(d);});
dialogs.forEach(function(d){
var isCart=/Your Cart/.test(d.textContent||'');
var reserve=navH+(cartVis&&!isCart?cartH+22:14);
set(d,'max-height','calc(100dvh - '+(reserve+8)+'px)');
set(d,'overflow-y','auto');set(d,'padding-bottom',(reserve+18)+'px');set(d,'box-sizing','border-box');
d.querySelectorAll('button').forEach(function(b){var t=(b.textContent||'').replace(/\s+/g,' ').trim();if(/^(Add\b|Add to cart|Order now|Checkout|Place order|Confirm order)/i.test(t)){var p=b.parentElement;if(p&&p!==d){set(p,'position','sticky');set(p,'bottom',(reserve+6)+'px');set(p,'z-index','50');set(p,'background','#ffffff');}set(b,'position','relative');set(b,'z-index','51');}});
});
var ai=null;document.querySelectorAll('button').forEach(function(b){var a=b.getAttribute('aria-label')||'';if(b.id==='bb-ai-toggle'||/Brownie AI/i.test(a)||/Brownie AI\s*$/.test((b.textContent||'').trim()))ai=b;});
if(ai){
if(dialogs.length){set(ai,'visibility','hidden');set(ai,'pointer-events','none');set(ai,'opacity','0');}
else{set(ai,'visibility','visible');set(ai,'pointer-events','auto');set(ai,'opacity','1');set(ai,'position','fixed');set(ai,'right','14px');set(ai,'left','auto');set(ai,'bottom',((cartVis?navH+10+cartH+12:navH+14))+'px');set(ai,'z-index','2147482800');set(ai,'margin','0');}
}
}
setTimeout(run,250);window.addEventListener('resize',run);run();})();
(function(){function fix(){var cart=false;document.querySelectorAll('button').forEach(function(b){var t=(b.textContent||'').replace(/\s+/g,' ').trim();if(/cart-la/.test(t))cart=true;if(t==='↑'||t==='⌃'){b.style.setProperty('bottom',(cart?'268px':'150px'),'important');b.style.setProperty('z-index','2147482700','important');}if(t==='View cart'){var p=b;for(var i=0;i<5&&p;i++){if(getComputedStyle(p).position==='fixed'){p.style.setProperty('bottom',(cart?'268px':'150px'),'important');p.style.setProperty('z-index','2147482750','important');break;}p=p.parentElement;}}});}setTimeout(fix,250);fix();})();
