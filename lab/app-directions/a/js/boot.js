(function () {
  var q = new URLSearchParams(location.search), d = document.documentElement;
  function pick(key, ok, dflt) {
    var v = q.get(key);
    try {
      if (v) localStorage.setItem('mf-' + key, v);
      else v = localStorage.getItem('mf-' + key);
    } catch (e) {}
    return ok.indexOf(v) < 0 ? dflt : v;
  }
  var l = pick('lang', ['en', 'ar'], 'en');
  d.lang = l; d.dir = l === 'ar' ? 'rtl' : 'ltr'; d.dataset.lang = l;
  d.dataset.theme = pick('theme', ['dark', 'light'], 'dark');
  if (q.get('grid')) d.dataset.grid = '1';
})();
