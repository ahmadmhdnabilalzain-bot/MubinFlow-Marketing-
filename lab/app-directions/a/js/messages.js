MF.ready(function () {
  MF.shell('msg'); MF.apply(document);
  var $ = MF.$, root = $('#msgs'), log = $('#log');
  $('#bk').innerHTML = MF.icon('back', 'flip');
  $('#ch-i').innerHTML = MF.icon('chat');
  $('#att').innerHTML = MF.icon('clip');
  $('#sendb').innerHTML = MF.icon('send', 'flip') +
    '<span class="sr">' + MF.t('m_send') + '</span>';
  var icons = ['globe', 'star', 'quote'];
  $('#tlist').innerHTML = [1, 2, 3].map(function (n) {
    return '<li><button class="th' + (n === 1 ? ' on' : '') + '" ' +
      'data-n="' + n + '"><span class="ev-i">' + MF.icon(icons[n - 1]) +
      '</span><span class="tt"><b>' + MF.t('t' + n) + '</b><small>' +
      MF.t('p' + n) + '</small></span><span class="k">' +
      MF.t('tm' + n) + '</span>' + (n === 1 ? '<i class="dot"></i>' : '') +
      '</button></li>';
  }).join('');
  MF.$$('.th').forEach(function (b) {
    b.addEventListener('click', function () { root.dataset.view = 'thread'; });
  });
  $('#bk').addEventListener('click', function () {
    root.dataset.view = 'list';
  });
  function ev(txt, link) {
    return '<div class="evt">' + MF.icon(link ? 'flag' : 'star') +
      '<span>' + txt + '</span>' + (link ? '<a class="btn btn-ghost" href="' +
      MF.url('job.html') + '">' + MF.t('ev_open') + MF.icon('arrow', 'flip') +
      '</a>' : '') + '</div>';
  }
  function msg(seat, txt, time, me) {
    var who = me ? '' : '<b>' + MF.seatName(seat) + '</b>';
    return '<div class="m ' + (me ? 'mine' : '') + '">' + (me ? '' :
      '<span class="ev-i">' + MF.icon(MF.seat(seat)) + '</span>') +
      '<div class="bub">' + who + '<p>' + txt + '</p><time class="k">' +
      time + '</time></div></div>';
  }
  log.innerHTML = ev(MF.t('ev1')) + msg('am', MF.t('g1'), MF.t('tt1')) +
    msg('cd', MF.t('g2'), MF.t('tt2')) + msg('', MF.t('g3'), MF.t('tt3'), 1) +
    msg('am', MF.t('g4'), MF.t('tt4')) + ev(MF.t('ev2'), 1) +
    msg('am', MF.t('g5'), MF.t('tt5'));
  Array.prototype.forEach.call(log.children, function (c, i) {
    c.style.setProperty('--i', i); c.classList.add('rise');
  });
  function typing() {
    log.insertAdjacentHTML('beforeend', '<div class="m" id="ty"><span ' +
      'class="ev-i">' + MF.icon('chat') + '</span><div class="bub">' +
      '<b>' + MF.seatName('am') + '</b><p class="dots"><i></i><i></i><i>' +
      '</i><span class="sr">' + MF.t('typing') + '</span></p></div></div>');
    log.scrollTop = log.scrollHeight;
  }
  var txt = $('#txt'), sb = $('#sendb');
  txt.addEventListener('input', function () {
    sb.disabled = !txt.value.trim();
  });
  $('#comp').addEventListener('submit', function (e) {
    e.preventDefault(); var v = txt.value.trim(); if (!v) return;
    var d = document.createElement('div');
    d.textContent = v;
    log.insertAdjacentHTML('beforeend', msg('', d.innerHTML, MF.n('10:12'), 1));
    log.lastElementChild.classList.add('rise');
    txt.value = ''; sb.disabled = true; log.scrollTop = log.scrollHeight;
    setTimeout(typing, MF.reduced ? 0 : 500);
    setTimeout(function () {
      var t = $('#ty'); if (t) t.remove();
      log.insertAdjacentHTML('beforeend', msg('am', MF.t('rep1'),
        MF.n('10:12')));
      log.lastElementChild.classList.add('rise');
      log.scrollTop = log.scrollHeight;
    }, MF.reduced ? 100 : 2400);
  });
  if (new URLSearchParams(location.search).get('typing')) typing();
  log.scrollTop = log.scrollHeight;
});
