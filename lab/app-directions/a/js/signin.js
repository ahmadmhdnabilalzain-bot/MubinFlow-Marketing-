MF.ready(function () {
  var $ = MF.$, here = 'signin.html';
  $('#lang').innerHTML = ['en', 'ar'].map(function (l) {
    return '<a href="' + here + '?lang=' + l + location.search
      .replace(/[?&](lang|step)=\w+/g, '') + '" lang="' + l + '"' +
      (l === MF.lang ? ' aria-current="true"' : '') + '>' +
      (l === 'en' ? 'English' : 'العربية') + '</a>';
  }).join('');
  $('#arr').innerHTML = MF.icon('arrow', 'flip');
  $('#lk').innerHTML = MF.icon('lock');
  $('#back').innerHTML = MF.icon('back', 'flip') + '<span data-i="back"></span>';
  var order = ['cd', 'cw', 'ad', 'fe', 'qa', 'le', 'seo', 'am'];
  $('#seats').innerHTML = order.map(function (s, i) {
    return '<span class="seat" style="--a:' + (i * 45) + 'deg" ' +
      'title="' + MF.seatName(s) + '"><i>' + MF.icon(MF.seat(s)) +
      '</i></span>';
  }).join('');
  var otp = $('#otp');
  for (var i = 0; i < 6; i++)
    otp.insertAdjacentHTML('beforeend', '<input inputmode="numeric" ' +
      'maxlength="1" autocomplete="one-time-code" aria-label="' + (i + 1) + '">');
  var boxes = MF.$$('input', otp);
  MF.apply(document);
  function show(id) {
    ['f-mail', 'f-code', 'ok'].forEach(function (x) {
      var e = $('#' + x); e.hidden = x !== id;
      if (x === id) e.classList.add('rise');
    });
  }
  $('#f-mail').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('#mail').value.trim();
    if (!/^\S+@\S+\.\S+$/.test(v)) { $('#err').hidden = false; return; }
    $('#err').hidden = true; $('#who').textContent = v;
    show('f-code'); boxes[0].focus();
  });
  function check() {
    var v = boxes.map(function (b) { return b.value; }).join('');
    if (v.length === 6) {
      otp.classList.add('done'); show('ok');
      setTimeout(function () { location.href = MF.url('home.html'); },
        MF.reduced ? 600 : 1500);
    }
  }
  boxes.forEach(function (b, i) {
    b.addEventListener('input', function () {
      b.value = b.value.replace(/\D/g, '').slice(-1);
      b.classList.toggle('f', !!b.value);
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
      boxes.forEach(function (x, j) {
        x.value = t[j] || ''; x.classList.toggle('f', !!x.value);
      }); check();
    });
  });
  $('#back').addEventListener('click', function () { show('f-mail'); });
  $('#again').addEventListener('click', function () {
    boxes.forEach(function (b) {
      b.value = ''; b.classList.remove('f');
    }); boxes[0].focus();
  });
  if (new URLSearchParams(location.search).get('step') === 'code') {
    $('#mail').value = 'noura@atelier-nakhla.example';
    show('f-code');
    '48'.split('').forEach(function (d, i) { boxes[i].value = d;
      boxes[i].classList.add('f');
    });
    boxes[2].focus();
  }
});
