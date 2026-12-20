/* Support: new request, tickets, answers. */
document.addEventListener('mfready', function () {
  var T = ['su.t1', 'su.t2', 'su.t3', 'su.t4'], topic = 0, sent = MF.qs.get('state') === 'sent';
  var TIX = [['SP-1042', 'su.k1', 'open'], ['SP-1031', 'su.k2', 'done'], ['SP-1018', 'su.k3', 'done']];
  function draw() {
    var tp = document.getElementById('topics'); if (!tp) return;
    tp.innerHTML = T.map(function (k, i) { return '<button type="button" class="chip" aria-pressed="' +
      (i === topic) + '" data-i="' + i + '">' + MF.t(k) + '</button>'; }).join('');
    tp.querySelectorAll('button').forEach(function (b) { b.onclick = function () { topic = +b.dataset.i; draw(); }; });
    document.getElementById('tix').innerHTML = TIX.map(function (x) {
      return '<div><span class="ico">' + MF.icon('mail') + '</span><span class="grow"><b class="w5">' +
        MF.t(x[1]) + '</b><span class="t2 muted">' + x[0] + '</span></span><span class="chip ' +
        (x[2] === 'open' ? 'acc' : 'ok') + '">' + MF.t('su.' + x[2]) + '</span></div>'; }).join('');
    document.getElementById('faq').innerHTML = [1, 2, 3].map(function (n) { return '<details><summary>' +
      MF.t('su.q' + n) + '</summary><p>' + MF.t('su.a' + n) + '</p></details>'; }).join('');
    var okb = document.getElementById('okb'); okb.hidden = !sent;
    if (sent) { document.getElementById('okt').textContent = MF.t('su.ok').replace('{ref}', 'SP-1043');
      MF.apply(okb); }
  }
  function submit(e) { if (e) e.preventDefault(); var m = document.getElementById('msg'), bad = !m.value.trim();
    m.setAttribute('aria-invalid', bad); document.getElementById('merr').hidden = !bad;
    if (bad) { m.focus(); return; } sent = true; m.value = ''; draw(); MF.toast('su.toast'); }
  document.getElementById('form').onsubmit = submit;
  document.getElementById('send2').onclick = submit;
  draw(); document.addEventListener('langchange', draw);
});
