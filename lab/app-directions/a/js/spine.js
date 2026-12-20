/* Progress spine. MF.spine(el, cur, frac, desc, vert). */
(function () {
  MF.add({
    sp_brief: 'Brief', sp_pay: 'Payment', sp_con: 'Concept',
    sp_build: 'Build', sp_cont: 'Content', sp_rev: 'Review',
    sp_live: 'Delivery',
    sd_brief: 'Confirmed by your account manager',
    sd_pay: 'Paid securely through Stripe',
    sd_con: 'Choose one of five directions',
    sd_build: 'Your direction, made real',
    sd_cont: 'Approve the words and images',
    sd_rev: 'Look, ask for changes, approve',
    sd_live: 'Your files and set-up guide'
  }, {
    sp_brief: 'الموجز', sp_pay: 'الدفع', sp_con: 'المفهوم',
    sp_build: 'البناء', sp_cont: 'المحتوى', sp_rev: 'المراجعة',
    sp_live: 'التسليم',
    sd_brief: 'اعتمده مدير حسابك',
    sd_pay: 'دفع آمن عبر Stripe',
    sd_con: 'اختر أحد خمسة اتجاهات',
    sd_build: 'اتجاهك يتحوّل إلى واقع',
    sd_cont: 'اعتمد النصوص والصور',
    sd_rev: 'تطّلع، تطلب تعديلات، ثم تعتمد',
    sd_live: 'ملفاتك ودليل الإعداد'
  });
  MF.STAGES = ['brief', 'pay', 'con', 'build', 'cont', 'rev', 'live'];
  MF.spine = function (el, cur, frac, desc, vert) {
    var mq = matchMedia('(max-width:899px)');
    el.classList.add('spine'); el.classList.toggle('v', vert || mq.matches);
    if (!el._mq) {
      el._mq = 1;
      mq.addEventListener('change', function () {
        MF.spine(el, cur, frac, desc, vert);
      });
    }
    el.innerHTML = MF.STAGES.map(function (s, i) {
      var c = i < cur ? 'done' : i === cur ? 'cur' : 'todo';
      var fill = i < cur ? 1 : i === cur ? frac : 0;
      return '<li class="' + c + '" style="--f:' + fill + '"' +
        (i === cur ? ' aria-current="step"' : '') + '><i class="nd">' +
        (i < cur ? MF.icon('check', 'i16') : '') + '</i><i class="ln">' +
        '<b></b></i><span class="lb">' + MF.t('sp_' + s) + '</span>' +
        (desc && i === cur ? '<small>' + MF.t('sd_' + s) + '</small>' : '') +
        '</li>';
    }).join('');
  };
})();
