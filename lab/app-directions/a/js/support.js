MF.ready(function () {
  MF.shell('support'); MF.apply(document);
  var $ = MF.$, box = $('#content'), st = MF.state;
  var off = st === 'offline' || !navigator.onLine, topic = 1;
  function form() {
    return '<section class="card in" style="--i:1"><h2 class="t4 hh">' +
      MF.t('f_k') + '</h2>' + (off ? '<div class="banner">' +
      MF.icon('offline') + '<span class="grow"><b>' + MF.t('off_t') +
      '</b><br>' + MF.t('off_p') + '</span></div>' : '') +
      '<form id="f" class="fm" novalidate><div class="field" role="group" ' +
      'aria-labelledby="tl"><span class="lbl" id="tl">' + MF.t('f_topic') +
      '</span><div class="chips">' + [1, 2, 3, 4, 5].map(function (n) {
        return '<button type="button" class="chip chip-btn" data-t="' + n +
          '" aria-pressed="' + (n === topic) + '">' + MF.t('tp' + n) +
          '</button>';
      }).join('') + '</div></div><div class="field"><label for="m">' +
      MF.t('f_msg') + '</label><textarea id="m" class="textarea" ' +
      'placeholder="' + MF.t('f_ph') + '" aria-describedby="me"></textarea>' +
      '<p class="err" id="me" role="alert" hidden></p></div>' +
      '<p class="help">' + MF.t('f_reply') + '<br>' + MF.t('f_mgmt') + '</p>' +
      '<button class="btn btn-p btn-b" type="submit" id="s">' +
      MF.icon('send', 'flip') + MF.t('f_send') + '</button></form></section>';
  }
  function faq() {
    return '<section class="card in" style="--i:2"><h2 class="t4 hh">' +
      MF.t('qa_k') + '</h2>' + [1, 2, 3, 4].map(function (n) {
        return '<details class="qa"><summary>' + MF.t('qa' + n) +
          MF.icon('chevron', 'flip i16') + '</summary><p class="mute t2">' +
          MF.t('qa' + n + 'a') + '</p></details>';
      }).join('') + '</section>';
  }
  function tickets() {
    var rows = [['tk1', 'ts_done', 'tk_ago1', 'check'],
      ['tk2', 'ts_wait', 'tk_ago2', 'mail']];
    return '<section class="card in" style="--i:3"><h2 class="t4 hh">' +
      MF.t('tk_k') + '</h2>' + (st === 'noTickets' ? '<p class="mute">' +
      MF.t('tk_em') + '</p>' : '<ul>' + rows.map(function (r) {
        return '<li class="row"><span class="tile">' + MF.icon(r[3]) +
          '</span><div class="grow"><b>' + MF.t(r[0]) + '</b><small>' +
          MF.t(r[2]) + '</small></div><span class="chip">' + MF.t(r[1]) +
          '</span></li>';
      }).join('') + '</ul>') + '</section>';
  }
  function result(kind) {
    var m = { ok: ['check', 'empty', 'ok'], q: ['offline', 'empty', 'q'],
      er: ['alert', 'error', 'er'] }[kind];
    var act = kind === 'er' ? '<button class="btn btn-p" id="again">' +
      MF.t('er_retry') + '</button>' : kind === 'ok' ? '<p class="t2 dim ' +
      'num">' + MF.t('ok_ref').replace('{r}', 'SP-1042') + '</p>' +
      '<button class="btn btn-s" id="again">' + MF.t('ok_new') + '</button>' :
      '<button class="btn btn-s" id="again">' + MF.t('ok_new') + '</button>';
    $('#f').closest('section').innerHTML = MF.block(m[1], m[0],
      MF.t(m[2] + '_t'), MF.t(m[2] + '_p'), act);
    $('#again').addEventListener('click', draw);
  }
  function draw() {
    box.innerHTML = '<div class="col">' + form() + '</div><div class="col">' +
      tickets() + faq() + '</div>';
    MF.$$('[data-t]').forEach(function (c) {
      c.addEventListener('click', function () {
        topic = +c.dataset.t;
        MF.$$('[data-t]').forEach(function (x) {
          x.setAttribute('aria-pressed', x === c);
        });
      });
    });
    $('#f').addEventListener('submit', function (e) {
      e.preventDefault();
      var m = $('#m'), er = $('#me');
      if (!m.value.trim()) {
        m.setAttribute('aria-invalid', 'true'); er.hidden = false;
        er.innerHTML = MF.icon('alert', 'i16') + MF.t('f_err'); m.focus();
        return;
      }
      if (off) return result('q');
      var b = $('#s'); b.classList.add('busy');
      setTimeout(function () { result(st === 'sendError' ? 'er' : 'ok'); },
        MF.reduced ? 0 : 700);
    });
    if (st === 'sent') result('ok');
    if (st === 'sendError') {
      $('#m').value = MF.t('f_ph'); $('#f').requestSubmit();
    }
    if (st === 'invalid') $('#f').requestSubmit();
  }
  if (st === 'loading') {
    box.innerHTML = '<div class="col" aria-busy="true"><div class="card">' +
      MF.sk([{ h: 24, w: '40%' }, { h: 44 }, { h: 128 }, { h: 48 }]) +
      '</div></div>';
  } else if (st === 'error') {
    box.innerHTML = '<div class="card">' + MF.block('error', 'alert',
      MF.t('s_err_t'), MF.t('s_err_p'), MF.retry()) + '</div>';
    $('[data-retry]').addEventListener('click', function () {
      location.href = MF.url('support.html');
    });
  } else draw();
});
