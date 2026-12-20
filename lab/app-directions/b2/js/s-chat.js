(function () {
  var T = MF.T;
  T('ch.t1', 'Tell us about', 'حدّثونا عن');
  T('ch.t2', 'your business.', 'عملكم.');
  T('ch.who', 'Khalid and your creative director are here.',
    'خالد ومديرة الإبداع لديكم حاضران.');
  T('ch.k1', 'Welcome, Maryam. Let us shape the brief together. Who are you'
    + ' making this website for?', 'أهلاً بكم، سيدة مريم. دعونا نصوغ الموجز'
    + ' معاً. لمن تُعدّون هذا الموقع؟');
  T('ch.c1', 'Gift buyers in Dubai and Abu Dhabi, mostly for Ramadan and'
    + ' Eid. I have attached our brand notes.', 'لمشتري الهدايا في دبي'
    + ' وأبوظبي، وخاصة في رمضان والعيد. أرفقتُ ملاحظات علامتنا.');
  T('ch.k2', 'Clear, and thank you for the notes. Your site opens in English'
    + ' and Arabic from day one. Would you like a third language too?',
    'واضح، وشكراً على الملاحظات. سيُفتح موقعكم بالإنجليزية والعربية منذ'
    + ' اليوم الأول. هل تودّون لغة ثالثة أيضاً؟');
  T('ch.q1', 'No, two is right', 'لا، لغتان تكفيان');
  T('ch.q2', 'Yes, add another', 'نعم، أضيفوا لغة');
  T('ch.h', 'For the logo, I will hand you to our logo studio. Your brief'
    + ' travels with you.', 'بالنسبة إلى الشعار سأحيلكم إلى استوديو الشعارات'
    + ' لدينا، ويرافقكم موجزكم.');
  T('ch.hl', 'Continue with the logo service', 'تابعوا مع خدمة الشعار');
  T('ch.file', 'brand-notes.pdf', 'brand-notes.pdf');
  T('ch.ph', 'Write to your team', 'اكتبوا إلى فريقكم');
  T('ch.type', 'Khalid is writing', 'خالد يكتب');
  T('ch.you', 'You', 'أنتم'); T('ch.kh', 'Khalid', 'خالد');
  T('ch.role', 'Account director', 'مدير الحساب');
  T('ch.empty', 'No messages yet. Start with one sentence about your'
    + ' business.', 'لا رسائل بعد. ابدأوا بجملة واحدة عن عملكم.');
  T('ch.fail', 'Message not sent.', 'تعذّر إرسال الرسالة.');
  T('ch.reply', 'Noted. I have passed this to the right specialist and will'
    + ' confirm shortly.', 'تم. أحلتُ الأمر إلى المختص المناسب وسأوافيكم'
    + ' بالتأكيد قريباً.');
  function row(who, text, time, extra) {
    var me = who === 'me';
    var name = me ? MF.t('ch.you') : MF.t('ch.kh');
    return '<article class="msg"><span class="mono' + (me ? ' me' : '') + '">'
      + name.charAt(0) + '</span><div><p class="meta"><b class="t2">' + name
      + '</b>' + (me ? '' : ' · ' + MF.t('ch.role')) + ' · <span>' + time
      + '</span></p><p class="mt">' + text + '</p>' + (extra || '')
      + '</div></article>';
  }
  var FILE = '<p class="file">' + MF.ic('file') + '<span>brand-notes.pdf</span>'
    + '</p>';
  MF.route('chat', function (root) {
    var st = MF.state;
    MFScene.set({ stage: 1, concept: 0, rounds: 0, clock: 0,
      show: [1, 0, 0, 0], focus: [innerWidth < 700 ? .5 : .78, .4], glow: 1 });
    root.className = 'wrap chat';
    var body;
    if (st === 'loading') {
      body = [60, 80, 50].map(function (w) {
        return '<article class="msg"><span class="skel" style="inline-size:'
          + '40px;block-size:40px;border-radius:50%"></span><div><div '
          + 'class="skel" style="inline-size:30%"></div><div class="skel" '
          + 'style="inline-size:' + w + '%;block-size:24px;margin-block-start'
          + ':12px"></div></div></article>';
      }).join('');
    } else if (st === 'empty') {
      body = '<p class="lead t2 emp">' + MF.t('ch.empty') + '</p>';
    } else {
      body = row('k', MF.t('ch.k1'), '09:05') + row('me', MF.t('ch.c1'),
        '09:12', FILE) + row('k', MF.t('ch.k2'), '09:13')
        + (st === 'error' ? '<p class="err"><i class="dot4 bad"></i>'
        + MF.t('ch.fail') + '<button class="lnk" onclick="location.search='
        + '\'?lang=' + MF.lang() + '\'">' + MF.t('g.retry') + '</button></p>'
        : '<div class="quick"><button class="pill press" data-q="1">'
        + MF.t('ch.q1') + '</button><button class="pill press" data-q="2">'
        + MF.t('ch.q2') + '</button></div>');
    }
    root.innerHTML = '<header class="ch2"><h1 class="display"><span class='
      + '"t2">' + MF.t('ch.t1') + '</span> <span class="t1">' + MF.t('ch.t2')
      + '</span></h1><p class="eyebrow"><i class="dot4"></i>' + MF.t('ch.who')
      + '</p></header><section class="glass pad log" id="log">' + body
      + '</section><section class="hand glass"><p>' + MF.t('ch.h')
      + '</p><a class="pill press on" href="#/payment">' + MF.t('ch.hl')
      + MF.ic('arrow') + '</a></section><form class="comp glass" id="cf">'
      + '<button type="button" class="ib" aria-label="+">' + MF.ic('clip')
      + '</button><input id="in" placeholder="' + MF.t('ch.ph') + '" '
      + 'autocomplete="off"><button class="ib go" aria-label="send">'
      + MF.ic('send') + '</button></form>';
    var log = root.querySelector('#log');
    function add(who, text, extra) {
      log.insertAdjacentHTML('beforeend', row(who, text, '09:20', extra));
    }
    root.querySelectorAll('[data-q]').forEach(function (b) {
      b.onclick = function () {
        root.querySelector('.quick').remove(); add('me', b.textContent);
        reply();
      };
    });
    function reply() {
      var ty = document.createElement('p');
      ty.className = 'typing meta';
      ty.innerHTML = '<i></i><i></i><i></i> ' + MF.t('ch.type');
      log.appendChild(ty);
      var n = 0, tk = function (dt) {
        n += dt;
        ty.querySelectorAll('i').forEach(function (d, i) {
          d.style.opacity = (Math.floor(n * 4) % 3) === i ? 1 : .3;
        });
        if (n > 1.6) { ty.remove(); add('k', MF.t('ch.reply')); }
      };
      MF.onTick(function f(dt) {
        if (!ty.isConnected) return;
        tk(dt);
      });
    }
    root.querySelector('#cf').onsubmit = function (e) {
      e.preventDefault();
      var v = root.querySelector('#in').value.trim();
      if (!v) return;
      var tmp = document.createElement('div'); tmp.textContent = v;
      add('me', tmp.innerHTML); root.querySelector('#in').value = '';
      reply();
    };
  });
})();
