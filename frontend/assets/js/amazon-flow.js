/* Amazon-style flow (repo only, not live): Home / You / Cart / Menu / AI */
(function(){
 if(window.innerWidth>900) return;
 function ready(fn){document.readyState!=='loading'?fn():document.addEventListener('DOMContentLoaded',fn)}
 ready(function(){
  var bar=document.querySelector('.tabbar-in'); if(!bar) return;
  var byTab={}; bar.querySelectorAll('.tab-btn').forEach(function(b){byTab[b.dataset.tab]=b});
  if(byTab.account) byTab.account.childNodes[byTab.account.childNodes.length-1].textContent='You';
  if(byTab.orders) byTab.orders.style.display='none'; // Orders live inside You page
  var ai=document.createElement('button'); ai.type='button'; ai.className='tab-btn'; ai.dataset.tab='ai';
  ai.innerHTML='<span style="font-size:20px;line-height:1">✦</span>AI';
  ['home','account','cart','menu'].forEach(function(t){if(byTab[t])bar.appendChild(byTab[t])});
  bar.appendChild(ai);
  // Menu full page: left category rail + right grid (Amazon style)
  var page=document.createElement('div'); page.id='bb-menu-page';
  page.innerHTML='<div class="mp-head">Menu</div><div class="mp-body"><div class="mp-rail"></div><div class="mp-grid"></div></div>';
  document.body.appendChild(page);
  var rail=page.querySelector('.mp-rail'), grid=page.querySelector('.mp-grid');
  function buildMenu(){
    rail.innerHTML=''; grid.innerHTML='';
    document.querySelectorAll('.cat-btn').forEach(function(c,i){
      var name=(c.querySelector('.cat-name')||{}).textContent||c.getAttribute('aria-label')||('Category '+(i+1));
      var r=document.createElement('button'); r.textContent=name; if(i===0)r.className='on';
      r.onclick=function(){rail.querySelectorAll('button').forEach(function(x){x.classList.remove('on')});r.classList.add('on');page.classList.remove('open');c.click();};
      rail.appendChild(r);
      var g=document.createElement('button'); g.innerHTML=c.innerHTML;
      g.onclick=function(){page.classList.remove('open');c.click();};
      grid.appendChild(g);
    });
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest('.tabbar .tab-btn'); if(!b) return;
    if(b.dataset.tab==='menu'){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();buildMenu();page.classList.add('open');}
    else if(b.dataset.tab==='ai'){e.preventDefault();page.classList.remove('open');
      var t=document.getElementById('bb-ai-page'); if(t){t.style.display='block';}
      else{var f=document.querySelector('.ai-fab,[data-tab="ai"]:not(.tab-btn)'); if(f)f.click();}}
    else page.classList.remove('open');
  },true);
 });
})();
