MF.ready(function () {
  MF.shell('progress'); MF.apply(document);
  var $ = MF.$, box = $('#content'), st = MF.state;
  var off = st === 'offline' || !navigator.onLine;
  $('#upd').textContent = MF.t(off ? 'g_upd_off' : 'g_upd');
  var pages = [['pg1', 'fe', 'done', 100], ['pg2', 'fe', 'doing', 60],
    ['pg3', 'fe', 'doing', 30], ['pg4', 'fe', 'wait', 0],
    ['pg5', 'le', 'wait', 0]];
  function chip(s) {
    var c = s === 'done' ? '' : s === 'doing' ? 'ac' : '';
    var i = s === 'done' ? MF.icon('check', 'i16') : s === 'doing' ?
      '<i class="dot"></i>' : '';
    return '<span class="chip ' + c + '">' + i + MF.t('s_' + s) + '</span>';
  }
  function rows() {
    return pages.map(function (p) {
      return '<li class="row2"><span class="tile' + (p[2] === 'doing' ?
        ' ac' : '') + '">' + MF.icon(p[2] === 'done' ? 'check' : 'file') +
        '</span><div class="grow"><b>' + MF.t(p[0]) + '</b><small>' +
        MF.seatName(p[1]) + '</small>' + (p[2] === 'doing' ?
        '<div class="meter" style="--v:' + p[3] + '%"><b></b></div>' : '') +
        '</div>' + chip(p[2]) + '</li>';
    }).join('');
  }
  function nexts() {
    return [['nx1', 'pen'], ['nx2', 'eye'], ['nx3', 'download']].map(
      function (n) {
        return '<li class="row2"><span class="tile">' + MF.icon(n[1]) +
          '</span><div class="grow"><b>' + MF.t(n[0]) + '</b><small>' +
          MF.t(n[0] + 'p') + '</small></div></li>';
      }).join('');
  }
  function full() {
    box.innerHTML = '<div class="col"><section class="card now in" ' +
      'style="--i:1"><div class="card-h"><span class="t2 w5">' +
      MF.t('ord') + '</span><span class="chip">' + MF.icon('calendar', 'i16') +
      MF.t('eta') + '</span></div><ol id="spine"></ol>' +
      '<div class="nowrow"><span class="tile ac">' +
      MF.icon(MF.seat('fe')) + '</span><div><div class="t1 ac">' +
      MF.t('g_now_k') + '</div><div class="t2">' + MF.t('g_now') +
      '</div></div></div></section>' +
      '<section class="card in" style="--i:2"><h2 class="t4 hh">' +
      MF.t('g_pages') + '</h2><ul class="list2">' + rows() + '</ul></section>' +
      '<section class="card in" style="--i:3"><h2 class="t4 hh">' +
      MF.t('g_next') + '</h2><ul class="list2">' + nexts() + '</ul>' +
      '<p class="help">' + MF.t('g_notify') + '</p></section></div>' +
      '<div class="col"><section class="card in" style="--i:2">' +
      '<div class="card-h"><h2 class="t2 w5">' + MF.t('fl_k') + '</h2>' +
      '<span class="chip ac"><i class="dot"></i>' + MF.t('fl_live') +
      '</span></div><ul class="stream" id="stream" aria-live="polite">' +
      '</ul></section></div>';
    MF.spine($('#spine'), 3, .6, false);
    MF.stream($('#stream'), [
      { s: 'fe', txt: MF.t('g_now'), when: MF.t('t0'), now: 1 },
      { s: 'le', txt: MF.t('e3'), when: MF.t('t2') },
      { s: 'cd', txt: MF.t('e1'), when: MF.t('t3') },
      { s: 'am', txt: MF.t('b1'), when: MF.t('t4') }]);
  }
  if (st === 'loading') {
    box.innerHTML = '<div class="col" aria-busy="true"><div class="card">' +
      MF.sk([{ h: 24, w: '40%' }, { h: 24 }, { h: 56 }]) + '</div>' +
      '<div class="card">' + MF.sk([{ h: 24, w: '30%' }, { h: 56 }, { h: 56 },
      { h: 56 }]) + '</div></div>';
  } else if (st === 'empty') {
    box.className = '';
    box.innerHTML = '<div class="card">' + MF.block('empty', 'list',
      MF.t('em_t'), MF.t('em_p'), '<a class="btn btn-p" href="' +
      MF.url('concepts.html') + '">' + MF.t('em_go') + '</a>') + '</div>';
  } else if (st === 'error') {
    box.className = '';
    box.innerHTML = '<div class="card">' + MF.block('error', 'alert',
      MF.t('s_err_t'), MF.t('s_err_p'), MF.retry()) + '</div>';
    $('[data-retry]').addEventListener('click', function () {
      location.href = MF.url('progress.html');
    });
  } else full();
});
