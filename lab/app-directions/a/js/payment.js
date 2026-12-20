MF.ready(function () {
  MF.shell('payment'); MF.apply(document);
  var $ = MF.$, box = $('#content'), st = MF.state, result = 'ok';
  var off = st === 'offline' || !navigator.onLine;
  function summary() {
    return '<section class="card in"><p class="t2 mute">' + MF.t('sum_k') +
      '</p><div class="sum"><span class="tile ac">' + MF.icon('globe') +
      '</span><h2 class="t4">' + MF.t('sum_t') + '</h2></div>' +
      '<p class="t2 w5">' + MF.t('sum_inc') + '</p><ul class="inc">' +
      [1, 2, 3, 4, 5].map(function (n) {
        return '<li>' + MF.icon('check', 'i16') + '<span>' +
          MF.t('inc' + n) + '</span></li>';
      }).join('') + '</ul><div class="price"><div><div class="t2 mute">' +
      MF.t('price_k') + '</div><div class="t1 dim">' + MF.t('price_n') +
      '</div></div><i class="sk still r" style="--h:40px;--w:96px" ' +
      'role="img" aria-label="' + MF.t('price_k') + '"></i></div></section>';
  }
  function ready() {
    return '<section class="card now in" style="--i:1"><div class="pay-h">' +
      '<span class="tile ac">' + MF.icon('lock') + '</span><h2 class="t4">' +
      MF.t('pay_k') + '</h2></div><p class="mute">' + MF.t('pay_p') +
      '</p></section>' +
      (off ? '<div class="banner bad">' + MF.icon('offline') + '<span>' +
      MF.t('r_off') + '</span></div>' : '') +
      '<div class="bar card"><div class="grow help">' + MF.t('pay_note') +
      '</div><button class="btn btn-p" id="pay"' + (off ? ' disabled' : '') +
      '>' + MF.icon('lock', 'i16') + MF.t('pay_btn') + '</button></div>';
  }
  function res(kind, ico, cls) {
    return '<section class="card in ' + (kind === 'ok' ? 'now' : '') +
      '" style="--i:1" aria-live="polite">' + MF.block(cls, ico,
      MF.t('r_' + kind + '_t'), MF.t('r_' + kind + '_p'),
      '<button class="btn btn-p" id="again">' + MF.t('r_' + kind + '_go') +
      '</button>') + '</section>';
  }
  function concept() { location.href = MF.url('concepts.html'); }
  function processing() {
    $('#right').classList.add('res');
    $('#right').innerHTML = '<section class="card in" aria-busy="true">' +
      '<div class="pay-h"><span class="tile ac">' + MF.icon('lock') +
      '</span><div><h2 class="t4">' + MF.t('r_pro_t') + '</h2><p class="mute ' +
      't2">' + MF.t('r_pro_p') + '</p></div></div><div class="sk-s">' +
      MF.sk([{ h: 16, w: '70%' }, { h: 16, w: '50%' }, { h: 48 }]) +
      '</div></section>';
    setTimeout(function () { show(result); }, MF.reduced ? 100 : 1400);
  }
  function show(k) {
    var m = { ok: ['check', 'empty'], act: ['shield', 'empty'],
      dec: ['alert', 'error'], can: ['close', 'empty'] }[k];
    $('#right').innerHTML = res(k, m[0], m[1]);
    $('#right').classList.add('res');
    $('#again').addEventListener('click', function () {
      if (k === 'ok') return concept();
      if (k === 'act') { result = 'ok'; return processing(); }
      pay();
    });
  }
  function pay() {
    $('#right').classList.remove('res');
    $('#right').innerHTML = ready();
    var b = $('#pay'); if (!b) return;
    b.addEventListener('click', function () {
      b.classList.add('busy');
      setTimeout(processing, MF.reduced ? 0 : 300);
    });
  }
  if (st === 'loading') {
    box.innerHTML = '<div class="card" aria-busy="true">' + MF.sk([
      { h: 24, w: '50%' }, { h: 16 }, { h: 16 }, { h: 16 }, { h: 48 }]) +
      '</div>';
    return;
  }
  box.innerHTML = summary() + '<div id="right" class="rt"></div>';
  if (['ok', 'act', 'dec', 'can'].indexOf(st) > -1) { result = st; show(st); }
  else if (st === 'processing') processing();
  else pay();
  var sims = [['ok', 'sim_ok'], ['act', 'sim_act'], ['dec', 'sim_dec'],
    ['can', 'sim_can']];
  $('#proto').innerHTML = MF.t('proto') + '<span class="sims">' +
    sims.map(function (s) {
      return '<button class="chip chip-btn" data-r="' + s[0] +
        '" aria-pressed="' + (s[0] === result) + '">' + MF.t(s[1]) +
        '</button>';
    }).join('') + '</span>';
  MF.$$('[data-r]').forEach(function (c) {
    c.addEventListener('click', function () {
      result = c.dataset.r;
      MF.$$('[data-r]').forEach(function (x) {
        x.setAttribute('aria-pressed', x === c);
      });
      pay();
    });
  });
});
