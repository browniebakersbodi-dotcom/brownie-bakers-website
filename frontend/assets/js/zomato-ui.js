/* Brownie Bakers — Zomato-Inspired Interactive UI Layer */
(function () {
  if (window.__bbZomatoUI) return;
  window.__bbZomatoUI = 1;

  var NON_VEG_RE = /\b(chicken|egg|mutton|beef|pork|fish|prawn|non-veg|non veg)\b/i;

  function buildSearchBar(extraClass) {
    var wrap = document.createElement('div');
    wrap.className = 'z-search-bar ' + (extraClass || '');
    var savedBranch = (localStorage.getItem('bb_branch') || 'bodi').toLowerCase();
    wrap.innerHTML =
      '<div class="z-loc-wrap">' +
        '<svg class="z-loc-pin" width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
          '<path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/>' +
        '</svg>' +
        '<select class="z-loc-select" aria-label="Select branch">' +
          '<option value="bodi"' + (savedBranch === 'bodi' ? ' selected' : '') + '>Bodi</option>' +
          '<option value="chinnamanur"' + (savedBranch === 'chinnamanur' ? ' selected' : '') + '>Chinnamanur</option>' +
          '<option value="cumbum"' + (savedBranch === 'cumbum' ? ' selected' : '') + '>Cumbum</option>' +
        '</select>' +
      '</div>' +
      '<div class="z-search-input-wrap">' +
        '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">' +
          '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>' +
        '</svg>' +
        '<input class="z-search-input" type="search" placeholder="Search for cakes, brownies, pizzas or desserts" aria-label="Search menu">' +
      '</div>';

    var sel = wrap.querySelector('.z-loc-select');
    sel.addEventListener('change', function () {
      var val = sel.value;
      localStorage.setItem('bb_branch', val);
      localStorage.setItem('bb_branch_manual', '1');
      // Sync all branch selectors on page
      document.querySelectorAll('.z-loc-select').forEach(function (other) {
        if (other !== sel) other.value = val;
      });
      var cartBranch = document.getElementById('cartBranch');
      if (cartBranch) {
        for (var i = 0; i < cartBranch.options.length; i++) {
          if (cartBranch.options[i].text.toLowerCase().indexOf(val) >= 0) {
            cartBranch.selectedIndex = i;
            cartBranch.dispatchEvent(new Event('change', { bubbles: true }));
            break;
          }
        }
      }
      var badge = document.getElementById('branchBadge');
      if (badge) {
        var names = { bodi: 'Bodi', chinnamanur: 'Chinnamanur', cumbum: 'Cumbum' };
        badge.textContent = '📍 Ordering from ' + (names[val] || val);
        badge.hidden = false;
      }
    });

    var inp = wrap.querySelector('.z-search-input');
    inp.addEventListener('input', function () {
      var target = document.getElementById('menuSearch');
      if (target) {
        target.value = inp.value;
        target.dispatchEvent(new Event('input', { bubbles: true }));
      }
      document.querySelectorAll('.z-search-input').forEach(function (other) {
        if (other !== inp && other.value !== inp.value) other.value = inp.value;
      });
    });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        var mt = document.getElementById('menuTop');
        if (mt) mt.scrollIntoView({ behavior: 'smooth' });
      }
    });
    return wrap;
  }

  function enhanceHeader() {
    var nav = document.querySelector('header .nav');
    if (!nav || nav.querySelector('.z-search-bar')) return;
    var links = nav.querySelector('.navlinks');
    var bar = buildSearchBar('z-desktop-only');
    if (links) nav.insertBefore(bar, links);
    else nav.appendChild(bar);
  }

  function enhanceModeTabs() {
    if (document.querySelector('.z-mode-tabs')) return;
    var header = document.querySelector('header');
    if (!header) return;
    var tabs = document.createElement('div');
    tabs.className = 'z-mode-tabs';
    tabs.innerHTML =
      '<div class="wrap">' +
        '<button type="button" class="z-mode-tab active" data-ztab="delivery"><span class="z-tab-ico">🛵</span>Delivery</button>' +
        '<button type="button" class="z-mode-tab" data-ztab="pickup"><span class="z-tab-ico">🛍️</span>Pickup</button>' +
        '<button type="button" class="z-mode-tab" data-ztab="dinein"><span class="z-tab-ico">🍽️</span>Dine-in</button>' +
        '<button type="button" class="z-mode-tab" data-ztab="custom"><span class="z-tab-ico">🎂</span>Custom Cakes</button>' +
      '</div>';
    header.insertAdjacentElement('afterend', tabs);

    tabs.addEventListener('click', function (e) {
      var btn = e.target.closest('.z-mode-tab');
      if (!btn) return;
      tabs.querySelectorAll('.z-mode-tab').forEach(function (x) { x.classList.remove('active'); });
      btn.classList.add('active');
      var mode = btn.getAttribute('data-ztab');
      if (mode === 'custom') {
        var customSec = document.getElementById('custom');
        if (customSec) customSec.scrollIntoView({ behavior: 'smooth' });
      } else {
        var menuSec = document.getElementById('menu');
        if (menuSec) menuSec.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  function enhanceHero() {
    var greet = document.querySelector('.greet.wrap');
    if (!greet || greet.querySelector('.z-hero-banner')) return;
    var h1 = greet.querySelector('.greet-h');
    var sub = greet.querySelector('.greet-sub');
    if (!h1) return;

    var banner = document.createElement('div');
    banner.className = 'z-hero-banner';
    var content = document.createElement('div');
    content.className = 'z-hero-content';
    var kicker = document.createElement('span');
    kicker.className = 'z-hero-kicker';
    kicker.textContent = 'Freshly Baked Daily';
    content.appendChild(kicker);
    content.appendChild(h1);
    if (sub) content.appendChild(sub);

    var meta = document.createElement('div');
    meta.className = 'z-hero-meta';
    meta.innerHTML =
      '<span class="z-hero-pill z-hero-rating">4.7 ★</span>' +
      '<span class="z-hero-pill">Cakes · Brownies · Pizzas</span>' +
      '<span class="z-hero-pill">Bodi · Chinnamanur · Cumbum</span>';
    content.appendChild(meta);
    banner.appendChild(content);
    greet.insertBefore(banner, greet.firstChild);

    // Add mobile search bar directly below banner
    var mSearch = buildSearchBar('z-mobile-search');
    banner.insertAdjacentElement('afterend', mSearch);
  }

  function addPureVegFilter() {
    var filters = document.querySelector('.filters');
    if (!filters || document.getElementById('bbVegFilter')) return;
    var vegBtn = document.createElement('button');
    vegBtn.type = 'button';
    vegBtn.id = 'bbVegFilter';
    vegBtn.className = 'filter-chip';
    vegBtn.setAttribute('aria-pressed', 'false');
    vegBtn.textContent = 'Pure Veg';
    vegBtn.addEventListener('click', function () {
      var on = vegBtn.getAttribute('aria-pressed') !== 'true';
      vegBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      vegBtn.classList.toggle('active', on);
      document.querySelectorAll('.mlist li').forEach(function (li) {
        if (li.classList.contains('pzh')) return;
        var cardTitle = ((li.closest('.mcard') || {}).querySelector && (li.closest('.mcard').querySelector('h3') || {}).textContent) || '';
        var txt = (li.textContent || '') + ' ' + cardTitle;
        var isNonVeg = NON_VEG_RE.test(txt) && !/pure veg/i.test(cardTitle);
        li.classList.toggle('bb-veg-hidden', on && isNonVeg);
      });
    });
    filters.insertBefore(vegBtn, filters.firstChild);
  }

  function tagVegBadges() {
    document.querySelectorAll('.mlist li').forEach(function (li) {
      if (li.classList.contains('pzh') || li.dataset.zVeg) return;
      var nm = li.querySelector('.nm');
      if (!nm) return;
      li.dataset.zVeg = '1';
      var cardTitle = ((li.closest('.mcard') || {}).querySelector && (li.closest('.mcard').querySelector('h3') || {}).textContent) || '';
      var isNonVeg = NON_VEG_RE.test(nm.textContent || '') || (/non-veg/i.test(cardTitle));
      var dot = document.createElement('span');
      dot.className = 'z-veg-dot' + (isNonVeg ? ' nonveg' : '');
      dot.setAttribute('aria-label', isNonVeg ? 'Non-vegetarian' : 'Vegetarian');
      nm.insertBefore(dot, nm.firstChild);
    });
  }

  function renameCatHeading() {
    var cat = document.querySelector('.cats .sec-h');
    if (cat && cat.textContent.trim() === 'Categories') {
      cat.textContent = 'Inspiration for your first order';
    }
  }

  function buildUnifiedBottomBar() {
    // Remove any duplicate bottom nav created by older scripts
    var oldNav = document.getElementById('bb-bottom-nav');
    if (oldNav) oldNav.remove();
    var oldBar = document.getElementById('bb-bottombar');
    if (oldBar) oldBar.remove();

    var bar = document.createElement('nav');
    bar.id = 'bb-bottombar';
    bar.setAttribute('aria-label', 'Primary navigation');

    var items = [
      { id: 'Home', label: 'Home', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>' },
      { id: 'Menu', label: 'Menu', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h16M4 18h10"/></svg>' },
      { id: 'Cart', label: 'Cart', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/><path d="M3 4h2l2.4 11.5h10.8L20.5 8H6"/></svg>' },
      { id: 'Orders', label: 'Orders', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z"/><path d="M9 8h6M9 12h6"/></svg>' },
      { id: 'Account', label: 'Account', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.8-4 5-6 8-6s6.2 2 8 6"/></svg>' },
      { id: 'AI', label: 'AI', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 4.4L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.6z"/></svg>' }
    ];

    items.forEach(function (it, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      if (idx === 0) btn.className = 'bb-z-active';
      btn.innerHTML = it.svg + '<span>' + it.label + '</span>';
      btn.addEventListener('click', function () {
        bar.querySelectorAll('button').forEach(function (x) { x.classList.remove('bb-z-active'); });
        btn.classList.add('bb-z-active');
        if (it.id === 'Home') {
          ['bb-account', 'bb-orders-page', 'bb-ai-page'].forEach(function (id) {
            var e = document.getElementById(id);
            if (e) e.remove();
          });
          document.body.style.overflow = '';
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (it.id === 'Menu') {
          var mt = document.getElementById('menuTop') || document.getElementById('menu');
          if (mt) mt.scrollIntoView({ behavior: 'smooth' });
        } else if (it.id === 'Cart') {
          var cb = document.getElementById('cartIconBtn');
          if (cb) cb.click();
          else if (window.bbShowCart) window.bbShowCart();
        } else if (it.id === 'Orders') {
          if (window.bbOpenOrdersOnly) window.bbOpenOrdersOnly();
        } else if (it.id === 'Account') {
          var lb = document.getElementById('loginBtn');
          if (lb) lb.click();
        } else if (it.id === 'AI') {
          var ai = document.getElementById('ai');
          if (ai) ai.scrollIntoView({ behavior: 'smooth' });
        }
      });
      bar.appendChild(btn);
    });
    document.body.appendChild(bar);
    syncCartBadge();
  }

  function syncCartBadge() {
    var headBadge = document.getElementById('cartBadge');
    var n = headBadge && !headBadge.hidden ? parseInt(headBadge.textContent || '0', 10) || 0 : 0;
    if (!n) {
      try {
        var c = JSON.parse(localStorage.getItem('bb_cart') || '[]');
        n = c.reduce(function (s, i) { return s + (parseInt(i.qty || 1, 10) || 1); }, 0);
      } catch (e) {}
    }
    var bar = document.getElementById('bb-bottombar');
    if (!bar) return;
    bar.querySelectorAll('button').forEach(function (b) {
      if (!/Cart/i.test(b.textContent || '')) return;
      var badge = b.querySelector('.bb-badge');
      if (n > 0) {
        if (!badge) {
          badge = document.createElement('span');
          badge.className = 'bb-badge';
          b.appendChild(badge);
        }
        badge.textContent = String(n);
      } else if (badge) {
        badge.remove();
      }
    });
  }

  function init() {
    enhanceHeader();
    enhanceModeTabs();
    enhanceHero();
    renameCatHeading();
    addPureVegFilter();
    tagVegBadges();
    buildUnifiedBottomBar();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  setTimeout(function () {
    tagVegBadges();
    syncCartBadge();
  }, 900);
  document.addEventListener('click', function () {
    setTimeout(syncCartBadge, 180);
  });
})();
