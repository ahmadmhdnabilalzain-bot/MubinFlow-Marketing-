MF.ready(function () {
  MF.shell('delivery'); MF.apply(document);
  var $ = MF.$, box = $('#content'), st = MF.state;
  var off = st === 'offline' || !navigator.onLine;
  var phase = ['preparing', 'downloading', 'done', 'error'].indexOf(st) > -1 ?
    st : 'ready';
  function pkg() {
    var inner;
    if (phase === 'preparing') {
      inner = '<div class="pk-h"><span class="tile ac">' + MF.icon('zip') +
        '</span><div class="grow"><b>' + MF.t('pk_prep') + '</b><small>' +
        MF.t('pk_prep_p') + '</small></div></div><div class="sk-s" ' +
        'aria-busy="true">' + MF.sk([{ h: 8, w: '100%' }]) + '</div>';
    } else if (phase === 'downloading') {
      inner = '<div class="pk-h"><span class="tile ac">' + MF.icon('zip') +
        '</span><div class="grow"><b>' + MF.t('pk_dl') + '</b><small ' +
        'class="num" id="pct">62%</small></div></div><div class="meter" ' +
        'style="--v:62%" role="progressbar" aria-valuenow="62" ' +
        'aria-valuemin="0" aria-valuemax="100" id="mt"><b></b></div>';
    } else if (phase === 'error') {
      inner = MF.block('error', 'alert', MF.t('pk_err'), MF.t('pk_err_p'),
        '<button class="btn btn-p" id="retry">' + MF.t('pk_retry') +
        '</button>');
    } else {
      var ok = phase === 'done';
      inner = '<div class="pk-h"><span class="tile ac">' +
        MF.icon(ok ? 'check' : 'zip') + '</span><div class="grow"><b>' +
        (ok ? MF.t('pk_ok') : '<span class="ltr">' + MF.t('pk_n') +
        '</span>') + '</b><small>' + (ok ? MF.t('pk_ok_p') : MF.t('pk_d')) +
        '</small></div></div>' + (off ? '<div class="banner bad">' +
        MF.icon('offline') + '<span class="grow"><b>' + MF.t('off_t') +
        '</b><br>' + MF.t('off_p') + '</span></div>' : '') +
        '<button class="btn ' + (ok ? 'btn-s' : 'btn-p') + ' btn-b" ' +
        'id="get"' + (off ? ' disabled' : '') + '>' + MF.icon('download') +
        MF.t(ok ? 'pk_again' : 'pk_get') + '</button>';
    }
    return '<section class="card now in" style="--i:1"><p class="t2 mute">' +
      MF.t('pk_k') + '</p>' + inner + '</section>';
  }
  function guide() {
    return '<section class="card in" style="--i:2"><p class="t2 mute">' +
      MF.t('gd_k') + '</p><div class="pk-h"><span class="tile">' +
      MF.icon('file') + '</span><div class="grow"><b class="ltr">' +
      MF.t('gd_n') + '</b><small>' + MF.t('gd_d') + '</small></div></div>' +
      '<button class="btn btn-s btn-b"' + (off ? ' disabled' : '') + '>' +
      MF.icon('download') + MF.t('gd_get') + '</button></section>';
  }
  function next() {
    return '<section class="card in" style="--i:3"><h2 class="t4 hh">' +
      MF.t('nx_k') + '</h2><ol class="steps2">' + [1, 2, 3].map(function (n) {
        return '<li><span class="num2 num">' + MF.n(n) + '</span><div><b>' +
          MF.t('n' + n) + '</b><small>' + MF.t('n' + n + 'p') +
          '</small></div></li>';
      }).join('') + '</ol><button class="btn btn-s btn-b" id="live">' +
      MF.t('live_btn') + '</button></section>';
  }
  function draw() {
    box.innerHTML = '<div class="col">' + pkg() + guide() + '</div>' +
      '<div class="col">' + next() + '</div>';
    var g = $('#get');
    if (g) g.addEventListener('click', function () {
      phase = 'preparing'; draw();
      setTimeout(function () { phase = 'downloading'; draw(); tick(0); },
        MF.reduced ? 100 : 1200);
    });
    var r = $('#retry');
    if (r) r.addEventListener('click', function () { phase = 'ready'; draw(); });
    $('#live').addEventListener('click', function () {
      MF.sheet({ title: MF.t('sh_t'), text: MF.t('sh_p'), actions: [
        { label: MF.t('sh_no'), cls: 'btn-s' },
        { label: MF.t('sh_yes'), cls: 'btn-p', fn: function () {
          var b = $('#live'); b.textContent = MF.t('live_ok');
          b.disabled = true; MF.toast(MF.t('live_toast'));
        } }] });
    });
  }
  function tick(p) {
    if (phase !== 'downloading') return;
    p = Math.min(100, p + 20);
    var m = $('#mt'); if (!m) return;
    m.style.setProperty('--v', p + '%');
    $('#pct').textContent = MF.n(p) + '%';
    if (p >= 100) { phase = 'done'; setTimeout(draw, 300); return; }
    setTimeout(function () { tick(p); }, MF.reduced ? 50 : 500);
  }
  if (st === 'loading') {
    box.innerHTML = '<div class="card" aria-busy="true">' + MF.sk([
      { h: 24, w: '40%' }, { h: 40 }, { h: 48 }]) + '</div>';
  } else if (st === 'empty') {
    box.innerHTML = '<div class="card">' + MF.block('empty', 'download',
      MF.t('em_t'), MF.t('em_p'), '<a class="btn btn-p" href="' +
      MF.url('job.html') + '">' + MF.t('em_go') + '</a>') + '</div>';
  } else draw();
});
