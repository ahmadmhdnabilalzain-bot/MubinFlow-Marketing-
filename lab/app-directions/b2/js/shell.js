// Shell: language, header, tabs, router, enter motion. Shared helpers.
(function () {
  var q = new URLSearchParams(location.search), dict = {}, routes = {};
  var lang = q.get('lang') === 'ar' ? 'ar' : 'en', cur = '', view, bar;
  MF.q = function (k) { return q.get(k); };
  MF.state = q.get('state');
  MF.T = function (k, en, ar) { dict[k] = { en: en, ar: ar }; };
  MF.t = function (k) { return dict[k] ? dict[k][lang] : k; };
  MF.lang = function () { return lang; };
  MF.route = function (n, fn) { routes[n] = fn; };
  var P = {
    home: 'M4 11l8-7 8 7v9H5zM10 20v-6h4v6',
    chat: 'M5 5h14v11H10l-5 4zM9 10h6',
    grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    pulse: 'M3 12h4l3-7 4 14 3-7h4',
    help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 '
      + '3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01',
    arrow: 'M5 12h14m-5-5l5 5-5 5', chev: 'M9 6l6 6-6 6',
    check: 'M5 12.5l4.5 4.5L19 7.5', clip: 'M20 11l-8 8a5 5 0 0 1-7-7l8-8'
      + 'a3.5 3.5 0 0 1 5 5l-8 8a2 2 0 0 1-3-3l7-7',
    send: 'M4 12l16-8-6 16-3-7z', down: 'M12 4v11m0 0l-4-4m4 4l4-4M5 20h14',
    lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',
    off: 'M3 3l18 18M8.5 8.5A9 9 0 0 0 3 11m5 3a5 5 0 0 1 4-2m5.5.5A9 9 0 '
      + '0 0 12 10M12 19h.01', warn: 'M12 4l9 16H3zM12 10v4m0 3h.01',
    plus: 'M12 5v14M5 12h14', file: 'M7 3h7l5 5v13H7zM14 3v5h5',
    swap: 'M7 7h12l-4-4m4 14H7l4 4',
  };
  MF.ic = function (n, c) {
    return '<svg class="ic ' + (c || '') + (n === 'arrow' || n === 'chev'
      ? ' dir' : '') + '" viewBox="0 0 24 24"><path d="' + P[n] + '"/></svg>';
  };
  // layoutId continuity: a shared element glides to its new place.
  MF.follow = function (el, host, target, ox, box) {
    var h = host.getBoundingClientRect(), t = target.getBoundingClientRect();
    var rtl = document.documentElement.dir === 'rtl';
    var x = rtl ? t.right - h.right + (ox || 0) : t.left - h.left - (ox || 0);
    var w = t.width;
    if (ox === 'dot') { x = (rtl ? t.right - t.width / 2 + 2 - h.right
      : t.left - h.left + t.width / 2 - 2); w = 4; }
    var y = t.top - h.top - (ox || 0), hh = t.height;
    if (box && !el._sy) {
      el._sy = MF.spring(y, function (v) { el._y = v; mv(); });
      el._sh = MF.spring(hh, function (v) { el.style.blockSize = v + 'px'; });
      el._sy.set(y); el._sh.set(hh);
    } else if (box) { el._sy.go(y); el._sh.go(hh); }
    function mv() {
      el.style.transform = 'translate(' + (el._x || 0) + 'px,' + (el._y || 0)
        + 'px)';
    }
    if (!el._sx) {
      el._sx = MF.spring(x, function (v) { el._x = v; mv(); });
      el._sw = MF.spring(w, function (v) { el.style.inlineSize = v + 'px'; });
      el._sx.set(x); el._sw.set(w);
    } else { el._sx.go(x); el._sw.go(w); }
  };
  function glint(root) {
    var rtl = document.documentElement.dir === 'rtl';
    root.querySelectorAll('.glass').forEach(function (g, i) {
      var s = MF.spring(0, function (v) {
        var p = rtl ? 130 - v * 160 : -30 + v * 160;
        g.style.setProperty('--gx', p + '%');
        g.style.setProperty('--go', v > .02 && v < .98 ? 1 : 0);
      }, { k: 90, c: 22 });
      setTimeout(function () { s.set(0); s.go(1); }, 60 + i * 70);
    });
  }
  MF.enter = function (el) {
    var s = MF.spring(0, function (v) {
      el.style.opacity = Math.min(1, v * 1.4);
      el.style.transform = 'translateY(' + (1 - v) * 24 + 'px) scale('
        + (.97 + .03 * v) + ')';
    });
    s.go(1);
    glint(el);
  };
  var TABS = [['home', 'home', 'nav.home'], ['chat', 'chat', 'nav.chat'],
    ['concepts', 'grid', 'nav.concepts'], ['progress', 'pulse', 'nav.job'],
    ['support', 'help', 'nav.support']];
  var GROUP = { payment: 'progress', approval: 'progress',
    delivery: 'progress', signin: '' };
  function build() {
    bar = document.getElementById('chrome');
    bar.innerHTML = '<header class="bar"><img class="mark" alt="MubinFlow" '
      + 'src="mubinflow-wordmark-paper.svg"><span class="sp"></span>'
      + '<div class="sw glass" role="group"><span class="thumb"></span>'
      + '<button data-l="en">English</button><button data-l="ar">'
      + 'العربية</button></div><span class="avatar" '
      + 'aria-hidden="true"></span></header><nav class="tabs glass">'
      + TABS.map(function (x) {
        return '<a href="#/' + x[0] + '" data-r="' + x[0] + '">'
          + MF.ic(x[1]) + '<span data-k="' + x[2] + '"></span></a>';
      }).join('') + '<i class="tdot"></i></nav>'
      + '<div id="net" class="toast glass" hidden role="status"></div>';
    bar.querySelectorAll('.sw button').forEach(function (b) {
      b.onclick = function () { setLang(b.dataset.l); };
    });
  }
  function chrome() {
    var sw = document.querySelector('.sw');
    sw.querySelectorAll('button').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.l === lang);
    });
    document.querySelector('.avatar').textContent = lang === 'ar' ? 'م' : 'M';
    document.querySelectorAll('[data-k]').forEach(function (n) {
      n.textContent = MF.t(n.dataset.k);
    });
    MF.follow(sw.querySelector('.thumb'), sw, sw.querySelector(
      '[aria-pressed=true]'), 4);
    var r = GROUP[cur] != null ? GROUP[cur] : cur;
    var tabs = bar.querySelector('.tabs'), on = tabs.querySelector(
      '[data-r="' + r + '"]');
    tabs.querySelectorAll('a').forEach(function (a) {
      a.toggleAttribute('aria-current', a === on);
      if (a === on) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    tabs.style.visibility = cur === 'signin' ? 'hidden' : '';
    var d = tabs.querySelector('.tdot');
    if (on) MF.follow(d, tabs, on.querySelector('.ic'), 'dot');
    if (on) d._sx && (d.style.opacity = 1);
    else d.style.opacity = 0;
  }
  function setLang(l) {
    lang = l;
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    MFScene.resize();
    show(cur || 'home', true);
  }
  function show(name, same) {
    var fn = routes[name] || routes.home;
    cur = routes[name] ? name : 'home';
    var hb = document.querySelector('.bar');
    if (hb && hb.parentNode !== bar) bar.prepend(hb);
    view.innerHTML = '';
    view.scrollTop = 0;
    var root = document.createElement('div');
    root.className = 'wrap';
    view.appendChild(root);
    fn(root);
    var calm = (cur === 'home' || cur === 'concepts' || cur === 'signin') ? 1
      : (innerWidth < 700 ? .35 : .7);
    if (window.MFScene) MFScene.set({ calm: calm });
    document.title = MF.t(cur === 'signin' ? 'si.send' : 'nav.' + (cur === 'progress' ? 'job' : cur)) + ' · MubinFlow - Marketing';
    chrome();
    requestAnimationFrame(function () {
      if (cur === 'home' || true) chrome();
    });
    MF.enter(root);
    if (!same) MFScene.push();
    MF.onShow && MF.onShow(cur);
  }
  MF.go = function (n) { location.hash = '#/' + n; };
  MF.net = function (msg, kind) {
    var n = document.getElementById('net');
    n.hidden = !msg;
    n.innerHTML = msg ? '<i class="dot4' + (kind ? ' ' + kind : '') + '"></i>'
      + msg : '';
  };
  MF.init = function () {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    view = document.getElementById('view');
    build();
    MFScene.init(document.getElementById('gl'));
    MFScene.resize();
    addEventListener('hashchange', function () {
      show(location.hash.replace('#/', '') || 'signin');
    });
    addEventListener('offline', function () {
      MF.net(MF.t('g.offline'), 'bad');
    });
    addEventListener('online', function () { MF.net(''); });
    if (MF.state === 'offline') MF.net(MF.t('g.offline'), 'bad');
    show(location.hash.replace('#/', '') || 'signin');
  };
})();
