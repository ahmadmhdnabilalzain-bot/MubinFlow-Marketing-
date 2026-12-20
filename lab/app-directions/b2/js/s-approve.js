(function () {
  var T = MF.T;
  T('ap.t1', 'Approve', 'اعتمدوا'); T('ap.t2', 'your content.', 'المحتوى.');
  T('ap.cap', 'The first dates of the season, boxed in gold.',
    'أولى تمور الموسم، في علبة من ذهب.');
  T('ap.ch', 'Instagram post, first week', 'منشور إنستغرام، الأسبوع الأول');
  T('ap.ok', 'Approve', 'اعتماد');
  T('ap.cm', 'Comment', 'تعليق');
  T('ap.ph', 'Tell your team what to change', 'أخبروا فريقكم بما يُعدَّل');
  T('ap.rev', '1 free revision left', 'بقيت مراجعة واحدة مجانية');
  T('ap.rev0', 'No free revision left', 'لا مراجعة مجانية متبقية');
  T('ap.clk', 'Time left to answer', 'الوقت المتبقي للرد');
  T('ap.sent', 'Sent to your art director. We will return it revised.',
    'وصل تعليقكم إلى مدير الفن، وسنعيده إليكم بعد التعديل.');
  T('ap.done', 'Approved. It goes into your schedule.',
    'تم الاعتماد، وينتقل المنشور إلى جدولكم.');
  T('ap.send', 'Send comment', 'إرسال التعليق');
  function hms(s) {
    s = Math.max(0, Math.floor(s));
    function p(x) { return (x < 10 ? '0' : '') + x; }
    return p(Math.floor(s / 3600)) + ':' + p(Math.floor(s / 60) % 60) + ':'
      + p(s % 60);
  }
  MF.route('approval', function (root) {
    var left = 48 * 3600 - 95, rev = 1, st = MF.state;
    MFScene.set({ stage: 4, concept: 5, rounds: 0, clock: left / 172800,
      show: [1, 0, 1, 1], focus: [innerWidth < 700 ? .5 : .3, .45],
      glow: 1 });
    root.className = 'wrap duo';
    root.innerHTML = '<header class="hd"><h1 class="display"><span class="t2">'
      + MF.t('ap.t1') + '</span> <span class="t1">' + MF.t('ap.t2')
      + '</span></h1></header><section class="glass sl2"><div class="shot">'
      + MFArt(3) + '<div class="site"><b>' + MF.t('p.brand') + '</b><h3>'
      + MF.t('p.h3') + '</h3></div></div></section><section class="glass pad '
      + 'ask" id="ask"><p class="eyebrow">' + MF.t('ap.ch') + '</p><h2 '
      + 'class="lead">' + MF.t('ap.cap') + '</h2><div class="clk"><span class'
      + '="eyebrow">' + MF.t('ap.clk') + '</span><b class="num title" '
      + 'id="clk">' + hms(left) + '</b></div><p class="eyebrow" id="rv">'
      + '<i class="dot4"></i><span>' + MF.t('ap.rev') + '</span></p>'
      + '<label>' + MF.t('ap.cm') + '<input id="cm" placeholder="'
      + MF.t('ap.ph') + '"></label><div class="row"><button class="pill '
      + 'press on" id="ok">' + MF.ic('check') + MF.t('ap.ok') + '</button>'
      + '<button class="pill press" id="sd">' + MF.t('ap.send') + '</button>'
      + '</div><p class="eyebrow" id="msg" hidden></p></section>';
    var clk = root.querySelector('#clk');
    MF.onTick(function (dt) {
      if (!clk.isConnected) return;
      left -= dt; clk.textContent = hms(left);
      if (Math.floor(left) % 60 === 0) MFScene.set({ clock: left / 172800 });
    });
    function msg(k) {
      var m = root.querySelector('#msg');
      m.hidden = false; m.innerHTML = '<i class="dot4"></i>' + MF.t(k);
    }
    root.querySelector('#ok').onclick = function () {
      msg('ap.done'); MFScene.set({ stage: 4.6 });
    };
    root.querySelector('#sd').onclick = function () {
      if (!root.querySelector('#cm').value.trim() && !st) return;
      rev = 0; msg('ap.sent');
      root.querySelector('#rv').innerHTML = '<i class="dot4 off"></i><span>'
        + MF.t('ap.rev0') + '</span>';
      MFScene.set({ rounds: 1 });
    };
    if (MF.q('demo') === 'sent') {
      root.querySelector('#cm').value = MF.lang() === 'ar'
        ? 'ليكن الذهب أدفأ قليلاً.' : 'Make the gold a little warmer.';
      root.querySelector('#sd').click();
    }
  });
  T('dl.t1', 'Your website', 'موقعكم'); T('dl.t2', 'is live.', 'مباشر الآن.');
  T('dl.lede', 'Everything is ready to download.',
    'كل شيء جاهز للتنزيل.');
  T('dl.f1', 'Website files', 'ملفات الموقع');
  T('dl.f2', 'Brand guide', 'دليل العلامة');
  T('dl.f3', 'Content calendar', 'جدول المحتوى');
  T('dl.get', 'Download', 'تنزيل'); T('dl.ing', 'Downloading', 'جارٍ التنزيل');
  T('dl.got', 'Downloaded', 'تم التنزيل');
  T('dl.host', 'Where will your site live?', 'أين سيُستضاف موقعكم؟');
  T('dl.h1', 'We host it', 'نستضيفه نحن');
  T('dl.h2', 'Cloudflare', 'Cloudflare'); T('dl.h3', 'Vercel', 'Vercel');
  T('dl.h4', 'cPanel server', 'خادم cPanel');
  T('dl.g1', 'Nothing to do. Your site is already online.',
    'لا شيء مطلوب منكم. موقعكم متصل بالفعل.');
  T('dl.g2', 'Upload the files to a Pages project, then add your domain.',
    'ارفعوا الملفات إلى مشروع Pages ثم أضيفوا نطاقكم.');
  T('dl.g3', 'Import the files as a new project, then add your domain.',
    'استوردوا الملفات كمشروع جديد ثم أضيفوا نطاقكم.');
  T('dl.g4', 'Upload the files to public_html, then point your domain.',
    'ارفعوا الملفات إلى public_html ثم وجّهوا نطاقكم.');
  T('dl.empty', 'Files appear here once your site is live.',
    'تظهر الملفات هنا عندما يصبح موقعكم مباشراً.');
  MF.route('delivery', function (root) {
    var st = MF.state;
    MFScene.set({ stage: 5, concept: 5, rounds: 0, clock: 0,
      show: [1, 0, 0, 0], focus: [innerWidth < 700 ? .5 : .75, .4], glow: 1 });
    root.className = 'wrap duo';
    var files = [1, 2, 3].map(function (i) {
      return '<li data-i="' + i + '">' + MF.ic('file') + '<span>'
        + MF.t('dl.f' + i) + '</span><button class="pill press dl">'
        + MF.ic('down') + '<b>' + MF.t('dl.get') + '</b></button></li>';
    }).join('');
    if (st === 'empty') files = '<li class="t2">' + MF.t('dl.empty') + '</li>';
    root.innerHTML = '<header class="hd"><h1 class="display"><span class="t2">'
      + MF.t('dl.t1') + '</span> <span class="t1">' + MF.t('dl.t2')
      + '</span></h1><p class="lead t2">' + MF.t('dl.lede') + '</p></header>'
      + '<section class="glass pad"><ul class="files">' + files + '</ul>'
      + '</section><section class="glass pad"><h2 class="eyebrow">'
      + MF.t('dl.host') + '</h2><div class="seg" id="seg">'
      + [1, 2, 3, 4].map(function (i) {
        return '<button data-h="' + i + '" aria-pressed="' + (i === 1)
          + '">' + MF.t('dl.h' + i) + '</button>';
      }).join('') + '<i class="th"></i></div><p class="lead" id="gd">'
      + MF.t('dl.g1') + '</p></section>';
    var seg = root.querySelector('#seg'), th = seg.querySelector('.th');
    function pick(b) {
      seg.querySelectorAll('button').forEach(function (x) {
        x.setAttribute('aria-pressed', x === b);
      });
      MF.follow(th, seg, b, 4, true);
      root.querySelector('#gd').textContent = MF.t('dl.g' + b.dataset.h);
    }
    seg.querySelectorAll('button').forEach(function (b) {
      b.onclick = function () { pick(b); };
    });
    setTimeout(function () { pick(seg.querySelector('button')); }, 30);
    root.querySelectorAll('.dl').forEach(function (b) {
      b.onclick = function () {
        var l = b.querySelector('b'); l.textContent = MF.t('dl.ing');
        var n = 0;
        MF.onTick(function f(dt) {
          n += dt;
          if (n > 1.2 && l.textContent === MF.t('dl.ing')) {
            l.textContent = MF.t('dl.got'); b.classList.add('on');
          }
        });
      };
    });
  });
})();
