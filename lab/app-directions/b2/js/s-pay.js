(function () {
  var T = MF.T;
  T('pay.t1', 'Confirm', 'التأكيد'); T('pay.t2', 'and pay.', 'والدفع.');
  T('pay.sum', 'Website for Al Waha Dates', 'موقع واحة التمور');
  T('pay.i1', 'Five concepts', 'خمسة تصورات');
  T('pay.i2', 'Build and three rounds of changes',
    'البناء وثلاث جولات تعديل');
  T('pay.i3', 'Launch', 'الإطلاق');
  T('pay.price', 'Price from the price list', 'السعر وفق قائمة الأسعار');
  T('pay.note', 'Shown here once the price list is set.',
    'يظهر هنا عند اعتماد قائمة الأسعار.');
  T('pay.name', 'Name on card', 'الاسم على البطاقة');
  T('pay.num', 'Card number', 'رقم البطاقة');
  T('pay.exp', 'Expiry', 'تاريخ الانتهاء');
  T('pay.cvc', 'Security code', 'رمز الأمان');
  T('pay.go', 'Pay securely', 'ادفعوا بأمان');
  T('pay.how', 'Stripe handles the payment. We never see your card number.',
    'تتولى Stripe معالجة الدفع. ولا نطّلع على رقم بطاقتكم.');
  T('pay.wait', 'Waiting for Stripe to confirm', 'بانتظار تأكيد Stripe');
  T('pay.ok', 'Payment received', 'تم استلام الدفع');
  T('pay.okp', 'Stripe confirmed your payment. Your team starts now.',
    'أكدت Stripe دفعكم. يبدأ فريقكم العمل الآن.');
  T('pay.err', 'Your card was declined. Try another card.',
    'رُفضت البطاقة. جرّبوا بطاقة أخرى.');
  T('pay.next', 'See live progress', 'تابعوا سير العمل');
  MF.route('payment', function (root) {
    MFScene.set({ stage: 3, concept: 5, rounds: 0, clock: 0,
      show: [1, 0, 0, 0], focus: [.5, .45], glow: 1 });
    root.className = 'wrap duo';
    var st = MF.state, ok = st === 'success';
    root.innerHTML = '<header class="hd"><h1 class="display"><span class="t2">'
      + MF.t('pay.t1') + '</span> <span class="t1">' + MF.t('pay.t2')
      + '</span></h1></header><section class="glass pad sm"><h2 class="lead">'
      + MF.t('pay.sum') + '</h2><ul class="list">'
      + [1, 2, 3].map(function (i) {
        return '<li>' + MF.ic('check') + MF.t('pay.i' + i) + '</li>';
      }).join('') + '</ul><div class="price"><span>' + MF.t('pay.price')
      + '</span><i class="skel" style="inline-size:120px;block-size:32px">'
      + '</i></div><p class="meta">' + MF.t('pay.note') + '</p></section>'
      + '<section class="glass pad fm"><form id="pf"' + (ok ? ' hidden' : '')
      + '><label>' + MF.t('pay.name') + '<input value="Maryam A."></label>'
      + '<label>' + MF.t('pay.num') + '<input dir="ltr" class="num" '
      + 'value="4242 4242 4242 4242"></label><div class="two"><label>'
      + MF.t('pay.exp') + '<input dir="ltr" class="num" value="08 / 28">'
      + '</label><label>' + MF.t('pay.cvc') + '<input dir="ltr" class="num" '
      + 'value="123"></label></div>' + (st === 'error' ? '<p class="err2">'
      + '<i class="dot4 bad"></i>' + MF.t('pay.err') + '</p>' : '')
      + '<button class="pill press on wide" id="pay">' + MF.ic('lock')
      + '<span>' + MF.t('pay.go') + '</span></button><p class="meta">'
      + MF.t('pay.how') + '</p></form><div class="done" id="dn"'
      + (ok ? '' : ' hidden') + '><span class="seal">' + MF.ic('check')
      + '</span><h2 class="lead">' + MF.t('pay.ok') + '</h2><p class="eyebrow">'
      + MF.t('pay.okp') + '</p><a class="pill press on" href="#/progress">'
      + MF.t('pay.next') + MF.ic('arrow') + '</a></div></section>';
    root.querySelector('#pf').onsubmit = function (e) {
      e.preventDefault();
      var b = root.querySelector('#pay span');
      b.textContent = MF.t('pay.wait');
      root.querySelector('#pay').disabled = true;
      var n = 0;
      MF.onTick(function f(dt) {
        n += dt;
        if (n > 1.4 && !root.querySelector('#pf').hidden) {
          root.querySelector('#pf').hidden = true;
          root.querySelector('#dn').hidden = false;
          MFScene.set({ stage: 3.4 });
        }
      });
    };
  });
  T('pr.t1', 'Live', 'سير العمل'); T('pr.t2', 'progress.', 'المباشر.');
  T('pr.by', 'Delivery by 2 February', 'التسليم بحلول 2 فبراير');
  T('pr.s1', 'Brief confirmed', 'اعتماد الموجز');
  T('pr.s2', 'Concept chosen', 'اختيار التصور');
  T('pr.s3', 'Your web lead is building Amber', 'تبني مسؤولة الويب «عنبر»');
  T('pr.s4', 'Your review', 'مراجعتكم'); T('pr.s5', 'Launch', 'الإطلاق');
  T('pr.feed', 'From your team', 'من فريقكم');
  T('pr.f1', 'Your web lead finished the gifting page.',
    'أنهت مسؤولة الويب صفحة الإهداء.');
  T('pr.f2', 'Your art director approved the product crops.',
    'اعتمد مدير الفن قصّ صور المنتجات.');
  T('pr.f3', 'Your copy lead delivered the Arabic descriptions.',
    'سلّمت مسؤولة النصوص الأوصاف بالعربية.');
  T('pr.f4', 'Your web lead started the checkout page.',
    'بدأت مسؤولة الويب صفحة إتمام الشراء.');
  T('pr.go', 'Review your content', 'راجعوا محتواكم');
  T('pr.empty', 'Nothing to follow yet. Work starts once you pay.',
    'لا شيء للمتابعة بعد. يبدأ العمل عند الدفع.');
  MF.route('progress', function (root) {
    var st = MF.state;
    MFScene.set({ stage: 3.5, concept: 5, rounds: 0, clock: 0,
      show: [1, 1, 0, 0], focus: [innerWidth < 700 ? .5 : .74, .42],
      glow: 1 });
    root.className = 'wrap duo';
    var stages = [1, 2, 3, 4, 5].map(function (i) {
      return '<li class="' + (i < 3 ? 'done' : i === 3 ? 'now' : '')
        + '"><i></i><span>' + MF.t('pr.s' + i) + '</span></li>';
    }).join('');
    var feed = [['pr.f3', '10:05'], ['pr.f2', '10:31'], ['pr.f1', '10:42']]
      .map(function (f) {
        return '<li><span>' + MF.t(f[0]) + '</span><time class="meta">'
          + f[1] + '</time></li>';
      }).join('');
    if (st === 'loading') {
      stages = feed = '<li class="skel" style="block-size:40px;margin-block:'
        + '12px"></li>'.repeat(1);
      stages = Array(5).join('<li class="skel" style="block-size:24px;'
        + 'margin-block:16px"></li>');
    }
    if (st === 'empty') stages = '<li class="t2">' + MF.t('pr.empty') + '</li>';
    root.innerHTML = '<header class="hd"><h1 class="display"><span class="t2">'
      + MF.t('pr.t1') + '</span> <span class="t1">' + MF.t('pr.t2')
      + '</span></h1><p class="lead t2">' + MF.t('pr.by') + '</p></header>'
      + '<section class="glass pad"><ol class="stg">' + stages + '</ol>'
      + '<a class="pill press" href="#/approval">' + MF.t('pr.go')
      + MF.ic('arrow') + '</a></section><section class="glass pad">'
      + '<h2 class="eyebrow">' + MF.t('pr.feed') + '</h2><ul class="feed" '
      + 'id="fd">' + feed + '</ul></section>';
    if (!st) {
      var n = 0;
      MF.onTick(function f(dt) {
        n += dt;
        var fd = root.querySelector('#fd');
        if (n > .9 && fd && !fd.dataset.n) {
          fd.dataset.n = 1;
          fd.insertAdjacentHTML('afterbegin', '<li class="new"><span>'
            + MF.t('pr.f4') + '</span><time class="meta">10:51</time></li>');
          MFScene.set({ stage: 3.6 });
        }
      });
    }
  });
})();
