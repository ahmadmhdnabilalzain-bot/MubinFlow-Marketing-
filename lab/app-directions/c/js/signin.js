document.addEventListener('mfready', function () {
  var s1 = document.getElementById('s1'), s2 = document.getElementById('s2'),
    ok = document.getElementById('ok'), em = document.getElementById('em'),
    ins = s2.querySelectorAll('.code input'), code = s2.querySelector('.code'),
    q = MF.qs.get('step');
  document.getElementById('mk').innerHTML = MF.MARK;
  MF.live(['live.team']);
  function go(a, b) { a.hidden = true; b.hidden = false; }
  s1.onsubmit = function (e) { e.preventDefault();
    var v = em.value.trim(), bad = !/^\S+@\S+\.\S+$/.test(v);
    em.setAttribute('aria-invalid', bad); document.getElementById('emerr').hidden = !bad;
    if (bad) { em.focus(); return; }
    document.getElementById('to').textContent = v; go(s1, s2); ins[0].focus(); };
  document.getElementById('back').onclick = function () { go(s2, s1); };
  document.getElementById('resend').onclick = function () { MF.toast('sg.resent'); };
  function check() { var v = Array.prototype.map.call(ins, function (x) { return x.value; }).join('');
    if (v.length < 6) return;
    if (v === '000000') { code.classList.add('bad');
      document.getElementById('cerr').hidden = false; return; }
    go(s2, ok); setTimeout(function () { location.href = 'home.html'; }, 1800); }
  ins.forEach(function (c, i) {
    c.oninput = function () { c.value = c.value.replace(/\D/g, ''); code.classList.remove('bad');
      document.getElementById('cerr').hidden = true; c.classList.toggle('filled', !!c.value);
      if (c.value && ins[i + 1]) ins[i + 1].focus(); check(); };
    c.onkeydown = function (e) { if (e.key === 'Backspace' && !c.value && ins[i - 1]) ins[i - 1].focus(); };
    c.onpaste = function (e) { var d = (e.clipboardData.getData('text') || '')
      .replace(/\D/g, '').slice(0, 6); if (!d) return; e.preventDefault();
      d.split('').forEach(function (ch, k) { ins[k].value = ch; ins[k].classList.add('filled'); });
      ins[Math.min(d.length, 5)].focus(); check(); }; });
  if (q === 'code') { document.getElementById('to').textContent = 'maryam@noor-atelier.example';
    go(s1, s2); '48291'.split('').forEach(function (ch, k) { ins[k].value = ch;
      ins[k].classList.add('filled'); }); }
  if (q === 'bad') { document.getElementById('to').textContent = 'maryam@noor-atelier.example';
    go(s1, s2); '00000'.split('').forEach(function (ch, k) { ins[k].value = ch;
      ins[k].classList.add('filled'); }); ins[5].value = '0'; ins[5].oninput(); }
});
