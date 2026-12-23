MF.ready(function () {
  var $ = MF.$, st = MF.state;
  $('#tools').innerHTML = MF.langBtn() + MF.themeBtn();
  $('#back').innerHTML = MF.icon('back', 'flip') + '<span data-i="back">' +
    '</span>';
  $('#ok-i').innerHTML = MF.icon('check', 'i24');
  MF.apply(document);
  MF.stream($('#demo'), [
    { s: 'cd', txt: MF.t('d1'), when: MF.t('t0'), now: 1 },
    { s: 'cw', txt: MF.t('d2'), when: MF.t('t1') },
    { s: 'fe', txt: MF.t('d3'), when: MF.t('t2') }]);
  var otp = $('#otp'), mail = $('#mail');
  for (var i = 0; i < 6; i++)
    otp.insertAdjacentHTML('beforeend', '<input class="input" ' +
      'inputmode="numeric" maxlength="1" autocomplete="one-time-code" ' +
      'aria-label="' + MF.n(i + 1) + '">');
  var boxes = MF.$$('input', otp);
  function show(id) {
    ['f-mail', 'f-code', 'ok'].forEach(function (x) {
      var e = $('#' + x); e.hidden = x !== id;
      if (x === id) e.classList.add('in');
    });
  }
  function fail(el, msg) {
    el.textContent = msg; el.hidden = false;
    el.insertAdjacentHTML('afterbegin', MF.icon('alert', 'i16'));
  }
  $('#f-mail').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = mail.value.trim(), er = $('#mail-e');
    if (!navigator.onLine || st === 'offline') {
      fail(er, MF.t('si_off')); return;
    }
    if (!/^\S+@\S+\.\S+$/.test(v)) {
      mail.setAttribute('aria-invalid', 'true'); fail(er, MF.t('si_err'));
      return;
    }
    mail.removeAttribute('aria-invalid'); er.hidden = true;
    var b = $('#send'); b.classList.add('busy');
    setTimeout(function () {
      b.classList.remove('busy'); $('#who').textContent = v;
      show('f-code'); boxes[0].focus(); countdown();
    }, MF.reduced ? 0 : 600);
  });
  var timer;
  function countdown() {
    var n = 30, r = $('#resend'); clearInterval(timer);
    function tick() {
      if (n > 0) { r.textContent = MF.t('co_wait').replace('{n}', MF.n(n--)); return; }
      clearInterval(timer);
      r.innerHTML = '<button type="button" class="btn btn-s btn-sm" ' +
        'id="again">' + MF.t('co_again') + '</button>';
      $('#again').addEventListener('click', function () {
        boxes.forEach(function (b) { b.value = ''; }); boxes[0].focus();
        countdown();
      });
    }
    tick(); timer = setInterval(tick, 1000);
  }
  function check() {
    var v = boxes.map(function (b) { return b.value; }).join('');
    $('#code-e').hidden = true;
    boxes.forEach(function (b) { b.removeAttribute('aria-invalid'); });
    if (v.length < 6) return;
    if (st === 'error') {
      boxes.forEach(function (b) { b.setAttribute('aria-invalid', 'true'); });
      $('#code-e').hidden = false; return;
    }
    show('ok');
    setTimeout(function () { location.href = MF.url('home.html'); },
      MF.reduced ? 400 : 1200);
  }
  boxes.forEach(function (b, i) {
    b.addEventListener('input', function () {
      b.value = b.value.replace(/\D/g, '').slice(-1);
      if (b.value && boxes[i + 1]) boxes[i + 1].focus();
      check();
    });
    b.addEventListener('keydown', function (e) {
      if (e.key === 'Backspace' && !b.value && boxes[i - 1])
        boxes[i - 1].focus();
    });
    b.addEventListener('paste', function (e) {
      var t = (e.clipboardData.getData('text') || '').replace(/\D/g, '');
      if (!t) return; e.preventDefault();
      boxes.forEach(function (x, j) { x.value = t[j] || ''; }); check();
    });
  });
  $('#back').addEventListener('click', function () { show('f-mail'); });
  var step = MF.q.get('step');
  if (step === 'code' || st === 'error') {
    mail.value = 'noura@atelier-nakhla.example';
    $('#who').textContent = mail.value; show('f-code'); countdown();
    if (st === 'error') {
      '482917'.split('').forEach(function (d, i) { boxes[i].value = d; });
      check();
    } else {
      '48'.split('').forEach(function (d, i) { boxes[i].value = d; });
      boxes[2].focus();
    }
  }
  if (st === 'offline') { MF.offline(true); }
  if (st === 'invalid') {
    mail.value = 'noura@atelier'; $('#f-mail').requestSubmit();
  }
});
