(function () {
  var T = MF.T;
  T('su.t1', 'How can we', 'كيف'); T('su.t2', 'help?', 'نساعدكم؟');
  T('su.ph', 'Search help', 'ابحثوا في المساعدة');
  T('su.q1', 'When will my website be ready?', 'متى يكون موقعي جاهزاً؟');
  T('su.a1', 'Your delivery date is on your home screen. It moves only if'
    + ' you ask for something new.', 'تاريخ التسليم ظاهر في شاشتكم'
    + ' الرئيسية، ولا يتغير إلا إذا طلبتم أمراً جديداً.');
  T('su.q2', 'How many rounds of changes do I have?',
    'كم جولة تعديل لدي؟');
  T('su.a2', 'Three rounds on your website. Each round can hold several'
    + ' notes.', 'ثلاث جولات على موقعكم، ويمكن أن تتضمن كل جولة ملاحظات'
    + ' عدة.');
  T('su.q3', 'How do I pay?', 'كيف أدفع؟');
  T('su.a3', 'By card through Stripe. Your order starts when Stripe confirms'
    + ' the payment.', 'بالبطاقة عبر Stripe. يبدأ طلبكم عندما تؤكد Stripe'
    + ' الدفع.');
  T('su.w', 'Write to us', 'راسلونا');
  T('su.sj', 'Subject', 'الموضوع'); T('su.ms', 'Message', 'الرسالة');
  T('su.go', 'Send message', 'إرسال الرسالة');
  T('su.ok', 'Thank you. Khalid will reply soon. We also share your message'
    + ' with our management team.', 'شكراً لكم. سيرد عليكم خالد قريباً.'
    + ' ونُطلع فريق الإدارة على رسالتكم أيضاً.');
  T('su.err', 'The message was not sent. Try again.',
    'لم تُرسل الرسالة. أعيدوا المحاولة.');
  MF.route('support', function (root) {
    MFScene.set({ stage: 2, concept: 0, rounds: 0, clock: 0,
      show: [1, 0, 0, 0], focus: [innerWidth < 700 ? .5 : .78, .42],
      glow: 1 });
    root.className = 'wrap duo';
    root.innerHTML = '<header class="hd"><h1 class="display"><span class="t2">'
      + MF.t('su.t1') + '</span> <span class="t1">' + MF.t('su.t2')
      + '</span></h1></header><section class="glass pad faq">'
      + [1, 2, 3].map(function (i) {
        return '<details' + (i === 1 ? ' open' : '') + '><summary>'
          + MF.t('su.q' + i) + MF.ic('chev', 'cv') + '</summary><p>'
          + MF.t('su.a' + i) + '</p></details>';
      }).join('') + '</section><form class="glass pad sf" id="sf"><h2 '
      + 'class="lead">' + MF.t('su.w') + '</h2><label>' + MF.t('su.sj')
      + '<input required></label><label>' + MF.t('su.ms')
      + '<textarea rows="4" required></textarea></label><button class="pill '
      + 'press on wide">' + MF.t('su.go') + '</button><p class="eyebrow" '
      + 'id="ok" hidden><i class="dot4"></i>' + MF.t('su.ok') + '</p></form>';
    root.querySelector('#sf').onsubmit = function (e) {
      e.preventDefault();
      root.querySelector('#ok').hidden = false;
    };
  });
})();
