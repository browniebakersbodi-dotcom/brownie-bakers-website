(function () {
  if (window.__bbAiGoogleSearch) return;
  window.__bbAiGoogleSearch = 1;

  function addStyles() {
    if (document.getElementById('bb-google-style')) return;
    var s = document.createElement('style');
    s.id = 'bb-google-style';
    s.textContent =
      '.bb-gmatch{margin:12px 0 6px;padding:12px;border-radius:16px;background:#fff8f0;border:1px solid #ead8c3}' +
      '.bb-gmatch-head{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px}' +
      '.bb-gmatch-head b{color:#3b1d10;font-size:15px}' +
      '.bb-gmatch-btn{display:inline-flex;align-items:center;gap:6px;background:#5a2d16;color:#fff!important;text-decoration:none;border:0;border-radius:999px;padding:7px 14px;font-size:13px;font-weight:700;cursor:pointer}' +
      '.bb-gmatch-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px}' +
      '@media(max-width:520px){.bb-gmatch-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.bb-gmatch-btn{width:100%;justify-content:center;min-height:42px;font-size:14px}}' +
      '.bb-gmatch-card{display:flex;flex-direction:column;background:#fff;border:1px solid #ead8c3;border-radius:12px;overflow:hidden;text-decoration:none;color:#2b1a12;transition:transform .15s,box-shadow .15s}' +
      '.bb-gmatch-card:hover{transform:translateY(-2px);box-shadow:0 6px 18px rgba(0,0,0,.1)}' +
      '.bb-gmatch-card img{width:100%;height:112px;object-fit:cover;display:block;background:#f5ede3}' +
      '.bb-gmatch-cap{padding:7px 8px;font-size:12px;line-height:1.3;font-weight:600}' +
      '.bb-gmatch-src{display:block;color:#7a6254;font-weight:400;font-size:11px;margin-top:2px}' +
      '.bb-gmatch-note{font-size:12px;color:#6e5648;margin:6px 0 0}';
    document.head.appendChild(s);
  }

  function extractQuery(board) {
    var qEl = board.querySelector('.online-query');
    if (qEl && qEl.textContent) {
      return qEl.textContent.replace(/^[\s⌕]+/, '').trim();
    }
    var a = board.querySelector('a.online-card[href*="google.com/search"]');
    if (a) {
      try {
        var u = new URL(a.href);
        return (u.searchParams.get('q') || '').trim();
      } catch (e) {}
    }
    return '';
  }

  function renderResults(box, data) {
    box.innerHTML = '';
    var head = document.createElement('div');
    head.className = 'bb-gmatch-head';

    var title = document.createElement('b');
    title.textContent = (data.results && data.results.length)
      ? 'Best match cakes from Google'
      : 'Search best match on Google';
    head.appendChild(title);

    var openBtn = document.createElement('a');
    openBtn.className = 'bb-gmatch-btn';
    openBtn.href = data.search_url || ('https://www.google.com/search?udm=2&q=' + encodeURIComponent(data.query || 'cake design'));
    openBtn.target = '_blank';
    openBtn.rel = 'noopener noreferrer';
    openBtn.textContent = 'Open on Google ↗';
    head.appendChild(openBtn);
    box.appendChild(head);

    if (data.results && data.results.length) {
      var grid = document.createElement('div');
      grid.className = 'bb-gmatch-grid';
      data.results.forEach(function (item) {
        var card = document.createElement('a');
        card.className = 'bb-gmatch-card';
        card.href = item.context_link || data.search_url;
        card.target = '_blank';
        card.rel = 'noopener noreferrer';

        var img = document.createElement('img');
        img.src = item.thumb || item.image;
        img.alt = item.title || 'Cake design';
        img.loading = 'lazy';
        img.referrerPolicy = 'no-referrer';
        img.onerror = function () { card.style.display = 'none'; };
        card.appendChild(img);

        var cap = document.createElement('div');
        cap.className = 'bb-gmatch-cap';
        cap.textContent = (item.title || 'Cake design').slice(0, 60);
        if (item.source) {
          var src = document.createElement('span');
          src.className = 'bb-gmatch-src';
          src.textContent = item.source;
          cap.appendChild(src);
        }
        card.appendChild(cap);
        grid.appendChild(card);
      });
      box.appendChild(grid);

      var tip = document.createElement('p');
      tip.className = 'bb-gmatch-note';
      tip.textContent = 'Tap any match to view the full design, then screenshot & attach it to your order.';
      box.appendChild(tip);
    } else {
      var p = document.createElement('p');
      p.className = 'bb-gmatch-note';
      p.textContent = data.query
        ? 'Tap "Open on Google" to see live Google cake photo matches for: "' + data.query + '".'
        : 'Tap "Open on Google" to browse matching cake designs.';
      box.appendChild(p);
    }
  }

  function enhanceBoard(board) {
    if (!board || board.dataset.bbGoogleDone) return;
    var query = extractQuery(board);
    if (!query) return;
    board.dataset.bbGoogleDone = '1';
    addStyles();

    var box = document.createElement('div');
    box.className = 'bb-gmatch';
    var loading = document.createElement('p');
    loading.className = 'bb-gmatch-note';
    loading.textContent = 'Looking up best match cake designs on Google…';
    box.appendChild(loading);

    var grid = board.querySelector('.online-grid');
    if (grid) {
      board.insertBefore(box, grid);
    } else {
      board.appendChild(box);
    }

    fetch('/cake-search.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: query })
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.ok) {
          renderResults(box, d);
        } else {
          renderResults(box, {
            query: query,
            search_url: 'https://www.google.com/search?udm=2&q=' + encodeURIComponent(query),
            results: []
          });
        }
      })
      .catch(function () {
        renderResults(box, {
          query: query,
          search_url: 'https://www.google.com/search?udm=2&q=' + encodeURIComponent(query),
          results: []
        });
      });
  }

  function scan() {
    document.querySelectorAll('.online-board').forEach(enhanceBoard);
  }

  if (window.MutationObserver) {
    var _bbGt=null;new MutationObserver(function(){clearTimeout(_bbGt);_bbGt=setTimeout(scan,300);}).observe(document.documentElement,{childList:true,subtree:true});
  }
  scan();
})();
