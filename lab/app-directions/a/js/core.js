/* Core: strings, language, theme, shell, states, sheet, toast. */
(function () {
  var MF = window.MF = window.MF || {};
  var H = document.documentElement;
  MF.lang = H.lang; MF.ar = MF.lang === 'ar'; MF.theme = H.dataset.theme;
  MF.S = { en: {}, ar: {} };
  MF.reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
  MF.q = new URLSearchParams(location.search);
  MF.state = MF.q.get('state') || '';
  MF.add = function (en, ar) {
    Object.assign(MF.S.en, en); Object.assign(MF.S.ar, ar);
  };
  MF.t = function (k) {
    var v = MF.S[MF.lang][k];
    if (v === undefined) v = MF.S.en[k];
    return v === undefined ? k : v;
  };
  MF.n = function (x) {
    x = String(x);
    return MF.ar ? x.replace(/\d/g, function (d) {
      return '٠١٢٣٤٥٦٧٨٩'[d];
    }) : x;
  };
  MF.$ = function (s, r) { return (r || document).querySelector(s); };
  MF.$$ = function (s, r) {
    return Array.prototype.slice.call((r || document).querySelectorAll(s));
  };
  MF.apply = function (root) {
    MF.$$('[data-i]', root).forEach(function (e) {
      e.innerHTML = MF.t(e.dataset.i);
    });
    MF.$$('[data-ip]', root).forEach(function (e) {
      e.placeholder = MF.t(e.dataset.ip);
    });
    MF.$$('[data-ia]', root).forEach(function (e) {
      e.setAttribute('aria-label', MF.t(e.dataset.ia));
    });
  };
  MF.url = function (page, extra) {
    return page + '?lang=' + MF.lang + '&theme=' + MF.theme + (extra || '');
  };
  MF.ready = function (fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  };
  MF.seats = {
    cd: ['Creative Director', 'مدير الإبداع', 'star'],
    ad: ['Art Director', 'المدير الفني', 'frame'],
    cw: ['Senior Copywriter', 'كاتب المحتوى الأول', 'pen'],
    fe: ['Front-end Lead', 'قائد التطوير', 'code'],
    qa: ['Quality Lead', 'قائد ضبط الجودة', 'shield'],
    am: ['Account Manager', 'مدير الحساب', 'chat'],
    le: ['Arabic Language Editor', 'محرّر اللغة العربية', 'quote'],
    seo: ['Search Strategist', 'استراتيجي البحث', 'search']
  };
  MF.seat = function (id) { return MF.seats[id][2]; };
  MF.seatName = function (id) { return MF.seats[id][MF.ar ? 1 : 0]; };
  var NAV = [['home', 'home', 'nav_home'], ['orders', 'progress', 'nav_orders'],
    ['msg', 'messages', 'nav_chat'], ['help', 'support', 'nav_help']];
  var STEPS = [['card', 'payment', 'st_pay'], ['star', 'concepts', 'st_con'],
    ['list', 'progress', 'st_prog'], ['pen', 'approvals', 'st_cont'],
    ['eye', 'job', 'st_site'], ['download', 'delivery', 'st_del']];
  var ORDER_PAGES = ['payment', 'concepts', 'progress', 'approvals', 'job',
    'delivery'];
  MF.setTheme = function (t) {
    H.dataset.theme = t; MF.theme = t;
    try { localStorage.setItem('mf-theme', t); } catch (e) {}
    var b = MF.$('#theme');
    if (b) b.innerHTML = MF.icon(t === 'dark' ? 'sun' : 'moon');
  };
  /* centre a child in its own scroller, never the page */
  MF.center = function (el, box) {
    if (!el || !box) return;
    var r = el.getBoundingClientRect(), b = box.getBoundingClientRect();
    box.scrollLeft += (r.left + r.width / 2) - (b.left + b.width / 2);
  };
  MF.langBtn = function () {
    var here = location.pathname.split('/').pop();
    var q = location.search.replace(/[?&](lang|theme)=\w+/g, '')
      .replace(/^&/, '').replace(/^\?/, '');
    var other = MF.ar ? 'en' : 'ar';
    return '<a class="lang-b" lang="' + other + '" href="' + here +
      '?lang=' + other + '&theme=' + MF.theme + (q ? '&' + q : '') + '">' +
      (MF.ar ? 'English' : 'العربية') + '</a>';
  };
  MF.themeBtn = function () {
    return '<button class="icon-btn" id="theme" data-ia="a_theme">' +
      MF.icon(MF.theme === 'dark' ? 'sun' : 'moon') + '</button>';
  };
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('#theme'))
      MF.setTheme(MF.theme === 'dark' ? 'light' : 'dark');
  });
  MF.shell = function (page) {
    var main = MF.$('main'), body = document.body;
    var navKey = ORDER_PAGES.indexOf(page) > -1 ? 'progress' : page;
    main.classList.add('page'); main.id = 'main';
    var links = NAV.map(function (n) {
      var cur = n[1] === navKey ? ' aria-current="page"' : '';
      return '<a href="' + MF.url(n[1] + '.html') + '"' + cur + '>' +
        MF.icon(n[0], 'i24') + '<span data-i="' + n[2] + '"></span></a>';
    }).join('');
    var langB = MF.langBtn(), themeB = MF.themeBtn();
    var brand = '<div class="brand"><span class="mark">M</span><span>' +
      'MubinFlow<small data-i="brand_sub"></small></span></div>';
    var rail = '<aside class="rail">' + brand + '<nav aria-label="Main">' +
      links.replace(/i24/g, '') + '</nav><div class="foot"><div class="me">' +
      '<span class="avatar" data-i="me_init"></span><span><b ' +
      'data-i="me_name"></b><small data-i="me_biz"></small></span></div>' +
      '</div></aside>';
    var top = '<header class="top">' + brand + '<span class="grow">' +
      '<span class="floor"><i class="dot"></i><span data-i="floor_on">' +
      '</span></span></span>' + langB + themeB + '</header>';
    var shell = document.createElement('div');
    shell.className = 'shell';
    body.insertBefore(shell, main);
    shell.insertAdjacentHTML('beforeend', rail + top);
    shell.appendChild(main);
    shell.insertAdjacentHTML('beforeend', '<nav class="tabbar" ' +
      'aria-label="Main">' + links + '</nav>');
    if (ORDER_PAGES.indexOf(page) > -1) {
      var at = ORDER_PAGES.indexOf(page);
      main.insertAdjacentHTML('afterbegin', '<nav class="steps" ' +
        'aria-label="Order">' + STEPS.map(function (s, i) {
        return '<a href="' + MF.url(s[1] + '.html') + '"' +
          (i === at ? ' aria-current="page"' : '') +
          (i < at ? ' class="done"' : '') + '>' +
          MF.icon(i < at ? 'check' : s[0], 'i16') + '<span data-i="' +
          s[2] + '"></span></a>';
      }).join('') + '</nav>');
      MF.center(MF.$('.steps [aria-current]'), MF.$('.steps'));
    }
    if (!MF.noBanner && (MF.state === 'offline' || !navigator.onLine))
      MF.offline(true);
    addEventListener('offline', function () { MF.offline(true); });
    addEventListener('online', function () { MF.offline(false); });
  };
  MF.offline = function (on) {
    var b = MF.$('#offline');
    if (!on) { if (b) b.remove(); return; }
    if (b) return;
    MF.$('main').insertAdjacentHTML('afterbegin', '<div class="banner" ' +
      'id="offline" role="status">' + MF.icon('offline') + '<span ' +
      'class="grow"><b>' + MF.t('s_off_t') + '</b><br><span class="mute">' +
      MF.t('s_off_p') + '</span></span></div>');
    MF.$('#offline').style.marginBottom = '24px';
  };
  /* states: skeleton, empty, error blocks */
  MF.sk = function (shapes) {
    return shapes.map(function (s) {
      return '<i class="sk ' + (s.c || '') + '" style="--h:' + (s.h || 16) +
        'px;--w:' + (s.w || '100%') + '"></i>';
    }).join('');
  };
  MF.block = function (kind, ico, title, text, act) {
    return '<div class="state" role="' + (kind === 'error' ? 'alert' :
      'status') + '"><span class="tile lg ' + (kind === 'error' ? '' : 'ac') +
      '">' + MF.icon(ico, 'i24') + '</span><div><div class="t4">' + title +
      '</div><p class="mute t2">' + text + '</p></div>' + (act || '') +
      '</div>';
  };
  MF.retry = function () {
    return '<button class="btn btn-s" data-retry>' + MF.icon('refresh') +
      MF.t('s_retry') + '</button>';
  };
  MF.toast = function (txt, ico) {
    var o = MF.$('.toast'); if (o) o.remove();
    document.body.insertAdjacentHTML('beforeend', '<div class="toast" ' +
      'role="status">' + MF.icon(ico || 'check') + '<span>' + txt +
      '</span></div>');
    setTimeout(function () {
      var t = MF.$('.toast'); if (t) t.remove();
    }, 3200);
  };
  MF.sheet = function (o) {
    var sc = document.createElement('div'); sc.className = 'scrim';
    var sh = document.createElement('div'); sh.className = 'sheet';
    sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true');
    sh.setAttribute('aria-label', o.title);
    sh.innerHTML = '<div class="stack"><div class="t4">' + o.title +
      '</div><p class="mute">' + o.text + '</p><div class="acts">' +
      o.actions.map(function (a, i) {
        return '<button class="btn ' + a.cls + '" data-a="' + i + '">' +
          a.label + '</button>';
      }).join('') + '</div></div>';
    document.body.append(sc, sh);
    var prev = document.activeElement;
    function close() {
      sc.classList.remove('on'); sh.classList.remove('on');
      setTimeout(function () { sc.remove(); sh.remove(); }, 260);
      if (prev && prev.focus) prev.focus();
    }
    sc.addEventListener('click', close);
    sh.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
      if (e.key !== 'Tab') return;
      var bs = MF.$$('button', sh), f = bs[0], l = bs[bs.length - 1];
      if (e.shiftKey && document.activeElement === f) {
        e.preventDefault(); l.focus();
      } else if (!e.shiftKey && document.activeElement === l) {
        e.preventDefault(); f.focus();
      }
    });
    MF.$$('button', sh).forEach(function (b) {
      b.addEventListener('click', function () {
        var a = o.actions[+b.dataset.a]; close(); if (a.fn) a.fn();
      });
    });
    requestAnimationFrame(function () {
      sc.classList.add('on'); sh.classList.add('on');
      MF.$('button', sh).focus();
    });
    return close;
  };
  MF.add({
    brand_sub: 'Marketing', nav_home: 'Home', nav_orders: 'Orders',
    nav_chat: 'Chat', nav_help: 'Help', a_theme: 'Switch light or dark',
    me_init: 'N', me_name: 'Noura H.', me_biz: 'Atelier Nakhla',
    floor_on: 'Your studio is on this order',
    st_pay: 'Payment', st_con: 'Concepts', st_prog: 'Progress',
    st_cont: 'Content', st_site: 'Website', st_del: 'Delivery',
    s_retry: 'Try again', s_off_t: 'You are offline',
    s_off_p: 'Your changes are saved here and will send when you are back.',
    s_err_t: 'We could not load this',
    s_err_p: 'Nothing is lost. Check your connection and try again.',
    s_load: 'Loading'
  }, {
    brand_sub: 'التسويق', nav_home: 'الرئيسية', nav_orders: 'الطلبات',
    nav_chat: 'المحادثة', nav_help: 'المساعدة',
    a_theme: 'التبديل بين الفاتح والداكن',
    me_init: 'ن', me_name: 'نورة ح.', me_biz: 'أتيليه نخلة',
    floor_on: 'فريقك يعمل على طلبك الآن',
    st_pay: 'الدفع', st_con: 'المفاهيم', st_prog: 'التقدم',
    st_cont: 'المحتوى', st_site: 'الموقع', st_del: 'التسليم',
    s_retry: 'أعد المحاولة', s_off_t: 'أنت غير متصل بالإنترنت',
    s_off_p: 'تُحفظ تغييراتك هنا وتُرسل عند عودة الاتصال.',
    s_err_t: 'تعذّر تحميل هذه الصفحة',
    s_err_p: 'لم يضِع شيء. تحقق من اتصالك ثم أعد المحاولة.',
    s_load: 'جارٍ التحميل'
  });
})();
