/* Payment: ready, opening checkout, waiting, confirmed, failed. No amounts. */
document.addEventListener('mfready', function () {
  var I = [['work', 'py.i1'], ['star', 'py.i2'], ['image', 'py.i3'], ['globe', 'py.i4'], ['send', 'py.i5']];
  var st = MF.qs.get('pay') || 'ready', timers = [];
  function items() { document.getElementById('items').innerHTML = I.map(function (x) {
    return '<div><span class="ico">' + MF.icon(x[0]) + '</span><span class="grow"><b class="w5">' +
      MF.t(x[1]) + '</b><span class="t2 muted">' + MF.t(x[1] + 'd') + '</span></span></div>'; }).join(''); }
  function steps(n) { document.getElementById('steps').innerHTML = ['py.s1', 'py.s2', 'py.s3'].map(
    function (k, i) { var c = i < n ? 'done' : i === n ? 'on' : '';
      return '<li class="' + c + '"><span class="n">' + (i < n ? MF.icon('check') : i + 1) +
        '</span><span>' + MF.t(k) + '</span></li>'; }).join(''); }
  var VIEW = {
    ready: [0, 'lock', 'py.pay', 'py.sub'], opening: [1, 'lock', 'py.opening', 'py.waitD'],
    waiting: [1, 'refresh', 'py.wait', 'py.waitD'], confirmed: [2, 'check', 'py.ok', 'py.okD'],
    failed: [1, 'alert', 'py.fail', 'py.failD']
  };
  function render() { var v = VIEW[st], n = v[0], fig = document.getElementById('fig');
    steps(st === 'confirmed' ? 3 : n);
    var skel = st === 'opening' || st === 'waiting';
    document.getElementById('stat').className = 'stat' + (st === 'failed' ? ' err' : '');
    document.getElementById('stat').innerHTML = MF.icon(v[1]) + '<h2 class="t4">' + MF.t(st === 'ready' ? 'py.pay' : v[2]) +
      '</h2>' + (skel ? '<div class="sk" style="height:16px;width:80%"></div>' : '') +
      '<p class="muted t2">' + MF.t(v[3]) + '</p>';
    var label = { ready: 'py.pay', failed: 'py.retry', confirmed: 'py.receipt' }[st];
    var btn = label ? '<button class="btn ' + (st === 'confirmed' ? 'btn-line' : 'btn-pri') +
      '" data-go>' + (st === 'confirmed' ? MF.icon('download', 's') : '') + '<span>' + MF.t(label) +
      '</span></button>' : '<button class="btn btn-pri" disabled><span>' + MF.t(v[2]) + '</span></button>';
    document.getElementById('acts').innerHTML = btn; document.getElementById('dock').innerHTML = btn;
    document.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = go; });
    if (st === 'confirmed') fig.setAttribute('data-ok', '1');
  }
  function go() { if (st === 'confirmed') { MF.toast('py.toastOk'); return; }
    st = 'opening'; render(); timers.push(setTimeout(function () { st = 'waiting'; render();
      timers.push(setTimeout(function () { st = 'confirmed'; render(); MF.toast('py.toastOk'); },
      MF.reduce ? 300 : 1800)); }, MF.reduce ? 200 : 1000)); }
  function all() { items(); render(); }
  all(); document.addEventListener('langchange', all);
});
