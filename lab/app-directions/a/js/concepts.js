MF.ready(function () {
  MF.shell('job'); MF.apply(document);
  var $ = MF.$, cur = +(new URLSearchParams(location.search).get('c')) || 3;
  var seatOf = ['ad', 'cw', 'cd', 'seo', 'fe'];
  var back = $('#back');
  back.href = MF.url('home.html');
  back.innerHTML = MF.icon('back', 'flip') + '<span>' + MF.t('c_back') +
    '</span>';
  $('#list').innerHTML = [1, 2, 3, 4, 5].map(function (n) {
    return '<button class="opt" role="radio" data-n="' + n + '">' +
      '<span class="thumb">' + MF.art(n, 1) + '</span><span class="tx">' +
      '<b><span class="k num">' + MF.n(n) + '</span>' + MF.t('n' + n) +
      '</b><small>' + MF.t('m' + n) + '</small></span>' +
      (n === 3 ? '<span class="fav" title="' + MF.t('pickn') + '">' +
      MF.icon('star') + '</span>' : '') + '</button>';
  }).join('');
  var opts = MF.$$('.opt'), stage = $('#stage');
  function sel(n, first) {
    cur = n;
    opts.forEach(function (o) {
      var on = +o.dataset.n === n;
      o.setAttribute('aria-checked', on); o.classList.toggle('on', on);
      var p = o.parentNode;
      if (on && p.scrollWidth > p.clientWidth + 4) o.scrollIntoView({
        block: 'nearest', inline: 'center',
        behavior: first || MF.reduced ? 'auto' : 'smooth' });
    });
    stage.innerHTML = MF.art(n); stage.scrollTop = 0;
    stage.classList.remove('swap'); void stage.offsetWidth;
    stage.classList.add('swap');
    var s = seatOf[n - 1];
    $('#note').innerHTML = '<span class="ev-i">' + MF.icon(MF.seat(s)) +
      '</span><p><b>' + MF.seatName(s) + '</b>' + MF.t('q' + n) + '</p>' +
      (n === 3 ? '<span class="chip gold">' + MF.icon('star') +
      MF.t('pickn') + '</span>' : '');
    $('#pk-k').textContent = MF.t('pk_k').replace('{n}', MF.n(n)) + ' · ' +
      MF.t('n' + n);
    $('#hold-t').textContent = MF.t('hold').replace('{n}', MF.n(n));
  }
  opts.forEach(function (o) {
    o.addEventListener('click', function () { sel(+o.dataset.n); });
  });
  addEventListener('keydown', function (e) {
    if (!$('#lock').hidden || /input|textarea/i.test(e.target.tagName)) return;
    var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return; if (MF.ar) d = -d;
    sel(((cur - 1 + d + 5) % 5) + 1);
  });
  sel(cur, true);
  /* hold to choose */
  var hold = $('#hold'), t0, raf;
  function step(ts) {
    t0 = t0 || ts;
    var p = Math.min((ts - t0) / 900, 1);
    hold.style.setProperty('--p', p);
    if (p >= 1) return lock();
    raf = requestAnimationFrame(step);
  }
  function stop() {
    cancelAnimationFrame(raf); t0 = 0; hold.style.setProperty('--p', 0);
  }
  hold.addEventListener('pointerdown', function (e) {
    if (e.button) return; raf = requestAnimationFrame(step);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) {
    hold.addEventListener(ev, stop);
  });
  hold.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lock(); }
  });
  function lock() {
    var L = $('#lock'); L.hidden = false;
    $('#l-h').innerHTML = MF.t('l_h').replace('{n}', MF.n(cur));
    var st = ['fe', 'cw', 'le', 'qa'];
    $('#briefed').innerHTML = st.map(function (s, i) {
      return '<li style="--i:' + (i + 2) + '" class="rise"><span class="ev-i">' +
        MF.icon(MF.seat(s)) + '</span><span><b>' + MF.seatName(s) + '</b>' +
        '<small>' + MF.t('b_' + s) + '</small></span>' + MF.icon('check') +
        '</li>';
    }).join('');
    $('#go').href = MF.url('job.html');
    $('#go').insertAdjacentHTML('beforeend', MF.icon('arrow', 'flip'));
    $('#go').focus();
  }
  if (new URLSearchParams(location.search).get('lock')) lock();
});
