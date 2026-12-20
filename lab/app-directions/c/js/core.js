/* Shared shell: language, icons, nav, live line, toast. No build step. */
(function () {
  var I = (window.I18N = window.I18N || { en: {}, ar: {} });
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var q = new URLSearchParams(location.search).get('lang');
  if (q === 'ar' || q === 'en') store.set('mf-lang', q);
  var lang = store.get('mf-lang') || 'en';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ICONS = {
    home: '<path d="M4 11 12 4l8 7v9H4z"/><path d="M10 20v-5h4v5"/>',
    star: '<path d="M7 7h10v10H7z"/><path d="M12 3l9 9-9 9-9-9z"/>',
    job: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    send: '<path d="M4 12 20 4l-5 16-3-7z"/>',
    clip: '<path d="M8 12l6-6a3 3 0 014 4l-8 8a5 5 0 01-7-7l7-7"/>'
  };
  var NAV = [['home.html', 'home', 'nav.home'], ['concepts.html', 'star',
    'nav.direction'], ['job.html', 'job', 'nav.job'],
    ['messages.html', 'chat', 'nav.messages']];
  function icon(n) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" ' +
      'aria-hidden="true">' + ICONS[n] + '</svg>';
  }
  var STAR = '<svg viewBox="0 0 32 32" aria-hidden="true"><polygon fill=' +
    '"currentColor" points="16.0,1.0 19.1,8.4 26.6,5.4 23.6,12.9 31.0,16.0 23.6,19.1 26.6,26.6 19.1,23.6 16.0,31.0 12.9,23.6 5.4,26.6 8.4,19.1 1.0,16.0 8.4,12.9 5.4,5.4 12.9,8.4"/></svg>';
  var MARK = '<svg class="logo-mark" viewBox="0 0 44 44" fill="none" ' +
    'stroke="currentColor" stroke-width="1.4" aria-hidden="true">' +
    '<rect x="9" y="9" width="26" height="26"/>' +
    '<path d="M22 2l20 20-20 20L2 22z"/><circle cx="22" cy="22" r="6"/></svg>';
  function t(k, l) { var d = I[l || lang]; return d && d[k] != null ? d[k] : k; }
  function other() { return lang === 'ar' ? 'en' : 'ar'; }
  function apply(root) {
    root = root || document;
    var h = document.documentElement;
    h.lang = lang; h.dir = lang === 'ar' ? 'rtl' : 'ltr';
    root.querySelectorAll('[data-t]').forEach(function (e) {
      e.textContent = t(e.dataset.t); });
    root.querySelectorAll('[data-alt]').forEach(function (e) {
      e.textContent = t(e.dataset.alt, other()); e.lang = other();
      e.dir = other() === 'ar' ? 'rtl' : 'ltr'; });
    root.querySelectorAll('[data-tl]').forEach(function (e) {
      e.textContent = t(e.dataset.tl, e.lang);
      e.dir = e.lang === 'ar' ? 'rtl' : 'ltr'; });
    root.querySelectorAll('[data-ph]').forEach(function (e) {
      e.placeholder = t(e.dataset.ph); });
    root.querySelectorAll('[data-aria]').forEach(function (e) {
      e.setAttribute('aria-label', t(e.dataset.aria)); });
    document.title = t('app.title') + ' · ' + t('page.' + document.body.dataset.page);
  }
  function shell() {
    var page = document.body.dataset.page, rail = document.getElementById('rail'),
      bar = document.getElementById('tabbar');
    var tabs = NAV.map(function (n) {
      return '<a class="tab" href="' + n[0] + '"' + (n[0].indexOf(page) === 0 ?
        ' aria-current="page"' : '') + '>' + icon(n[1]) + '<span data-t="' +
        n[2] + '"></span></a>'; }).join('');
    if (rail) rail.innerHTML = MARK + '<nav>' + tabs + '</nav>';
    if (bar) bar.innerHTML = tabs;
    var tb = document.getElementById('topbar');
    if (tb) tb.innerHTML = '<span class="ref" data-t="order.ref"></span>' +
      '<span class="grow"></span><div class="lang" role="group" ' +
      'aria-label="Language"><button data-l="en" aria-pressed="false">' +
      'English</button><button data-l="ar" aria-pressed="false" lang="ar">' +
      'العربية</button></div>';
    document.querySelectorAll('[data-l]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.l === lang));
      b.onclick = function () { lang = b.dataset.l; store.set('mf-lang', lang);
        document.querySelectorAll('[data-l]').forEach(function (x) {
          x.setAttribute('aria-pressed', String(x.dataset.l === lang)); });
        apply(); document.dispatchEvent(new CustomEvent('langchange')); };
    });
  }
  function live(keys) {
    var box = document.querySelector('[data-live]'); if (!box) return;
    var line = box.querySelector('.line'), i = 0;
    function show() { line.textContent = t(keys[i % keys.length]); }
    show(); document.addEventListener('langchange', show);
    if (reduce) return;
    setInterval(function () { line.classList.add('out'); setTimeout(function () {
      i++; show(); line.classList.remove('out'); }, 420); }, 5200);
  }
  function toast(k) {
    var el = document.getElementById('toast'); if (!el) return;
    el.textContent = t(k); el.classList.add('on');
    clearTimeout(el._t); el._t = setTimeout(function () {
      el.classList.remove('on'); }, 3200);
  }
  window.MF = { t: t, icon: icon, STAR: STAR, MARK: MARK, apply: apply,
    live: live, toast: toast, store: store, reduce: reduce,
    lang: function () { return lang; } };
  document.addEventListener('DOMContentLoaded', function () {
    shell(); apply();
    document.querySelectorAll('[data-icon]').forEach(function (e) {
      e.innerHTML = icon(e.dataset.icon); });
    document.dispatchEvent(new CustomEvent('mfready'));
  });
})();
