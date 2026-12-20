// Tiny i18n engine: EN and formal Arabic, RTL through <html dir>.
window.I18N = { en: {}, ar: {} };
(function () {
  var q = new URLSearchParams(location.search);
  var lang = q.get('lang');
  if (lang !== 'en' && lang !== 'ar') {
    try { lang = localStorage.getItem('mf-lang'); } catch (e) {}
  }
  if (lang !== 'ar') lang = 'en';
  window.LANG = lang;
  var root = document.documentElement;
  root.lang = lang;
  root.dir = lang === 'ar' ? 'rtl' : 'ltr';
  window.t = function (k) {
    return I18N[lang][k] != null ? I18N[lang][k] : (I18N.en[k] || k);
  };
  window.applyI18n = function (scope) {
    scope = scope || document;
    scope.querySelectorAll('[data-t]').forEach(function (n) {
      n.textContent = t(n.dataset.t);
    });
    scope.querySelectorAll('[data-t-ph]').forEach(function (n) {
      n.placeholder = t(n.dataset.tPh);
    });
    scope.querySelectorAll('[data-t-aria]').forEach(function (n) {
      n.setAttribute('aria-label', t(n.dataset.tAria));
    });
  };
  window.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
})();
