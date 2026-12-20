MF.ready(function () {
  MF.shell('job'); MF.apply(document);
  var $ = MF.$, box = $('#content'), q = MF.q;
  var st = { dev: innerWidth < 700 ? 'ph' : 'desk', lang: MF.lang,
    used: +q.get('used') || 0, done: MF.state === 'approved' };
  var off = MF.state === 'offline' || !navigator.onLine;
  var vp, sw;
  function seg(items, key) {
    return items.map(function (i) {
      return '<button data-k="' + key + '" data-v="' + i[0] +
        '" aria-pressed="' + (st[key] === i[0]) + '">' +
        (i[2] ? MF.icon(i[2], 'i16') : '') + '<span>' + i[1] +
        '</span></button>';
    }).join('');
  }
  function layout() {
    box.innerHTML = '<div class="col"><section class="card now in" ' +
      'style="--i:1"><div class="tools"><div class="seg" role="group">' +
      seg([['desk', MF.t('d_desk'), 'desk'], ['ph', MF.t('d_phone'),
      'phone']], 'dev') + '</div><div class="seg" role="group">' +
      seg([['en', MF.t('l_en')], ['ar', MF.t('l_ar')]], 'lang') +
      '</div><span class="grow"></span><span class="chip">' +
      MF.icon('star', 'i16') + MF.t('j_signed') + '</span></div>' +
      '<div class="vp" id="vp"><div class="sw" id="sw"></div></div>' +
      '<p class="help">' + MF.t('j_private') + '</p></section>' +
      '<div class="bar card phone-only" id="pbar"><button class="btn btn-s" ' +
      'id="goc">' + MF.t('r_h') + '</button><button class="btn btn-p grow" ' +
      'id="approve2">' + MF.t('a_btn') + '</button></div></div>' +
      '<div class="col"><section class="card in" style="--i:2" id="chg">' +
      '</section><section class="card in" style="--i:3" id="appr"></section>' +
      '</div>';
    vp = $('#vp'); sw = $('#sw');
    MF.$$('.seg button').forEach(function (b) {
      b.addEventListener('click', function () {
        st[b.dataset.k] = b.dataset.v;
        MF.$$('[data-k="' + b.dataset.k + '"]').forEach(function (x) {
          x.setAttribute('aria-pressed', x === b);
        });
        draw();
      });
    });
    draw(); rounds(); approval();
    if (window.ResizeObserver) new ResizeObserver(fit).observe(vp);
  }
  function fit() {
    var s = sw.firstChild; if (!s) return;
    var w = st.dev === 'ph' ? 390 : 1200, k = vp.clientWidth / w;
    s.style.setProperty('--s', k);
    sw.style.height = s.offsetHeight * k + 'px';
  }
  function draw() {
    vp.className = 'vp ' + st.dev;
    MF.mount(vp, sw, st.lang, st.dev === 'ph');
    sw.classList.remove('swap'); void sw.offsetWidth; sw.classList.add('swap');
  }
  function rounds() {
    var n = st.used, c = $('#chg');
    var left = n < 2 && !st.done;
    c.innerHTML = '<div class="card-h"><h2 class="t4">' + MF.t('r_h') +
      '</h2><div class="pips" role="img" aria-label="' +
      MF.t('r_pips').replace('{n}', MF.n(n)) + '">' + [0, 1].map(function (i) {
        return '<i class="' + (i < n ? 'used' : i === n && left ? 'cur' : '') +
          '"></i>';
      }).join('') + '</div></div><p class="mute t2">' +
      MF.t(n > 1 ? 'r_p3' : n ? 'r_p2' : 'r_p1').replace('{n}',
      MF.n(Math.min(n + 1, 2))) + '</p>' + (left ? '<div class="quick">' +
      [1, 2, 3].map(function (i) {
        return '<button class="chip chip-btn" data-q="' + i + '">' +
          MF.t('q' + i) + '</button>';
      }).join('') + '</div><div class="field"><textarea id="ask" ' +
      'class="textarea" placeholder="' + MF.t('r_ph') + '" aria-label="' +
      MF.t('r_h') + '"></textarea><p class="err" id="ask-e" role="alert" ' +
      'hidden></p></div>' + (off ? '<div class="banner">' +
      MF.icon('offline') + '<span>' + MF.t('r_off') + '</span></div>' : '') +
      '<button class="btn btn-p btn-b" id="send">' + MF.t('r_send')
        .replace('{n}', MF.n(n + 1)) + '</button>' : '');
    MF.$$('[data-q]', c).forEach(function (b) {
      b.addEventListener('click', function () {
        var a = $('#ask'); a.value = MF.t('q' + b.dataset.q + 't'); a.focus();
      });
    });
    var s = $('#send'); if (!s) return;
    s.addEventListener('click', function () {
      var a = $('#ask'), e = $('#ask-e');
      if (!a.value.trim()) {
        a.setAttribute('aria-invalid', 'true'); e.hidden = false;
        e.innerHTML = MF.icon('alert', 'i16') + MF.t('r_err'); a.focus();
        return;
      }
      s.classList.add('busy');
      setTimeout(function () {
        st.used++; rounds(); MF.toast(MF.t('r_toast'));
      }, MF.reduced ? 0 : 500);
    });
  }
  function approval() {
    var a = $('#appr');
    if (st.done) {
      var pb0 = $('#pbar'); if (pb0) pb0.hidden = true;
      a.className = 'card now in';
      a.innerHTML = MF.block('empty', 'check', MF.t('a_done'),
        MF.t('a_done_p'), '<a class="btn btn-p" href="' +
        MF.url('delivery.html') + '">' + MF.t('a_go') +
        MF.icon('arrow', 'flip') + '</a>');
      $('#status').innerHTML = MF.icon('check', 'i16') + MF.t('a_done');
      return;
    }
    a.innerHTML = '<h2 class="t4 hh">' + MF.t('a_h') + '</h2><ul class="checks">' +
      [1, 2, 3, 4, 5].map(function (n) {
        return '<li>' + MF.icon('check', 'i16') + '<span>' + MF.t('c' + n) +
          '</span></li>';
      }).join('') + '</ul><button class="btn btn-p btn-b" id="approve">' +
      MF.t('a_btn') + '</button>';
    function ask() {
      MF.sheet({ title: MF.t('a_sure'), text: MF.t('a_sure_p'), actions: [
        { label: MF.t('a_no'), cls: 'btn-s' },
        { label: MF.t('a_yes'), cls: 'btn-p', fn: function () {
          st.done = true; rounds(); approval(); MF.toast(MF.t('a_done'));
          var pb = $('#pbar'); if (pb) pb.hidden = true;
        } }] });
    }
    $('#approve').addEventListener('click', ask);
    var p2 = $('#approve2'); if (p2) p2.onclick = ask;
    var gc = $('#goc'); if (gc) gc.onclick = function () {
      $('#chg').scrollIntoView({ behavior: MF.reduced ? 'auto' : 'smooth' });
    };
  }
  if (MF.state === 'loading') {
    box.innerHTML = '<div class="col" aria-busy="true"><div class="card">' +
      MF.sk([{ h: 44, w: '60%' }, { h: 420, w: '100%' }]) + '</div></div>';
  } else if (MF.state === 'error') {
    box.innerHTML = '<div class="card">' + MF.block('error', 'alert',
      MF.t('er_t'), MF.t('er_p'), MF.retry()) + '</div>';
    $('[data-retry]').addEventListener('click', function () {
      location.href = MF.url('job.html');
    });
  } else layout();
});
