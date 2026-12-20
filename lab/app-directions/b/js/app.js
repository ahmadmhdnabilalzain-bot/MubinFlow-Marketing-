// Shell: header, tab bar, language switch, link carrying, helpers.
(function () {
  var page = document.body.dataset.page;
  var items = [['home', 'nav.home', 'home'], ['chat', 'nav.chat', 'chat'],
    ['concepts', 'nav.concepts', 'grid'], ['progress', 'nav.progress',
    'pulse'], ['support', 'nav.support', 'help']];
  var group = { job: 'progress', messages: 'chat', payment: 'progress',
    approval: 'progress', delivery: 'progress' };
  page = group[page] || page;
  var other = LANG === 'ar' ? 'en' : 'ar';
  function links(cls) {
    return items.map(function (i) {
      return '<a href="' + i[0] + '.html"'
        + (i[0] === page ? ' aria-current="page"' : '') + '>'
        + (cls ? ic(i[2], 24) : '') + '<span data-t="' + i[1] + '"></span></a>';
    }).join('');
  }
  var host = document.getElementById('shell');
  if (host) {
    host.outerHTML = '<header class="top"><a class="mark" href="home.html">'
      + '<span data-t="brand"></span><small data-t="brandSub"></small></a>'
      + '<nav class="nav" data-t-aria="nav.home">' + links() + '</nav>'
      + '<button class="lang" id="lang" data-t="lang.to"></button>'
      + '<span class="me" aria-hidden="true">'
      + (LANG === 'ar' ? 'م' : 'MA') + '</span></header>'
      + '<nav class="tabs">' + links(1) + '</nav>';
  }
  document.getElementById('lang')?.addEventListener('click', function () {
    try { localStorage.setItem('mf-lang', other); } catch (e) {}
    var u = new URL(location.href);
    u.searchParams.set('lang', other);
    location.href = u.toString();
  });
  window.fmt = function (k, name) { return t(k).replace('{n}', name); };
  window.initPage = function () {
    applyI18n();
    document.querySelectorAll('.arr').forEach(function (a) {
      if (a.textContent.trim() === '→') {
        a.innerHTML = '<svg class="ic" width="20" height="20" '
          + 'aria-hidden="true"><use href="#i-arrow"/></svg>';
      }
    });
    document.querySelectorAll('a[href$=".html"]').forEach(function (a) {
      var h = a.getAttribute('href').split('?')[0];
      a.setAttribute('href', h + '?lang=' + LANG);
    });
  };
  window.openSheet = function (el) { el.classList.add('on'); };
  window.closeSheet = function (el) { el.classList.remove('on'); };
  window.CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"'
    + ' stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'
    + '<path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
})();
// Prototype step links and theme switch (not part of the product).
(function () {
  var s = [['index', 'proto.in'], ['home', 'nav.home'], ['chat', 'nav.chat'],
    ['concepts', 'nav.concepts'], ['payment', 'pay.title1'],
    ['progress', 'nav.progress'], ['approval', 'ap.title1'],
    ['delivery', 'dl.title1'], ['support', 'nav.support'],
    ['states', 'st.title1']];
  var h = '<footer class="proto"><span data-t="proto"></span>';
  s.forEach(function (i) {
    h += '<a href="' + i[0] + '.html" data-t="' + i[1] + '"></a>';
  });
  h += '<a href="#" id="theme" data-t="st.theme"></a></footer>';
  document.body.insertAdjacentHTML('beforeend', h);
  var th = new URLSearchParams(location.search).get('theme');
  if (th) document.documentElement.dataset.theme = th;
  document.getElementById('theme').onclick = function (e) {
    e.preventDefault();
    var r = document.documentElement;
    r.dataset.theme = r.dataset.theme === 'dark' ? 'light' : 'dark';
  };
})();
// Shared: query helper and the offline / error banner.
window.qs = function (k) { return new URLSearchParams(location.search).get(k); };
(function () {
  var n = document.getElementById('net');
  if (!n) return;
  function show(kind) {
    n.hidden = !kind;
    n.className = 'banner' + (kind === 'error' ? ' err' : '');
    n.innerHTML = kind ? ic(kind === 'error' ? 'alert' : 'offline') + '<span>'
      + t(kind === 'error' ? 'g.err' : 'g.offline') + '</span>' : '';
  }
  show(qs('state') === 'offline' ? 'offline' : qs('state') === 'error'
    ? 'error' : '');
  addEventListener('offline', function () { show('offline'); });
  addEventListener('online', function () { show(''); });
})();
