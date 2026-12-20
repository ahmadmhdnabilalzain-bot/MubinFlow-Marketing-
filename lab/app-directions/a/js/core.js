/* Core: strings, language, shell, ambient motion. */
(function () {
  var MF = window.MF = window.MF || {};
  MF.lang = document.documentElement.lang;
  MF.ar = MF.lang === 'ar';
  MF.S = { en: {}, ar: {} };
  MF.reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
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
  MF.seat = function (id) {
    var s = { cd: 'cd', ad: 'frame', cw: 'pen', fe: 'code', qa: 'shield',
      am: 'chat', le: 'quote', seo: 'search' };
    return s[id];
  };
  MF.url = function (page, extra) {
    return page + '?lang=' + MF.lang + (extra || '');
  };
  MF.shell = function (active) {
    var main = MF.$('main'), body = document.body, nav = [
      ['home', 'home', 'nav_home'], ['orders', 'job', 'nav_orders'],
      ['msg', 'messages', 'nav_msgs'], ['user', 'account', 'nav_account']];
    main.classList.add('page'); main.id = 'main';
    var links = nav.map(function (n) {
      var cur = n[1] === active ? ' aria-current="page"' : '';
      var href = n[1] === 'account' ? '#' : MF.url(n[1] + '.html');
      return '<a href="' + href + '"' + cur + '>' + MF.icon(n[0]) +
        '<span data-i="' + n[2] + '"></span></a>';
    }).join('');
    var other = MF.ar ? 'en' : 'ar', here = location.pathname.split('/').pop();
    var lang = '<div class="pill-lang" role="group">' +
      ['en', 'ar'].map(function (l) {
        var q = location.search.replace(/[?&]lang=\w+/, '').replace(/^&/, '');
        return '<a href="' + here + '?lang=' + l + (q ? '&' + q : '') +
          '" lang="' + l + '"' + (l === MF.lang ? ' aria-current="true"' : '') +
          '>' + (l === 'en' ? 'English' : 'العربية') + '</a>';
      }).join('') + '</div>';
    var brand = '<div class="brand"><span class="mark">M</span><span>' +
      'MubinFlow<small data-i="brand_sub"></small></span></div>';
    var rail = '<aside class="rail">' + brand + '<nav>' + links +
      '</nav><div class="foot">' + lang + '<div class="me">' +
      '<span class="avatar" data-i="me_init"></span><span><b data-i="me_name">' +
      '</b><small data-i="me_biz"></small></span></div></div></aside>';
    var top = '<header class="top">' + brand + '<span class="grow"></span>' +
      '<span class="floor"><i class="live"></i><span data-i="floor_on"></span>' +
      '</span>' + lang + '</header>';
    var tabs = '<nav class="tabbar" aria-label="Main">' + links + '</nav>';
    var shell = document.createElement('div');
    shell.className = 'shell';
    body.insertBefore(shell, main);
    shell.insertAdjacentHTML('beforeend', rail + top);
    shell.appendChild(main);
    shell.insertAdjacentHTML('beforeend', tabs);
    body.insertAdjacentHTML('afterbegin', '<div class="bg"></div>' +
      '<div class="spot"></div>');
    var spot = MF.$('.spot');
    if (!MF.reduced && matchMedia('(pointer:fine)').matches)
      addEventListener('pointermove', function (e) {
        spot.style.setProperty('--mx', e.clientX + 'px');
        spot.style.setProperty('--my', e.clientY + 'px');
      });
  };
  MF.add({
    brand_sub: 'Marketing', nav_home: 'Home', nav_orders: 'Orders',
    nav_msgs: 'Messages', nav_account: 'Account',
    me_init: 'N', me_name: 'Noura H.', me_biz: 'Atelier Nakhla',
    floor_on: 'Your studio is on this order'
  }, {
    brand_sub: 'التسويق', nav_home: 'الرئيسية', nav_orders: 'الطلبات',
    nav_msgs: 'الرسائل', nav_account: 'الحساب',
    me_init: 'ن', me_name: 'نورة ح.', me_biz: 'أتيليه نخلة',
    floor_on: 'فريقك يعمل على طلبك الآن'
  });
  MF.seats = {
    cd: ['Creative Director', 'مدير الإبداع'],
    ad: ['Art Director', 'المدير الفني'],
    cw: ['Senior Copywriter', 'كاتب المحتوى الأول'],
    fe: ['Front-end Lead', 'قائد التطوير'],
    qa: ['Quality Lead', 'قائد ضبط الجودة'],
    am: ['Account Manager', 'مدير الحساب'],
    le: ['Arabic Language Editor', 'محرّر اللغة العربية'],
    seo: ['Search Strategist', 'استراتيجي البحث']
  };
  MF.seatName = function (id) { return MF.seats[id][MF.ar ? 1 : 0]; };
  MF.ready = function (fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  };
})();
