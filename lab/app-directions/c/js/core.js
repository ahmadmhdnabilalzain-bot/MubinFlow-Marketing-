/* Shared shell: language, theme, icons, nav, live line, toast, states. */
(function () {
  var I = (window.I18N = window.I18N || { en: {}, ar: {} });
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var qs = new URLSearchParams(location.search);
  if (qs.get('lang') === 'ar' || qs.get('lang') === 'en') store.set('mf-lang', qs.get('lang'));
  if (qs.get('theme')) store.set('mf-theme', qs.get('theme'));
  var lang = store.get('mf-lang') || 'en';
  var theme = store.get('mf-theme') ||
    (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function icon(n, c) { return '<svg class="ic ' + (c || '') + '" viewBox="0 0 24 24" ' +
    'aria-hidden="true">' + ICONS[n] + '</svg>'; }
  var pts = []; for (var i = 0; i < 16; i++) { var r = i % 2 ? 8.2 : 15, a = Math.PI * i / 8;
    pts.push((16 + r * Math.sin(a)).toFixed(1) + ',' + (16 - r * Math.cos(a)).toFixed(1)); }
  var STAR = '<svg viewBox="0 0 32 32" aria-hidden="true"><polygon points="' +
    pts.join(' ') + '"/></svg>';
  var MARK = '<svg class="mark" viewBox="0 0 44 44" fill="none" stroke="currentColor" ' +
    'stroke-width="1.5" aria-hidden="true"><rect x="9" y="9" width="26" height="26"/>' +
    '<path d="M22 2l20 20-20 20L2 22z"/><circle cx="22" cy="22" r="6"/></svg>';
  var NAV = [['home.html', 'home', 'nav.home', ['home']],
    ['job.html', 'work', 'nav.work', ['job', 'concepts', 'approve', 'delivery']],
    ['messages.html', 'chat', 'nav.chat', ['messages']],
    ['pay.html', 'pay', 'nav.pay', ['pay']],
    ['support.html', 'support', 'nav.support', ['support']]];
  function t(k, l) { var d = I[l || lang]; return d && d[k] != null ? d[k] : k; }
  function other() { return lang === 'ar' ? 'en' : 'ar'; }
  function dirOf(l) { return l === 'ar' ? 'rtl' : 'ltr'; }
  function apply(root) {
    root = root || document; var h = document.documentElement;
    h.lang = lang; h.dir = dirOf(lang); h.dataset.theme = theme;
    root.querySelectorAll('[data-t]').forEach(function (e) { e.textContent = t(e.dataset.t); });
    root.querySelectorAll('[data-alt]').forEach(function (e) {
      e.textContent = t(e.dataset.alt, other()); e.lang = other(); e.dir = dirOf(other()); });
    root.querySelectorAll('[data-tl]').forEach(function (e) {
      e.textContent = t(e.dataset.tl, e.lang); e.dir = dirOf(e.lang); });
    root.querySelectorAll('[data-ph]').forEach(function (e) { e.placeholder = t(e.dataset.ph); });
    root.querySelectorAll('[data-aria]').forEach(function (e) {
      e.setAttribute('aria-label', t(e.dataset.aria)); });
    root.querySelectorAll('[data-icon]').forEach(function (e) {
      e.innerHTML = icon(e.dataset.icon, e.dataset.size); });
    document.title = t('app.title') + ' · ' + t('page.' + document.body.dataset.page);
    var th = document.getElementById('themeBtn');
    if (th) { th.innerHTML = icon(theme === 'dark' ? 'sun' : 'moon');
      th.setAttribute('aria-label', t(theme === 'dark' ? 'ui.light' : 'ui.dark')); }
    var lb = document.getElementById('langBtn');
    if (lb) { lb.textContent = lang === 'ar' ? 'English' : 'العربية';
      lb.lang = other(); lb.setAttribute('aria-label', t('ui.lang')); }
  }
  function shell() {
    var page = document.body.dataset.page, rail = document.getElementById('rail'),
      bar = document.getElementById('tabbar');
    var tabs = NAV.map(function (n) {
      return '<a class="tab" href="' + n[0] + '"' + (n[3].indexOf(page) > -1 ?
        ' aria-current="page"' : '') + '>' + icon(n[1]) + '<span data-t="' + n[2] +
        '"></span></a>'; }).join('');
    if (rail) rail.innerHTML = MARK + '<nav aria-label="Main">' + tabs + '</nav>';
    if (bar) { bar.setAttribute('aria-label', 'Main'); bar.innerHTML = tabs; }
    var tb = document.getElementById('topbar');
    if (tb) tb.innerHTML = '<span class="t2 muted" data-t="order.ref"></span>' +
      '<span class="grow"></span><button class="icon-btn" id="themeBtn"></button>' +
      '<button class="btn btn-line" id="langBtn"></button>';
    var tbtn = document.getElementById('themeBtn'), lbtn = document.getElementById('langBtn');
    if (tbtn) tbtn.onclick = function () { theme = theme === 'dark' ? 'light' : 'dark';
      store.set('mf-theme', theme); apply(); };
    if (lbtn) lbtn.onclick = function () { lang = other(); store.set('mf-lang', lang);
      apply(); document.dispatchEvent(new CustomEvent('langchange')); };
    document.querySelectorAll('[data-l]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.l === lang));
      b.onclick = function () { lang = b.dataset.l; store.set('mf-lang', lang);
        document.querySelectorAll('[data-l]').forEach(function (x) {
          x.setAttribute('aria-pressed', String(x.dataset.l === lang)); });
        apply(); document.dispatchEvent(new CustomEvent('langchange')); }; });
  }
  function live(keys) {
    var box = document.querySelector('[data-live]'); if (!box) return;
    var line = box.querySelector('.line'), i = 0;
    function show() { line.textContent = t(keys[i % keys.length]); }
    show(); document.addEventListener('langchange', show);
    if (reduce || keys.length < 2) return;
    setInterval(function () { line.classList.add('out'); setTimeout(function () {
      i++; show(); line.classList.remove('out'); }, 200); }, 6000);
  }
  function toast(k) { var el = document.getElementById('toast'); if (!el) return;
    el.textContent = t(k); el.classList.add('on'); clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove('on'); }, 3200); }
  window.MF = { t: t, icon: icon, STAR: STAR, MARK: MARK, apply: apply, live: live,
    toast: toast, store: store, reduce: reduce, qs: qs, lang: function () { return lang; } };
  document.addEventListener('DOMContentLoaded', function () {
    shell(); apply();
    if (qs.get('grid')) document.body.classList.add('grid-on');
    document.dispatchEvent(new CustomEvent('mfready'));
    if (window.MFSTATES) MFSTATES.init();
  });
})();
