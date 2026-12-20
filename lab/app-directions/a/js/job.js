MF.ready(function () {
  MF.shell('job'); MF.apply(document);
  var $ = MF.$, st = { dev: innerWidth < 700 ? 'ph' : 'desk',
    lang: MF.lang, used: 0, done: false };
  var back = $('#back');
  back.href = MF.url('home.html');
  back.innerHTML = MF.icon('back', 'flip') + '<span>' + MF.t('j_back') +
    '</span>';
  $('#cd-i').innerHTML = MF.icon('star');
  function seg(el, items, key, cb) {
    el.innerHTML = items.map(function (i) {
      return '<button data-v="' + i[0] + '" aria-pressed="' +
        (st[key] === i[0]) + '">' + (i[2] ? MF.icon(i[2]) : '') +
        '<span>' + i[1] + '</span></button>';
    }).join('');
    MF.$$('button', el).forEach(function (b) {
      b.addEventListener('click', function () {
        st[key] = b.dataset.v;
        MF.$$('button', el).forEach(function (x) {
          x.setAttribute('aria-pressed', x === b);
        });
        cb();
      });
    });
  }
  var vp = $('#vp'), sw = $('#sw');
  function draw() {
    vp.className = 'vp ' + st.dev;
    MF.mount(vp, sw, st.lang, st.dev === 'ph');
    sw.classList.remove('swap'); void sw.offsetWidth;
    sw.classList.add('swap');
  }
  seg($('#seg-dev'), [['desk', MF.t('d_desk'), 'desk'],
    ['ph', MF.t('d_phone'), 'phone']], 'dev', draw);
  seg($('#seg-lang'), [['en', MF.t('l_en')], ['ar', MF.t('l_ar')]],
    'lang', draw);
  draw();
  if (window.ResizeObserver) new ResizeObserver(function () {
    var s = sw.firstChild; if (!s) return;
    var w = st.dev === 'ph' ? 390 : 1200, k = vp.clientWidth / w;
    s.style.setProperty('--s', k);
    sw.style.height = s.offsetHeight * k + 'px';
  }).observe(vp);
  var sp = $('#spine');
  MF.spine(sp, 4, .5, true);
  var ul = $('#stream');
  MF.stream(ul, [
    { s: 'cd', txt: MF.t('e_job1'), when: MF.t('t0'), now: 1 },
    { s: 'qa', txt: MF.t('e_job2'), when: MF.t('t2') },
    { s: 'fe', txt: MF.t('e_job3'), when: MF.t('t3') }]);
  $('#checks').innerHTML = [1, 2, 3, 4, 5].map(function (n) {
    return '<li>' + MF.icon('check') + '<span>' + MF.t('c' + n) +
      '</span></li>';
  }).join('');
  var ask = $('#ask'), send = $('#send');
  $('#quick').innerHTML = [1, 2, 3].map(function (n) {
    return '<button class="chip" data-n="' + n + '">' + MF.t('q' + n) +
      '</button>';
  }).join('');
  MF.$$('#quick .chip').forEach(function (c) {
    c.addEventListener('click', function () {
      ask.value = MF.t('q' + c.dataset.n + 't'); ask.focus();
      ask.dispatchEvent(new Event('input'));
    });
  });
  function rounds() {
    var n = st.used + 1;
    $('#pips').innerHTML = [0, 1].map(function (i) {
      return '<i class="' + (i < st.used ? 'used' : i === st.used &&
        !st.done ? 'cur' : '') + '"></i>';
    }).join('');
    $('#pips').setAttribute('aria-label',
      MF.t('r_pips').replace('{n}', MF.n(st.used)));
    $('#r-p').textContent = MF.t(st.used > 1 ? 'r_p3' : st.used ? 'r_p2' :
      'r_p1').replace('{n}', MF.n(Math.min(n, 2)));
    $('#send-t').textContent = MF.t('r_send').replace('{n}',
      MF.n(Math.min(n, 2)));
    send.disabled = !ask.value.trim() || st.used > 1 || st.done;
    send.className = 'btn wide ' + (send.disabled ? 'btn-ghost' : 'btn-gold');
    ask.disabled = st.used > 1 || st.done;
  }
  ask.addEventListener('input', rounds);
  function say(seat, key, wait) {
    setTimeout(function () {
      MF.push(ul, { s: seat, txt: MF.t(key), when: MF.t('t0'), now: 1 }, 6);
    }, MF.reduced ? 0 : wait);
  }
  send.addEventListener('click', function () {
    st.used++; ask.value = '';
    $('#chg').classList.add('pulse');
    setTimeout(function () { $('#chg').classList.remove('pulse'); }, 900);
    rounds(); say('am', 'x_am1', 500); say('ad', 'x_ad1', 2600);
  });
  rounds();
  var appr = $('#approve'), cf = $('#confirm');
  appr.addEventListener('click', function () {
    cf.hidden = false; appr.hidden = true; $('#yes').focus();
  });
  $('#no').addEventListener('click', function () {
    cf.hidden = true; appr.hidden = false;
  });
  $('#yes').addEventListener('click', function () {
    st.done = true; cf.hidden = true; $('#done').hidden = false;
    $('#checks').hidden = true; $('#appr').classList.add('won');
    MF.spine(sp, 5, .35, true);
    $('#status').innerHTML = '<i class="live"></i>' + MF.t('a_done');
    rounds(); say('am', 'x_am2', 600); say('qa', 'x_qa2', 3000);
  });
  if (new URLSearchParams(location.search).get('demo') === 'approved')
    $('#approve').click(), $('#yes').click();
});
