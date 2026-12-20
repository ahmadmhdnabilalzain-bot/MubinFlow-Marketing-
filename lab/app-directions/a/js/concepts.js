MF.ready(function () {
  MF.shell('concepts'); MF.apply(document);
  var $ = MF.$, box = $('#content'), st = MF.state;
  var cur = +MF.q.get('c') || 3, chosen = st === 'chosen';
  var seatOf = ['ad', 'cw', 'cd', 'seo', 'fe'];
  var off = st === 'offline' || !navigator.onLine;
  function nm(n) { return MF.t('n' + n); }
  function fill(s, n) {
    return MF.t(s).replace(/\{n\}/g, MF.n(n)).replace('{name}', nm(n));
  }
  if (st === 'loading') {
    box.innerHTML = '<div aria-busy="true" class="sk-wrap">' + MF.sk([
      { h: 56, w: '100%' }, { h: 400, w: '100%' }]) + '</div>';
    return;
  }
  if (st === 'error') {
    box.innerHTML = '<div class="card">' + MF.block('error', 'alert',
      MF.t('er_t'), MF.t('er_p'), MF.retry()) + '</div>';
    $('[data-retry]').addEventListener('click', function () {
      location.href = MF.url('concepts.html');
    });
    return;
  }
  box.innerHTML = '<section class="stage-w in"><div class="note" ' +
    'id="note" aria-live="polite"></div><div class="frame"><div class=' +
    '"chrome"><i></i><i></i><i></i><span class="t1 dim">' +
    MF.t('c_scroll') + '</span></div><div class="stage" id="stage" ' +
    'tabindex="0"></div></div></section><aside class="side in" ' +
    'style="--i:1"><div class="list" id="list" role="radiogroup" ' +
    'aria-label="' + MF.t('c_list') + '"></div><div id="pick"></div></aside>';
  $('#list').innerHTML = [1, 2, 3, 4, 5].map(function (n) {
    return '<button class="opt" role="radio" data-n="' + n + '">' +
      '<span class="thumb">' + MF.art(n, 1) + '</span><span class="tx">' +
      '<b><span class="num ac">' + MF.n(n) + '</span>' + nm(n) + '</b>' +
      '<small>' + MF.t('m' + n) + '</small></span>' +
      (n === 3 ? '<span class="fav" title="' + MF.t('pickn') + '">' +
      MF.icon('star', 'i16') + '</span>' : '') + '</button>';
  }).join('');
  var opts = MF.$$('.opt'), stage = $('#stage');
  function sel(n, first) {
    cur = n;
    opts.forEach(function (o) {
      var on = +o.dataset.n === n, p = o.parentNode;
      o.setAttribute('aria-checked', on); o.classList.toggle('on', on);
      if (on && p.scrollWidth > p.clientWidth + 4) MF.center(o, p);
    });
    stage.innerHTML = MF.art(n); stage.scrollTop = 0;
    stage.classList.remove('swap'); void stage.offsetWidth;
    stage.classList.add('swap');
    var s = seatOf[n - 1];
    $('#note').innerHTML = '<span class="tile ac">' + MF.icon(MF.seat(s)) +
      '</span><p><b>' + MF.seatName(s) + '</b>' + MF.t('q' + n) + '</p>' +
      (n === 3 ? '<span class="chip ac">' + MF.icon('star', 'i16') +
      MF.t('pickn') + '</span>' : '');
    pick();
  }
  function pick() {
    if (chosen) return done();
    $('#pick').innerHTML = '<div class="bar card"><div class="grow">' +
      '<div class="t1 mute">' + fill('pk_k', cur) + '</div>' +
      (off ? '<div class="t2 dim">' + MF.t('off_hint') + '</div>' : '') +
      '</div><button class="btn btn-p" id="go"' + (off ? ' disabled' : '') +
      '>' + fill('pick', cur) + '</button></div>';
    $('#go').addEventListener('click', confirm);
  }
  function confirm() {
    MF.sheet({ title: fill('sh_t', cur), text: MF.t('sh_p'), actions: [
      { label: MF.t('sh_no'), cls: 'btn-s' },
      { label: fill('sh_yes', cur), cls: 'btn-p', fn: function () {
        chosen = true; done(); MF.toast(fill('ok_t', cur));
      } }] });
  }
  function done() {
    var ls = $('#list'); if (ls) ls.hidden = true;
    $('#pick').innerHTML = '<div class="card now in"><div class="ok-h">' +
      '<span class="tile ac">' + MF.icon('check') + '</span><div><div ' +
      'class="t4">' + fill('ok_t', cur) + '</div><p class="mute t2">' +
      MF.t('ok_p') + '</p></div></div><ul class="briefed">' +
      ['fe', 'cw', 'le', 'qa'].map(function (s, i) {
        return '<li class="in" style="--i:' + i + '"><span class="tile">' +
          MF.icon(MF.seat(s)) + '</span><span><b>' + MF.seatName(s) +
          '</b><small>' + MF.t('b_' + s) + '</small></span></li>';
      }).join('') + '</ul><a class="btn btn-p btn-b" href="' +
      MF.url('progress.html') + '">' + MF.t('ok_go') +
      MF.icon('arrow', 'flip') + '</a></div>';
  }
  opts.forEach(function (o) {
    o.addEventListener('click', function () { sel(+o.dataset.n); });
  });
  addEventListener('keydown', function (e) {
    if (/input|textarea/i.test(e.target.tagName)) return;
    var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return; if (MF.ar) d = -d;
    sel(((cur - 1 + d + 5) % 5) + 1);
  });
  sel(cur, true);
});
