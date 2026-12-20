(function () {
  var T = MF.T;
  T('nav.home', 'Home', 'الرئيسية'); T('nav.chat', 'Studio', 'الاستوديو');
  T('nav.concepts', 'Concepts', 'التصورات');
  T('nav.job', 'Progress', 'سير العمل'); T('nav.support', 'Support', 'الدعم');
  T('g.offline', 'You are offline. Changes wait until you reconnect.',
    'أنتم غير متصلين. تنتظر التغييرات عودة الاتصال.');
  T('g.retry', 'Try again', 'أعيدوا المحاولة');
  T('g.err', 'We could not load this. Check your connection and try again.',
    'تعذّر تحميل هذا. تحققوا من الاتصال ثم أعيدوا المحاولة.');
  T('st.1', 'Brief', 'الموجز'); T('st.2', 'Concepts', 'التصورات');
  T('st.3', 'Build', 'البناء'); T('st.4', 'Review', 'المراجعة');
  T('st.5', 'Live', 'الإطلاق');
  T('si.h1a', 'Your brand,', 'علامتكم،');
  T('si.h1b', 'shown properly.', 'كما تستحق أن تُعرض.');
  T('si.lede', 'Sign in with your email. We send a six-digit code, so there'
    + ' is no password to keep.', 'سجّلوا الدخول ببريدكم الإلكتروني. نرسل'
    + ' رمزاً من ستة أرقام، فلا حاجة إلى كلمة مرور.');
  T('si.label', 'Email address', 'البريد الإلكتروني');
  T('si.send', 'Send code', 'إرسال الرمز');
  T('si.h2', 'Check your inbox.', 'تفقّدوا بريدكم.');
  T('si.sent', 'We sent a six-digit code to maryam@alwaha.example.',
    'أرسلنا رمزاً من ستة أرقام إلى maryam@alwaha.example.');
  T('si.open', 'Open my studio', 'افتحوا استوديوكم');
  T('si.other', 'Use another email', 'استخدام بريد آخر');
  T('home.hi', 'Welcome, Maryam', 'أهلاً بكم، سيدة مريم');
  T('home.d1', 'Your', ''); T('home.d2', 'work', 'أعمالكم');
  T('home.go', 'See progress', 'تابعوا سير العمل');
  T('home.where', 'Where your order is', 'أين وصل طلبكم');
  T('home.dates', 'Website · 20 Dec 2026 to 2 Feb 2027',
    'موقع إلكتروني · من 20 ديسمبر 2026 إلى 2 فبراير 2027');
  T('home.live', 'Your creative director is reviewing concept 3.',
    'مديرة الإبداع لديكم تراجع التصور 3 الآن.');
  T('home.jump', 'Jump to', 'انتقلوا إلى');
  T('j.wait', 'What waits for me', 'ما ينتظرني');
  T('j.msg', 'Studio messages', 'رسائل الاستوديو');
  T('j.set', 'Set-up steps done', 'خطوات الإعداد المنجزة');
  T('j.plan', 'My approvals', 'اعتماداتي');
  T('j.ord', 'My delivery', 'تسليمي');
  T('j.sup', 'Help and support', 'المساعدة والدعم');
  T('home.empty', 'No order yet. Start with a conversation in the studio.',
    'لا طلب بعد. ابدأوا بمحادثة في الاستوديو.');
  T('home.start', 'Open the studio', 'افتحوا الاستوديو');
  var STAGE = 2;
  function track(el) {
    var li = [1, 2, 3, 4, 5].map(function (i) {
      return '<li class="' + (i < STAGE ? 'done' : i === STAGE ? 'now' : '')
        + '"><i></i><span>' + MF.t('st.' + i) + '</span></li>';
    }).join('');
    el.innerHTML = '<div class="line"><b></b></div><ol>' + li + '</ol>';
    var f = el.querySelector('b');
    MF.spring(0, function (v) { f.style.inlineSize = v * 100 + '%'; })
      .go((STAGE - .5) / 5);
  }
  MF.route('signin', function (root) {
    MFScene.set({ stage: 0, concept: 0, rounds: 0, clock: 0,
      show: [1, 0, 0, 0], focus: innerWidth < 700 ? [.5, .78] : [.3, .5],
      glow: 1 });
    root.innerHTML = '<section class="si glass pad"><h1 class="display">'
      + '<span class="t2">' + MF.t('si.h1a') + '</span><br>'
      + '<span class="t1">' + MF.t('si.h1b') + '</span></h1>'
      + '<p class="lead t2">' + MF.t('si.lede') + '</p>'
      + '<form id="f1" class="step on"><label class="eyebrow" for="em">'
      + MF.t('si.label') + '</label><input id="em" type="email" dir="ltr" '
      + 'value="maryam@alwaha.example"><button class="pill press" '
      + 'type="submit">' + MF.t('si.send') + MF.ic('arrow') + '</button>'
      + '</form><form id="f2" class="step"><h2 class="title">'
      + MF.t('si.h2') + '</h2><p class="eyebrow">' + MF.t('si.sent') + '</p>'
      + '<div class="code" dir="ltr"></div><div class="row">'
      + '<button class="pill press on" type="submit">' + MF.t('si.open')
      + MF.ic('arrow') + '</button><button type="button" class="lnk" '
      + 'id="back">' + MF.t('si.other') + '</button></div></form></section>';
    var code = root.querySelector('.code'), ins;
    for (var i = 0; i < 6; i++) code.innerHTML += '<input maxlength="1" '
      + 'inputmode="numeric" aria-label="' + (i + 1) + '">';
    ins = code.querySelectorAll('input');
    ins.forEach(function (n, i) {
      n.oninput = function () {
        if (n.value && ins[i + 1]) ins[i + 1].focus();
      };
    });
    var a = root.querySelector('#f1'), b = root.querySelector('#f2');
    a.onsubmit = function (e) {
      e.preventDefault(); a.classList.remove('on'); b.classList.add('on');
      MFScene.set({ stage: 1 }); ins[0].focus();
    };
    root.querySelector('#back').onclick = function () {
      b.classList.remove('on'); a.classList.add('on');
    };
    b.onsubmit = function (e) { e.preventDefault(); MF.go('home'); };
    if (MF.q('step') === 'code') {
      a.classList.remove('on'); b.classList.add('on');
      '482913'.split('').forEach(function (c, i) { ins[i].value = c; });
    }
  });
  function jump(href, k, n) {
    return '<a class="press jc" href="#/' + href + '"><span>'
      + MF.t(k) + '</span><b class="num">' + n + '</b>' + MF.ic('chev')
      + '</a>';
  }
  MF.route('home', function (root) {
    var st = MF.state;
    MFScene.set({ stage: st ? 0 : STAGE, concept: st ? 0 : 3, rounds: 0,
      clock: 0, show: [1, 1, 0, 0], focus: [.5, innerWidth < 700 ? .66 : .42],
      glow: 1 });
    if (st === 'loading') {
      root.innerHTML = '<section class="glass pad hero"><div class="skel" '
        + 'style="inline-size:30%"></div><div class="skel" style="inline-size'
        + ':60%;block-size:72px"></div><div class="skel" style="inline-size:'
        + '100%;block-size:48px"></div><div class="skel" style="inline-size:'
        + '40%;block-size:56px;border-radius:99px"></div></section>';
      return;
    }
    if (st === 'error') {
      root.innerHTML = '<section class="glass pad hero"><p class="eyebrow">'
        + '<i class="dot4 bad"></i>' + MF.t('g.err') + '</p><button '
        + 'class="pill press" onclick="location.search=\'?lang=' + MF.lang()
        + '\'">' + MF.t('g.retry') + '</button></section>';
      return;
    }
    if (st === 'empty') {
      root.innerHTML = '<section class="glass pad hero"><p class="eyebrow">'
        + MF.t('home.hi') + '</p><h1 class="display"><span class="t2">'
        + MF.t('home.d1') + '</span> <span class="t1">' + MF.t('home.d2')
        + '</span></h1><p class="lead t2">' + MF.t('home.empty') + '</p>'
        + '<a class="pill press on" href="#/chat">' + MF.t('home.start')
        + MF.ic('arrow') + '</a></section>';
      return;
    }
    root.innerHTML = '<section class="glass pad hero"><p class="eyebrow">'
      + MF.t('home.hi') + '</p><h1 class="display"><span class="t2">'
      + MF.t('home.d1') + '</span> <span class="t1">' + MF.t('home.d2')
      + '</span></h1><div class="ord"><p class="lead t1">' + MF.t('home.where')
      + '</p><p class="eyebrow">' + MF.t('home.dates') + '</p></div>'
      + '<div class="track"></div><a class="pill press wide" '
      + 'href="#/progress">' + MF.t('home.go') + MF.ic('arrow') + '</a>'
      + '</section><p class="status glass"><i class="dot4"></i>'
      + MF.t('home.live') + '</p><p class="eyebrow jt">' + MF.t('home.jump')
      + '</p><nav class="jump glass">' + jump('concepts', 'j.wait', 1)
      + jump('chat', 'j.msg', 3) + jump('payment', 'j.set', '4/6')
      + jump('approval', 'j.plan', 1) + jump('delivery', 'j.ord', 0)
      + jump('support', 'j.sup', '') + '</nav>';
    track(root.querySelector('.track'));
    var hero = root.querySelector('.hero'), bar = document.querySelector('.bar');
    hero.prepend(bar);
    function aim() {
      var r = hero.getBoundingClientRect();
      MFScene.set({ panel: [(r.left + r.width / 2) / innerWidth,
        1 - (r.top + r.height / 2) / innerHeight, r.width / 2 / innerWidth,
        r.height / 2 / innerHeight] });
    }
    setTimeout(aim, 450);
    document.getElementById('view').onscroll = aim;
    addEventListener('resize', aim);
  });
})();
