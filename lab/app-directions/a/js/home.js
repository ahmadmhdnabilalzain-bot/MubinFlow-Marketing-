MF.ready(function () {
  MF.shell('home'); MF.apply(document);
  var $ = MF.$, box = $('#content'), st = MF.state;
  function feed() {
    return [
      { s: 'cd', txt: MF.t('e1'), when: MF.t('t0'), now: 1 },
      { s: 'cw', txt: MF.t('e2'), when: MF.t('t1') },
      { s: 'le', txt: MF.t('e3'), when: MF.t('t2') },
      { s: 'ad', txt: MF.t('e4'), when: MF.t('t3') },
      { s: 'am', txt: MF.t('e5'), when: MF.t('t4') }];
  }
  function skeleton() {
    var card = function (s) {
      return '<div class="card" aria-busy="true">' + MF.sk(s) + '</div>';
    };
    box.innerHTML = '<div class="col">' + card([{ h: 16, w: '40%' },
      { h: 32, w: '70%' }, { h: 48, w: '100%' }, { h: 48, w: '50%' }]) +
      card([{ h: 24, w: '100%' }, { h: 8, w: '100%' }, { h: 16, w: '60%' }]) +
      '</div><div class="col">' + card([{ h: 24, w: '40%' },
      { h: 56 }, { h: 56 }, { h: 56 }]) + '</div>';
    box.setAttribute('aria-label', MF.t('s_load'));
  }
  function thumbs() {
    return [1, 2, 3, 4, 5].map(function (n) {
      return '<a class="th' + (n === 3 ? ' fav' : '') + '" href="' +
        MF.url('concepts.html', '&c=' + n) + '" aria-label="' +
        MF.concepts[n - 1] + '"><span class="n t1 num">' + MF.n(n) +
        '</span>' + MF.art(n, 1) + '</a>';
    }).join('');
  }
  function team() {
    return [['cd', 1], ['ad', 1], ['cw', 1], ['le', 1], ['fe', 0],
      ['qa', 0], ['seo', 0], ['am', 1]].map(function (t) {
      return '<li class="' + (t[1] ? 'on' : '') + '"><span class="tile' +
        (t[1] ? ' ac' : '') + '">' + MF.icon(MF.seat(t[0])) +
        '</span><span><b>' + MF.seatName(t[0]) + '</b><small>' +
        MF.t('w_' + t[0]) + '</small></span></li>';
    }).join('');
  }
  function full() {
    box.innerHTML =
      '<div class="col"><section class="card now in" style="--i:1">' +
      '<p class="t1 ac">' + MF.t('nx_k') + '</p>' +
      '<h2 class="t5">' + MF.t('nx_h') + '</h2>' +
      '<p class="mute">' + MF.t('nx_p') + '</p>' +
      '<div class="thumbs">' + thumbs() + '</div>' +
      '<a class="btn btn-p" href="' + MF.url('concepts.html') + '">' +
      MF.t('nx_cta') + MF.icon('arrow', 'flip') + '</a></section>' +
      '<section class="card in" style="--i:2"><div class="card-h">' +
      '<span class="t2 w5">' + MF.t('ord') + '</span><span class="chip">' +
      MF.icon('calendar', 'i16') + MF.t('eta') + '</span></div>' +
      '<p class="t2 mute phone-only">' + MF.t('step_of')
        .replace('{a}', MF.n(3)).replace('{b}', MF.n(7)) + '</p>' +
      '<div class="meter phone-only" style="--v:' + (3 / 7 * 100) +
      '%"><b></b></div><ol id="spine" class="desk-only"></ol>' +
      '<a class="btn btn-g btn-sm phone-only vall" href="' +
      MF.url('progress.html') + '">' + MF.t('view_all') +
      MF.icon('arrow', 'i16 flip') + '</a>' +
      '</section>' +
      '<section class="card in" style="--i:3"><div class="card-h">' +
      '<h2 class="t2 w5">' + MF.t('team_k') + '</h2></div>' +
      '<ul class="team">' + team() + '</ul></section></div>' +
      '<div class="col"><section class="card in" style="--i:2">' +
      '<div class="card-h"><h2 class="t2 w5">' + MF.t('fl_k') + '</h2>' +
      '<span class="chip ac"><i class="dot"></i>' + MF.t('fl_live') +
      '</span></div><ul class="stream" id="stream" aria-live="polite">' +
      '</ul></section></div>';
    MF.spine($('#spine'), 2, .5, true);
    var ul = $('#stream'); MF.stream(ul, feed());
    var more = [['fe', 'l1'], ['seo', 'l2'], ['cd', 'l3']], k = 0;
    setInterval(function () {
      if (k >= more.length || document.hidden) return;
      MF.push(ul, { s: more[k][0], txt: MF.t(more[k][1]),
        when: MF.t('t0'), now: 1 }, 6);
      k++;
    }, 8000);
  }
  if (st === 'loading') skeleton();
  else if (st === 'empty') {
    box.className = '';
    box.innerHTML = '<div class="card">' + MF.block('empty', 'orders',
      MF.t('em_t'), MF.t('em_p'), '<a class="btn btn-p" href="#">' +
      MF.t('em_cta') + '</a>') + '</div>';
  } else if (st === 'error') {
    box.className = '';
    box.innerHTML = '<div class="card">' + MF.block('error', 'alert',
      MF.t('s_err_t'), MF.t('s_err_p'), MF.retry()) + '</div>';
  } else full();
  MF.$$('[data-retry]').forEach(function (b) {
    b.addEventListener('click', function () { location.href = MF.url('home.html'); });
  });
});
