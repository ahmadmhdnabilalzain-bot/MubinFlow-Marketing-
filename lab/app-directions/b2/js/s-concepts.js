(function () {
  var T = MF.T;
  T('c.t1', 'Five', 'خمسة'); T('c.t2', 'directions.', 'اتجاهات.');
  T('c.lede', 'Each one is a complete website. Swipe through, then choose.',
    'كل تصور موقع متكامل. مرّروا بينها ثم اختاروا.');
  ['Dune:كثيب', 'Grove:بستان', 'Amber:عنبر', 'Souq:سوق', 'Pearl:لؤلؤة']
    .forEach(function (s, i) {
      T('c.n' + (i + 1), s.split(':')[0], s.split(':')[1]);
    });
  T('c.w1', 'Quiet and sun-warmed. Space lets the dates speak.',
    'هادئ ودافئ كلون الرمال، والمساحة تترك التمور تتحدث.');
  T('c.w2', 'Deep green and gold. A harvest told as a story.',
    'أخضر عميق وذهب، وحصاد يُروى كحكاية.');
  T('c.w3', 'Dark, glowing and made for gifting.',
    'داكن متوهج، صُمّم للإهداء.');
  T('c.w4', 'Bold colour, confident grids. The market, modernised.',
    'ألوان جريئة وشبكات واثقة، والسوق بروح معاصرة.');
  T('c.w5', 'Pale and precise. Luxury through restraint.',
    'هادئ ودقيق، وفخامة تنبع من الاتزان.');
  T('c.pick', 'Creative director’s choice', 'اختيار مديرة الإبداع');
  T('c.choose', 'Choose', 'اختيار');
  T('c.of', 'of', 'من');
  T('c.won', 'is yours.', 'لكم.');
  T('c.win', 'You can still change your choice for',
    'يمكنكم تغيير اختياركم خلال');
  T('c.locked', 'Your choice is locked. Your team starts building.',
    'تم تثبيت اختياركم. يبدأ فريقكم البناء.');
  T('c.change', 'Change my choice', 'تغيير اختياري');
  T('c.pay', 'Continue to payment', 'المتابعة إلى الدفع');
  T('p.h1', 'Dates, slowly.', 'تمور، على مهل.');
  T('p.h2', 'From our grove to your table.', 'من بستاننا إلى مائدتكم.');
  T('p.h3', 'Give something golden.', 'أهدوا شيئاً من ذهب.');
  T('p.h4', 'The market, picked for you.', 'السوق، بانتقاء من أجلكم.');
  T('p.h5', 'Sweetness, refined.', 'حلاوة مصقولة.');
  T('p.brand', 'Al Waha', 'الواحة');
  T('p.n1', 'Shop', 'المتجر'); T('p.n2', 'Gifting', 'الإهداء');
  T('p.n3', 'Story', 'قصتنا');
  T('p.cta', 'Shop the harvest', 'تسوّقوا الحصاد');
  var slabs = [], a, act = 1, pickd = 0, u, deck, remain = 300, timer;
  function pad(x) { return (x < 10 ? '0' : '') + x; }
  function sign() { return document.documentElement.dir === 'rtl' ? -1 : 1; }
  function lay() {
    var w = slabs[0].offsetWidth, s = sign(), cur = a.x;
    slabs.forEach(function (el, i) {
      var d = i - cur, ad = Math.abs(d), chosen = i + 1 === pickd;
      var x = s * d * w * .56, z = -ad * 240, ry = -s * d * 22;
      var o = ad <= 1 ? 1 - ad * .45 : Math.max(0, .55 - (ad - 1) * .4);
      if (pickd) {
        if (chosen) { z += u.x * 130; }
        else {
          z -= u.x * 300; x += s * (d > 0 ? 1 : -1) * u.x * w * .3;
          o *= 1 - u.x * .88;
        }
      }
      el.style.transform = 'translate3d(' + x + 'px,0,' + z + 'px) rotateY('
        + ry + 'deg)';
      el.style.opacity = o;
      el.style.zIndex = 10 - Math.round(ad);
      el.style.pointerEvents = ad < .5 ? 'auto' : 'none';
    });
    aim();
  }
  function aim() {
    var el = slabs[Math.round(a.x)], r = el.getBoundingClientRect();
    MFScene.set({ focus: [(r.left + r.width / 2) / innerWidth,
      (r.top + r.height / 2) / innerHeight] });
  }
  function info() {
    var n = Math.round(a.x) + 1;
    document.getElementById('num').textContent = pad(n);
    document.getElementById('nm').textContent = MF.t('c.n' + n);
    document.getElementById('wy').textContent = MF.t('c.w' + n);
    document.getElementById('rec').hidden = n !== 3;
    document.getElementById('go').textContent = MF.t('c.choose') + ' '
      + MF.t('c.n' + n);
    document.querySelectorAll('.dots i').forEach(function (d, i) {
      d.classList.toggle('on', i + 1 === n);
    });
    MFScene.set({ concept: n });
  }
  function go(n) {
    if (pickd) return;
    act = Math.max(1, Math.min(5, n)); a.go(act - 1); info();
  }
  function tickWin(dt) {
    if (!pickd || remain <= 0) return;
    remain = Math.max(0, remain - dt);
    var s = Math.ceil(remain), el = document.getElementById('cd');
    if (el) el.textContent = pad(Math.floor(s / 60)) + ':' + pad(s % 60);
    MFScene.set({ clock: remain / 300 });
    if (remain <= 0) lock();
  }
  function lock() {
    var m = document.getElementById('win');
    if (m) m.innerHTML = '<i class="dot4"></i>' + MF.t('c.locked');
    var c = document.getElementById('chg'); if (c) c.hidden = true;
  }
  function pick() {
    pickd = act; remain = 300; u.go(1);
    document.getElementById('bar').classList.add('won');
    document.getElementById('wonT').textContent = MF.t('c.n' + act) + ' '
      + MF.t('c.won');
    MFScene.set({ clock: 1, show: [1, 1, 1, 1] });
  }
  function unpick() {
    u.go(0); pickd = 0;
    document.getElementById('bar').classList.remove('won');
    MFScene.set({ clock: 0, show: [1, 1, 0, 0] });
  }
  MF.route('concepts', function (root) {
    MFScene.set({ stage: 2, concept: 1, rounds: 0, clock: 0,
      show: [1, 1, 0, 0], glow: 1 });
    pickd = 0; slabs = [];
    root.className = 'wrap cx';
    root.innerHTML = '<header class="ch"><h1 class="display"><span class="t2">'
      + MF.t('c.t1') + '</span> <span class="t1">' + MF.t('c.t2')
      + '</span></h1><p class="lead t2">' + MF.t('c.lede') + '</p></header>'
      + '<div class="deck" tabindex="0"></div><footer class="bar2 glass" '
      + 'id="bar"><div class="pk"><div class="pk-n"><span class="display num"'
      + ' id="num"></span><div><b class="lead t1" id="nm"></b><p '
      + 'class="eyebrow" id="wy"></p><p class="eyebrow rec" id="rec"><i '
      + 'class="dot4"></i>' + MF.t('c.pick') + '</p></div></div><div class="pk-a"><div '
      + 'class="dots">' + '<i></i><i></i><i></i><i></i><i></i></div>'
      + '<button class="pill press on" id="go"></button></div></div>'
      + '<div class="wn"><div><h2 class="lead t1" id="wonT"></h2><p '
      + 'class="eyebrow" id="win"><i class="dot4"></i>' + MF.t('c.win')
      + ' <b class="num t1" id="cd">05:00</b></p></div><div class="row">'
      + '<button class="lnk" id="chg">' + MF.t('c.change') + '</button>'
      + '<a class="pill press on" href="#/payment">' + MF.t('c.pay')
      + MF.ic('arrow') + '</a></div></div></footer>';
    deck = root.querySelector('.deck');
    if (MF.state === 'loading') {
      deck.innerHTML = '<div class="slab sk glass"></div>';
      return;
    }
    [1, 2, 3, 4, 5].forEach(function (i) {
      deck.insertAdjacentHTML('beforeend', '<article class="slab" data-i="' + i
        + '"><div class="glass sl"><div class="shot c' + i + '"><img src='
        + '"art/concept-' + i + '.jpg" alt=""><div class="site"><nav><b>'
        + MF.t('p.brand') + '</b><span>' + MF.t('p.n1') + '</span><span>'
        + MF.t('p.n2') + '</span><span>' + MF.t('p.n3') + '</span></nav>'
        + '<h3>' + MF.t('p.h' + i) + '</h3><u>' + MF.t('p.cta') + '</u>'
        + '</div></div></div></article>');
    });
    slabs = Array.prototype.slice.call(deck.children);
    u = MF.spring(0, lay);
    a = MF.spring(0, lay);
    var start = parseInt(MF.q('c'), 10) || 1;
    act = start; a.set(start - 1);
    info(); lay();
    slabs.forEach(function (s, i) {
      s.onclick = function () { if (i + 1 !== act) go(i + 1); };
    });
    var x0 = null;
    deck.onpointerdown = function (e) { x0 = e.clientX; };
    deck.onpointerup = function (e) {
      if (x0 == null) return;
      var dx = (e.clientX - x0) * sign();
      if (Math.abs(dx) > 40) go(act + (dx < 0 ? 1 : -1));
      x0 = null;
    };
    deck.onkeydown = function (e) {
      if (e.key === 'ArrowRight') go(act + sign());
      if (e.key === 'ArrowLeft') go(act - sign());
    };
    root.querySelectorAll('.dots i').forEach(function (d, i) {
      d.onclick = function () { go(i + 1); };
    });
    root.querySelector('#go').onclick = pick;
    root.querySelector('#chg').onclick = unpick;
    MF.onTick(tickWin);
    addEventListener('resize', lay);
    if (MF.q('pick')) { pick(); }
    setTimeout(aim, 400);
  });
})();
