// Shell: header, tab bar, language switch, link carrying, helpers.
(function () {
  var page = document.body.dataset.page;
  var items = [['home', 'nav.home'], ['concepts', 'nav.concepts'],
    ['job', 'nav.job'], ['messages', 'nav.msg']];
  var other = LANG === 'ar' ? 'en' : 'ar';
  function links(cls) {
    return items.map(function (i) {
      return '<a href="' + i[0] + '.html" data-t="' + i[1] + '"'
        + (i[0] === page ? ' aria-current="page"' : '') + '></a>';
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
      + '<nav class="tabs">' + links() + '</nav>';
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
