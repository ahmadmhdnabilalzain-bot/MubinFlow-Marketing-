/* Luminous progress spine. stages: ['brief',...]; cur index; frac 0-1. */
(function () {
  MF.add({
    st_brief: 'Brief', st_concepts: 'Concepts', st_build: 'Build',
    st_check: 'Quality check', st_review: 'Your review', st_live: 'Live',
    sd_brief: 'Confirmed by your account manager',
    sd_concepts: 'Five directions, ready for you',
    sd_build: 'Your chosen direction, made real',
    sd_check: 'Every page and both languages tested',
    sd_review: 'You look, ask for changes, approve',
    sd_live: 'Your site opens to the world'
  }, {
    st_brief: 'الموجز', st_concepts: 'المفاهيم', st_build: 'البناء',
    st_check: 'فحص الجودة', st_review: 'مراجعتك', st_live: 'النشر',
    sd_brief: 'اعتمده مدير حسابك',
    sd_concepts: 'خمسة اتجاهات جاهزة لك',
    sd_build: 'اتجاهك المختار يتحوّل إلى واقع',
    sd_check: 'فحص كل صفحة وبكلتا اللغتين',
    sd_review: 'تطّلع، تطلب تعديلات، ثم تعتمد',
    sd_live: 'موقعك يُفتح للعالم'
  });
  MF.STAGES = ['brief', 'concepts', 'build', 'check', 'review', 'live'];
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
      var c = i < cur ? 'done' : i === cur ? 'now' : 'todo';
      var fill = i < cur ? 1 : i === cur ? frac : 0;
      return '<li class="' + c + '" style="--f:' + fill + '"' +
        (i === cur ? ' aria-current="step"' : '') + '><i class="nd">' +
        (i < cur ? MF.icon('check') : '') + '</i><i class="ln"><b></b></i>' +
        '<span class="lb">' + MF.t('st_' + s) + '</span>' +
        (desc ? '<small>' + MF.t('sd_' + s) + '</small>' : '') + '</li>';
    }).join('');
  };
})();
