(function () {
  var art = document.getElementById('art');
  art.innerHTML = conceptPage(3);
  var code = document.getElementById('code');
  for (var i = 0; i < 6; i++) {
    code.insertAdjacentHTML('beforeend', '<input inputmode="numeric" '
      + 'maxlength="1" aria-label="' + (i + 1) + '/6">');
  }
  var ins = code.querySelectorAll('input');
  ins.forEach(function (n, i) {
    n.addEventListener('input', function () {
      if (n.value && ins[i + 1]) ins[i + 1].focus();
    });
    n.addEventListener('keydown', function (e) {
      if (e.key === 'Backspace' && !n.value && ins[i - 1]) ins[i - 1].focus();
    });
  });
  var f1 = document.getElementById('f1'), f2 = document.getElementById('f2');
  function show(a, b) {
    a.classList.remove('on'); b.classList.add('on');
  }
  f1.addEventListener('submit', function (e) {
    e.preventDefault(); show(f1, f2); ins[0].focus();
  });
  document.getElementById('back').onclick = function () { show(f2, f1); };
  f2.addEventListener('submit', function (e) {
    e.preventDefault();
    location.href = 'home.html?lang=' + LANG;
  });
  var p = new URLSearchParams(location.search);
  if (p.get('step') === 'code') {
    show(f1, f2);
    '482913'.split('').forEach(function (c, i) { ins[i].value = c; });
  }
  initPage();
})();
