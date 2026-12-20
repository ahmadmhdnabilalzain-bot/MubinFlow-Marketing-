/* Content approval: six posts, approve or ask for a change, swipe to move. */
document.addEventListener('mfready', function () {
  var PAL = [['#EBD9B8', '#3B2A14'], ['#14110D', '#C9922F'], ['#1F5B4B', '#F3EEDD'],
    ['#E9BFA4', '#4A1B14'], ['#E8EDF0', '#1E2A33'], ['#F3EEDD', '#12302A']];
  var CH = ['Instagram', 'Instagram', 'Instagram', 'LinkedIn', 'Instagram', 'Instagram'];
  var DATE = ['ap.d1', 'ap.d2', 'ap.d3', 'ap.d4', 'ap.d5', 'ap.d6'];
  var state = ['', '', '', '', '', ''], open = -1;
  var box = document.getElementById('posts'), qs = MF.qs.get('state');
  if (qs === 'approved') state = ['ok', 'ok', 'ok', '', '', ''];
  function pic(i) { var p = PAL[i]; return '<div class="pic" style="background:' + p[0] +
    '"><svg viewBox="0 0 100 160" aria-hidden="true"><rect x="38" y="4" width="24" height="22" rx="3" ' +
    'fill="' + p[1] + '"/><rect x="14" y="40" width="72" height="116" rx="22" fill="' + p[1] +
    '" opacity=".9"/></svg></div>'; }
  function counts() { var n = state.filter(function (s) { return s === 'ok'; }).length;
    document.getElementById('cnt').textContent = MF.t('ap.count').replace('{n}', n).replace('{t}', 6);
    document.getElementById('dots2').innerHTML = state.map(function (s) {
      return '<i class="' + (s === 'ok' ? 'ok' : s === 'ch' ? 'ch' : '') + '"></i>'; }).join(''); }
  function draw() {
    var ar = MF.lang() === 'ar';
    box.innerHTML = state.map(function (s, i) {
      var en = '<p dir="ltr" lang="en">' + MF.t('ap.c' + (i + 1), 'en') + '</p>',
        a = '<p dir="rtl" lang="ar">' + MF.t('ap.c' + (i + 1), 'ar') + '</p>';
      var chip = s === 'ok' ? '<span class="chip ok">' + MF.t('ap.ok') + '</span>' : s === 'ch' ?
        '<span class="chip acc">' + MF.t('ap.sent') + '</span>' : '<span class="chip">' + MF.t('ap.pending') + '</span>';
      return '<article class="card post ' + s + '" data-i="' + i + '">' + pic(i) +
        '<div class="row sp"><span class="t2 muted">' + CH[i] + ' · ' + MF.t(DATE[i]) + '</span>' + chip +
        '</div><div class="cap t3">' + (ar ? a + en : en + a) + '</div>' +
        (open === i ? '<div class="chg"><label class="sr" for="c' + i + '">' + MF.t('ap.chgL') +
        '</label><textarea class="input" id="c' + i + '" placeholder="' + MF.t('ap.chgPh') +
        '"></textarea><button class="btn btn-dark" data-send="' + i + '">' + MF.t('ap.chgSend') +
        '</button></div>' : '<div class="acts"><button class="btn btn-pri" data-ok="' + i + '"' +
        (s === 'ok' ? ' disabled' : '') + '>' + MF.t('ap.approve') + '</button><button class="btn ' +
        'btn-line" data-ch="' + i + '">' + MF.t('ap.change') + '</button></div>') + '</article>'; }).join('');
    box.querySelectorAll('[data-ok]').forEach(function (b) { b.onclick = function () {
      var i = +b.dataset.ok; state[i] = 'ok'; open = -1; draw(); MF.toast('ap.toast');
      var n = box.children[i + 1]; if (n) n.scrollIntoView({ behavior: MF.reduce ? 'auto' : 'smooth',
        inline: 'start', block: 'nearest' }); }; });
    box.querySelectorAll('[data-ch]').forEach(function (b) { b.onclick = function () {
      open = +b.dataset.ch; draw(); var t = box.querySelector('textarea'); if (t) t.focus(); }; });
    box.querySelectorAll('[data-send]').forEach(function (b) { b.onclick = function () {
      var i = +b.dataset.send, t = document.getElementById('c' + i);
      if (!t.value.trim()) { t.setAttribute('aria-invalid', 'true'); t.focus(); return; }
      state[i] = 'ch'; open = -1; draw(); MF.toast('ap.toastCh'); }; });
    counts();
  }
  document.getElementById('all').onclick = function () {
    state = state.map(function () { return 'ok'; }); open = -1; draw(); MF.toast('ap.toastAll'); };
  draw(); document.addEventListener('langchange', draw);
});
