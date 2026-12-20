MF.ready(function () {
  MF.shell('approvals'); MF.apply(document);
  var $ = MF.$, box = $('#content'), st = MF.state;
  var off = st === 'offline' || !navigator.onLine;
  var items = [1, 2, 3, 4, 5].map(function (n) {
    return { n: n, ty: n < 4 ? 'web' : 'soc', by: n === 2 ? 'cw' : 'le',
      s: n < 3 ? 'ok' : 'wait' };
  });
  function pill(s) {
    var m = { ok: ['', 'check'], wait: ['ac', ''], chg: ['', 'pen'],
      q: ['', 'offline'] }[s];
    return '<span class="chip ' + m[0] + '">' + (m[1] ? MF.icon(m[1], 'i16')
      : '<i class="dot"></i>') + MF.t('st_' + s) + '</span>';
  }
  function card(it) {
    var open = it.s === 'wait';
    return '<li class="card item in" data-n="' + it.n + '" style="--i:' +
      it.n + '"><div class="item-h"><span class="tile">' +
      MF.icon(it.ty === 'web' ? 'globe' : 'frame') + '</span><div class="grow">' +
      '<b>' + MF.t('i' + it.n) + '</b><small>' + MF.t('ty_' + it.ty) + ' · ' +
      MF.t('by_' + it.by) + '</small></div>' + pill(it.s) + '</div>' +
      '<div class="two"><div><div class="t1 dim">' + MF.t('en') + '</div>' +
      '<p dir="ltr" lang="en">' + MF.t('e' + it.n) + '</p></div><div>' +
      '<div class="t1 dim">' + MF.t('ar') + '</div><p dir="rtl" lang="ar">' +
      MF.t('a' + it.n) + '</p></div></div>' + (open ? '<div class="acts">' +
      '<button class="btn btn-p btn-sm" data-ok>' + MF.icon('check', 'i16') +
      MF.t('a_ok') + '</button><button class="btn btn-s btn-sm" data-chg>' +
      MF.t('a_chg') + '</button></div><div class="chgbox" hidden>' +
      '<textarea class="textarea" data-ip="c_ph"></textarea>' +
      '<p class="err" hidden></p><div class="acts"><button class="btn ' +
      'btn-p btn-sm" data-send>' + MF.t('c_send') + '</button><button ' +
      'class="btn btn-g btn-sm" data-cancel>' + MF.t('c_cancel') +
      '</button></div></div>' : '') + '</li>';
  }
  function waiting() {
    return items.filter(function (i) { return i.s === 'wait'; });
  }
  function render() {
    var ok = items.filter(function (i) { return i.s === 'ok'; }).length;
    var w = waiting().length;
    var offb = off ? '<div class="banner offb">' + MF.icon('offline') +
      '<span>' + MF.t('off_hint') + '</span></div>' : '';
    var sum = '<div class="card now sum"><div class="grow"><div class="t2 ' +
      'w5">' + MF.t('prog').replace('{a}', MF.n(ok)).replace('{b}', MF.n(5)) +
      '</div><div class="meter" style="--v:' + (ok / 5 * 100) +
      '%"><b></b></div></div></div>';
    var bar = w > 1 ? '<div class="bar card"><div class="grow t2 mute">' +
      MF.t('left') + '</div><button class="btn btn-p" id="all">' +
      MF.t('a_all').replace('{n}', MF.n(w)) + '</button></div>' : '';
    var fin = w === 0 ? '<div class="card now in fin">' + MF.block('empty',
      'check', MF.t('done_t'), MF.t('done_p'), '<a class="btn btn-p" href="' +
      MF.url('job.html') + '">' + MF.t('done_go') + '</a>') + '</div>' : '';
    box.innerHTML = offb + '<div class="ap">' + sum + '<ul class="items">' +
      items.map(card).join('') + '</ul>' + bar + fin + '</div>';
    MF.apply(box); bind();
  }
  function setS(n, s) {
    items.forEach(function (i) { if (i.n === n) i.s = s; });
  }
  function bind() {
    MF.$$('.item').forEach(function (el) {
      var n = +el.dataset.n, ta = MF.$('textarea', el);
      var ok = MF.$('[data-ok]', el); if (!ok) return;
      var cb = MF.$('.chgbox', el);
      ok.addEventListener('click', function () {
        setS(n, off ? 'q' : 'ok'); MF.toast(MF.t('ap_toast')); render();
      });
      MF.$('[data-chg]', el).addEventListener('click', function () {
        cb.hidden = false; ta.focus();
      });
      MF.$('[data-cancel]', el).addEventListener('click', function () {
        cb.hidden = true;
      });
      MF.$('[data-send]', el).addEventListener('click', function () {
        var er = MF.$('.err', el);
        if (!ta.value.trim()) {
          er.innerHTML = MF.icon('alert', 'i16') + MF.t('c_err');
          er.hidden = false; return;
        }
        setS(n, off ? 'q' : 'chg'); MF.toast(MF.t('c_sent')); render();
      });
    });
    var all = $('#all');
    if (all) all.addEventListener('click', function () {
      var w = waiting().length;
      MF.sheet({ title: MF.t('all_t').replace('{n}', MF.n(w)),
        text: MF.t('all_p'), actions: [
        { label: MF.t('all_no'), cls: 'btn-s' },
        { label: MF.t('all_yes'), cls: 'btn-p', fn: function () {
          waiting().forEach(function (i) { i.s = off ? 'q' : 'ok'; });
          render();
        } }] });
    });
  }
  if (st === 'loading') {
    box.innerHTML = '<div aria-busy="true" class="items">' + [1, 2, 3].map(
      function () {
        return '<div class="card">' + MF.sk([{ h: 24, w: '50%' }, { h: 16 },
          { h: 16, w: '80%' }, { h: 44, w: '40%' }]) + '</div>';
      }).join('') + '</div>';
  } else if (st === 'empty') {
    box.innerHTML = '<div class="card">' + MF.block('empty', 'pen',
      MF.t('em_t'), MF.t('em_p')) + '</div>';
  } else if (st === 'error') {
    box.innerHTML = '<div class="card">' + MF.block('error', 'alert',
      MF.t('s_err_t'), MF.t('s_err_p'), MF.retry()) + '</div>';
    $('[data-retry]').addEventListener('click', function () {
      location.href = MF.url('approvals.html');
    });
  } else {
    if (st === 'done') items.forEach(function (i) { i.s = 'ok'; });
    render();
  }
});
