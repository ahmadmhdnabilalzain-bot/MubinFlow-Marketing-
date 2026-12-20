/* Delivery: ready, preparing, downloading, downloaded. */
document.addEventListener('mfready', function () {
  var F = [['star', 'dl.f1', ['SVG', 'PNG', 'PDF'], 1], ['work', 'dl.f2', ['PDF', 'ZIP'], 1],
    ['image', 'dl.f3', ['PNG', 'MP4'], 1], ['globe', 'dl.f4', ['PDF'], 0]];
  var done = {}, busy = {};
  var box = document.getElementById('files');
  function draw() { box.innerHTML = F.map(function (f, i) {
    var st = done[i] ? 'done' : busy[i] ? 'busy' : f[3] ? 'ready' : 'prep';
    var btn = st === 'ready' ? '<button class="btn btn-pri" data-d="' + i + '">' + MF.icon('download', 's') +
      '<span>' + MF.t('dl.get') + '</span></button>' : st === 'busy' ? '<button class="btn btn-line" disabled>' +
      MF.t('dl.getting') + '</button>' : st === 'done' ? '<span class="chip ok">' + MF.icon('check', 'xs') +
      MF.t('dl.done') + '</span>' : '<span class="chip">' + MF.t('dl.prep') + '</span>';
    var sub = st === 'busy' ? '<span class="dl-prog"><i style="width:' + busy[i] + '%"></i></span>' :
      st === 'prep' ? '<span class="sk" style="height:12px;width:60%"></span>' :
      '<span class="t2 muted">' + f[2].join(' · ') + '</span>';
    return '<div><span class="ico">' + MF.icon(f[0]) + '</span><span class="grow"><b class="w5">' +
      MF.t(f[1]) + '</b><span class="t2 muted">' + MF.t(f[1] + 'd') + '</span>' + sub + '</span>' + btn + '</div>';
  }).join('');
    box.querySelectorAll('[data-d]').forEach(function (b) { b.onclick = function () { get(+b.dataset.d); }; }); }
  function get(i) { busy[i] = 10; draw(); var t = setInterval(function () { busy[i] += 30;
    if (busy[i] >= 100) { clearInterval(t); delete busy[i]; done[i] = 1; MF.toast('dl.toast'); }
    draw(); }, MF.reduce ? 50 : 220); }
  document.getElementById('dlall').onclick = function () { F.forEach(function (f, i) {
    if (f[3] && !done[i] && !busy[i]) get(i); }); };
  if (MF.qs.get('state') === 'downloaded') { done = { 0: 1, 1: 1 }; }
  draw(); document.addEventListener('langchange', draw);
});
