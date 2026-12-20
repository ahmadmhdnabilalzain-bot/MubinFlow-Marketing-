document.addEventListener('mfready', function () {
  MF.live(['live.cdon', 'live.copy']);
  var W = [['L', 'ل', 'tm.cd', 1], ['S', 'س', 'tm.cp', 1], ['A', 'ع', 'tm.ad', 0],
    ['Y', 'ي', 'tm.fe', 0]], N = ['tm.cd', 'tm.cp', 'tm.ad', 'tm.fe'], cur = 0;
  var extra = [];
  var box = document.getElementById('msgs'), txt = document.getElementById('txt');
  function ar() { return MF.lang() === 'ar'; }
  function ppl() {
    document.getElementById('ppl').innerHTML = W.map(function (w, i) {
      return '<button data-i="' + i + '" aria-current="' + (i === cur) + '">' +
        '<span class="oct" style="--sz:40px">' + (ar() ? w[1] : w[0]) + '</span>' +
        '<span class="meta"><b>' + MF.t(w[2] + 'N') + '</b><span>' + MF.t('ms.p' +
        i) + '</span></span>' + (w[3] && i ? '<i class="un"></i>' : '') +
        '</button>'; }).join('');
    document.querySelectorAll('#ppl button').forEach(function (b) {
      b.onclick = function () { cur = +b.dataset.i; extra = []; all(); }; });
    var w = W[cur];
    document.getElementById('av').textContent = ar() ? w[1] : w[0];
    document.getElementById('who').textContent = MF.t(w[2] + 'N');
    document.getElementById('role').textContent = MF.t(w[2]);
  }
  function bubble(txt, me, time) { return '<div class="m' + (me ? ' me' : '') +
    '"><span>' + txt + '</span><small>' + time + '</small></div>'; }
  function msgs() {
    var h = '';
    if (cur === 0) {
      h += bubble(MF.t('ms.m1'), 0, '10:12') + bubble(MF.t('ms.m2'), 1, '10:20') +
        bubble(MF.t('ms.m3'), 0, '10:24').replace('</div>', '<div class="file">' +
        MF.icon('clip') + '<span><b>' + MF.t('ms.file') + '</b><br><small>' +
        'PDF · 6 MB</small></span></div></div>');
    } else h += bubble(MF.t('ms.h' + cur), 0, '09:40');
    extra.forEach(function (e) { h += e; });
    box.innerHTML = h; box.scrollTop = box.scrollHeight;
  }
  function all() { ppl(); msgs(); }
  document.getElementById('form').onsubmit = function (e) { e.preventDefault();
    var v = txt.value.trim(); if (!v) return; txt.value = '';
    extra.push(bubble(v.replace(/</g, '&lt;'), 1, MF.t('ms.now'))); msgs();
    box.insertAdjacentHTML('beforeend', '<div class="typing" id="ty"><i></i>' +
      '<i></i><i></i></div>'); box.scrollTop = box.scrollHeight;
    setTimeout(function () { var ty = document.getElementById('ty');
      if (ty) ty.remove(); extra.push(bubble(MF.t('ms.reply'), 0, MF.t('ms.now')));
      msgs(); }, MF.reduce ? 300 : 1800); };
  all(); document.addEventListener('langchange', all);
});
