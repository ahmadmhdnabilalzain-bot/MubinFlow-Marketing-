MF.ready(function () {
  MF.noBanner = true; MF.shell('messages'); MF.apply(document);
  var $ = MF.$, root = $('#msgs'), conv = $('#conv'), st = MF.state;
  var off = st === 'offline' || !navigator.onLine, cur = 1;
  var icons = ['globe', 'star', 'quote'];
  $('#tlist').innerHTML = [1, 2, 3].map(function (n) {
    return '<li><button class="th" data-n="' + n + '" aria-pressed="' +
      (n === 1) + '"><span class="tile' + (n === 1 ? ' ac' : '') + '">' +
      MF.icon(icons[n - 1]) + '</span><span class="tt"><b>' + MF.t('t' + n) +
      '</b><small>' + MF.t('p' + n) + '</small></span><time class="t1 dim">' +
      MF.t('tm' + n) + '</time>' + (n === 1 ? '<i class="dot unread"></i>' :
      '') + '</button></li>';
  }).join('');
  MF.$$('.th').forEach(function (b) {
    b.addEventListener('click', function () {
      cur = +b.dataset.n;
      MF.$$('.th').forEach(function (x) {
        x.setAttribute('aria-pressed', x === b);
      });
      root.dataset.view = 'thread'; thread();
    });
  });
  function head() {
    return '<header class="ch"><button class="icon-btn bk" id="bk" ' +
      'aria-label="' + MF.t('m_back') + '">' + MF.icon('back', 'flip') +
      '</button><span class="tile ac">' + MF.icon(icons[cur - 1]) +
      '</span><div class="grow"><b>' + MF.t('t' + cur) + '</b>' +
      (cur === 1 ? '<small class="dim">' + MF.t('m_who') + '</small>' : '') +
      '</div></header>';
  }
  function ev(txt, link) {
    return '<div class="evt">' + MF.icon(link ? 'flag' : 'star', 'i16') +
      '<span>' + txt + '</span>' + (link ? '<a class="btn btn-s btn-sm" ' +
      'href="' + MF.url('job.html') + '">' + MF.t('ev_open') +
      MF.icon('arrow', 'i16 flip') + '</a>' : '') + '</div>';
  }
  function msg(seat, txt, time, me, status) {
    var who = me ? '' : '<b>' + MF.seatName(seat) + '</b>';
    var s = me && status ? '<span class="stt ' + status + '">' +
      (status === 'failed' ? MF.icon('alert', 'i16') : '') +
      MF.t('s_' + status) + '</span>' : '';
    return '<div class="m' + (me ? ' mine' : '') + '">' + (me ? '' :
      '<span class="tile">' + MF.icon(MF.seat(seat)) + '</span>') +
      '<div class="bub">' + who + '<p>' + txt + '</p><time class="num">' +
      time + '</time>' + s + '</div></div>';
  }
  function full() {
    return '<div class="day t1 dim">' + MF.t('today') + '</div>' +
      ev(MF.t('ev1')) + msg('am', MF.t('g1'), MF.t('tt1')) +
      msg('cd', MF.t('g2'), MF.t('tt2')) +
      msg('', MF.t('g3'), MF.t('tt3'), 1, 'sent') +
      msg('am', MF.t('g4'), MF.t('tt4')) + '<div class="qrs">' +
      '<button class="chip chip-btn" data-qr="1">' + MF.t('qr1') +
      '</button><button class="chip chip-btn" data-qr="2">' + MF.t('qr2') +
      '</button></div>' + ev(MF.t('ev2'), 1) +
      msg('am', MF.t('g5'), MF.t('tt5'));
  }
  function comp() {
    return '<form class="comp" id="comp"><button type="button" class=' +
      '"icon-btn" aria-label="' + MF.t('m_att') + '">' + MF.icon('clip') +
      '</button><textarea class="input grow-i" id="txt" rows="1" ' +
      'placeholder="' + MF.t('m_ph') + '" aria-label="' + MF.t('m_ph') +
      '"></textarea><button class="btn btn-p send" id="sendb" aria-label="' +
      MF.t('m_send') + '" disabled>' + MF.icon('send', 'flip') +
      '</button></form>';
  }
  function thread() {
    var body;
    if (st === 'loading') {
      body = '<div class="log" aria-busy="true">' + MF.sk([{ h: 56, w: '70%' },
        { h: 40, w: '50%' }, { h: 80, w: '75%' }, { h: 40, w: '40%' }]) +
        '</div>';
    } else if (st === 'error') {
      body = '<div class="log">' + MF.block('error', 'alert', MF.t('er_t'),
        MF.t('er_p'), MF.retry()) + '</div>';
    } else if (cur > 1 || st === 'empty') {
      body = '<div class="log">' + MF.block('empty', icons[cur - 1],
        MF.t('em_t'), MF.t('em_p'), '<button class="btn btn-p">' +
        MF.t('em_go') + '</button>') + '</div>';
    } else {
      body = (off ? '<div class="banner offb">' + MF.icon('offline') +
        '<span>' + MF.t('off_p') + '</span></div>' : '') +
        '<div class="log" id="log" aria-live="polite">' + full() +
        (st === 'failed' ? msg('', MF.t('g3'), MF.n('10:12'), 1, 'failed') +
        '<div class="banner bad">' + MF.icon('alert') + '<span class="grow">' +
        MF.t('f_t') + '</span><button class="btn btn-s btn-sm" data-retry>' +
        MF.t('f_retry') + '</button></div>' : '') + '</div>' + comp();
    }
    conv.innerHTML = head() + body;
    $('#bk').addEventListener('click', function () { root.dataset.view = 'list'; });
    var r = $('[data-retry]');
    if (r) r.addEventListener('click', function () {
      location.href = MF.url('messages.html');
    });
    var log = $('#log'); if (!log) return;
    log.scrollTop = log.scrollHeight;
    MF.$$('[data-qr]').forEach(function (b) {
      b.addEventListener('click', function () {
        send(MF.t('qr' + b.dataset.qr)); b.parentNode.remove();
      });
    });
    var txt = $('#txt'), sb = $('#sendb');
    function grow() {
      txt.style.height = '48px';
      txt.style.height = Math.min(txt.scrollHeight + 2, 128) + 'px';
    }
    txt.addEventListener('input', function () {
      sb.disabled = !txt.value.trim(); grow();
    });
    txt.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault(); $('#comp').requestSubmit();
      }
    });
    $('#comp').addEventListener('submit', function (e) {
      e.preventDefault(); if (txt.value.trim()) send(txt.value.trim());
      txt.value = ''; sb.disabled = true; txt.style.height = '48px';
    });
  }
  function send(v) {
    var log = $('#log'), d = document.createElement('div');
    d.textContent = v;
    log.insertAdjacentHTML('beforeend', msg('', d.innerHTML, MF.n('10:12'), 1,
      off ? 'queued' : 'sending'));
    var last = log.lastElementChild; last.classList.add('in');
    log.scrollTop = log.scrollHeight;
    if (off) return;
    setTimeout(function () {
      var s = MF.$('.stt', last);
      s.className = 'stt sent'; s.textContent = MF.t('s_sent');
      log.insertAdjacentHTML('beforeend', '<div class="m" id="ty"><span ' +
        'class="tile">' + MF.icon('chat') + '</span><div class="bub"><b>' +
        MF.seatName('am') + '</b><p class="dots"><i></i><i></i><i></i>' +
        '<span class="sr">' + MF.t('typing') + '</span></p></div></div>');
      log.scrollTop = log.scrollHeight;
    }, MF.reduced ? 0 : 500);
    setTimeout(function () {
      var t = $('#ty'); if (t) t.remove();
      log.insertAdjacentHTML('beforeend', msg('am', MF.t('rep1'),
        MF.n('10:13')));
      log.lastElementChild.classList.add('in');
      log.scrollTop = log.scrollHeight;
    }, MF.reduced ? 100 : 2200);
  }
  thread();
});
