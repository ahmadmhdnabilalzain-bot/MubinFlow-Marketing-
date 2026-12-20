MF.ready(function () {
  MF.shell('home'); MF.apply(document);
  MF.spine(MF.$('#spine'), 1, .55, true);
  MF.$('#cta').href = MF.url('concepts.html');
  MF.$('#cta').insertAdjacentHTML('beforeend', MF.icon('arrow', 'flip'));
  MF.$('#thumbs').innerHTML = [1, 2, 3, 4, 5].map(function (n) {
    return '<a class="th' + (n === 3 ? ' fav' : '') + '" href="' +
      MF.url('concepts.html', '&c=' + n) + '" aria-label="' +
      MF.concepts[n - 1] + '"><span class="n k">' + MF.n(n) + '</span>' +
      MF.art(n, 1) + '</a>';
  }).join('');
  var team = [['cd', 1], ['ad', 1], ['cw', 1], ['le', 1], ['fe', 0],
    ['qa', 0], ['seo', 0], ['am', 1]];
  MF.$('#team').innerHTML = team.map(function (t) {
    return '<li class="' + (t[1] ? 'on' : '') + '"><span class="ev-i">' +
      MF.icon(MF.seat(t[0])) + '</span><span><b>' + MF.seatName(t[0]) +
      '</b><small>' + MF.t('w_' + t[0]) + '</small></span></li>';
  }).join('');
  var feed = [
    { s: 'cd', txt: MF.t('e1'), when: MF.t('t0'), now: 1 },
    { s: 'cw', txt: MF.t('e2'), when: MF.t('t1') },
    { s: 'le', txt: MF.t('e3'), when: MF.t('t2') },
    { s: 'ad', txt: MF.t('e4'), when: MF.t('t3') },
    { s: 'am', txt: MF.t('e5'), when: MF.t('t4') }];
  var ul = MF.$('#stream');
  MF.stream(ul, feed);
  var more = [['fe', 'l1'], ['seo', 'l2'], ['cd', 'l3']], k = 0;
  setInterval(function () {
    if (k >= more.length || document.hidden) return;
    MF.push(ul, { s: more[k][0], txt: MF.t(more[k][1]),
      when: MF.t('t0'), now: 1 }, 7);
    k++;
  }, 7000);
});
