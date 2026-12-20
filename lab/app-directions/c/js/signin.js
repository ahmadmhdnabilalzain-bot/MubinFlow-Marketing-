document.addEventListener('mfready', function () {
  var s1 = document.getElementById('s1'), s2 = document.getElementById('s2'),
    ok = document.getElementById('ok'), em = document.getElementById('em'),
    ins = s2.querySelectorAll('.code input');
  document.getElementById('mk').innerHTML = MF.MARK;
  MF.live(['live.team']);
  var q = new URLSearchParams(location.search).get('step');
  function go(a, b) { a.hidden = true; b.hidden = false; }
  s1.onsubmit = function (e) { e.preventDefault();
    document.getElementById('to').textContent = em.value || em.placeholder;
    go(s1, s2); ins[0].focus(); };
  document.getElementById('back').onclick = function () { go(s2, s1); };
  document.getElementById('resend').onclick = function () { MF.toast('sg.resent'); };
  ins.forEach(function (c, i) {
    c.oninput = function () { c.value = c.value.replace(/\D/g, '');
      c.classList.toggle('filled', !!c.value);
      if (c.value && ins[i + 1]) ins[i + 1].focus();
      if (Array.prototype.every.call(ins, function (x) { return x.value; }))
        setTimeout(function () { go(s2, ok); setTimeout(function () {
          location.href = 'home.html'; }, 2200); }, 300); };
    c.onkeydown = function (e) { if (e.key === 'Backspace' && !c.value &&
      ins[i - 1]) ins[i - 1].focus(); };
    c.onpaste = function (e) { var d = (e.clipboardData.getData('text') || '')
      .replace(/\D/g, '').slice(0, 6); if (!d) return; e.preventDefault();
      d.split('').forEach(function (ch, k) { ins[k].value = ch;
        ins[k].classList.add('filled'); }); ins[Math.min(d.length, 5)].focus();
      if (d.length === 6) ins[5].oninput(); };
  });
  if (q === 'code') { document.getElementById('to').textContent =
    em.placeholder; go(s1, s2);
    '482915'.split('').forEach(function (ch, k) { if (k < 4) {
      ins[k].value = ch; ins[k].classList.add('filled'); } }); }
});
