(function () {
  var q = new URLSearchParams(location.search), l = q.get('lang');
  try {
    if (l) localStorage.setItem('mf-lang', l);
    else l = localStorage.getItem('mf-lang');
  } catch (e) {}
  if (l !== 'ar') l = 'en';
  var d = document.documentElement;
  d.lang = l; d.dir = l === 'ar' ? 'rtl' : 'ltr'; d.dataset.lang = l;
})();
