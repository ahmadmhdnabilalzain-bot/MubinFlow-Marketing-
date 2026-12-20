document.addEventListener('mfready', function () {
  var S = MF.store, qs = new URLSearchParams(location.search);
  var pick = +(S.get('mf-pick') || qs.get('c') || 3) - 1;
  var state = { used: +(S.get('mf-used') || 0), appr: qs.get('state') === 'approved',
    mob: false, areas: {} };
  var vp = document.getElementById('vp'), sizer = document.getElementById('sizer'),
    dev = document.getElementById('device'), req = document.getElementById('req');
  MF.live(['live.cdjob', 'live.devjob', 'live.copy']);
  var AREAS = ['jo.a1', 'jo.a2', 'jo.a3', 'jo.a4'];
  function fit() { var a = sizer.firstChild; if (!a) return;
    var s = vp.clientWidth / a.offsetWidth; a.style.transform = 'scale(' + s + ')';
    sizer.style.height = a.offsetHeight * s + 'px'; }
  function art() { sizer.innerHTML = ART.html(pick, state.mob); vp.scrollTop = 0;
    fit(); }
  function trail() {
    var cur = state.appr ? 8 : 6;
    document.getElementById('trail').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8].map(
      function (n) { var c = n < cur || (state.appr && n === 7) ? 'done' :
        n === cur ? 'now' : '';
        if (state.appr && n === 7) c = 'done';
        return '<li class="' + c + '"><span class="node">' + (c === 'done' ?
          MF.icon('check') : n) + '</span><div><b>' + MF.t('st.' + n) + '</b>' + (n === cur ?
          '<small>' + MF.t(state.appr ? 'jo.nowL' : 'jo.nowR') + '</small>' :
          '') + '</div></li>'; }).join('');
  }
  function rounds() {
    document.getElementById('rounds').innerHTML = [0, 1, 2].map(function (i) {
      return MF.STAR.replace('<svg', '<svg class="' + (i < state.used ? 'used' :
        '') + '"'); }).join('');
    var left = 3 - state.used, n = Math.min(state.used + 1, 3);
    document.getElementById('rl').textContent = left ? MF.t('jo.round') + ' ' +
      n + (MF.lang() === 'ar' ? ' من 3' : ' / 3') : MF.t('jo.none');
    document.getElementById('sl').textContent = MF.t(left ? 'jo.send' : 'jo.sendX');
    var send = document.getElementById('send'); send.disabled = !left;
    document.getElementById('areas').innerHTML = AREAS.map(function (k) {
      return '<button class="chip" aria-pressed="' + !!state.areas[k] + '" data-k="' + k +
        '">' + MF.t(k) + '</button>'; }).join('');
    document.querySelectorAll('#areas button').forEach(function (b) {
      b.onclick = function () { state.areas[b.dataset.k] = !state.areas[b.dataset.k];
        b.setAttribute('aria-pressed', !!state.areas[b.dataset.k]); }; });
    var sent = document.getElementById('sent'); sent.hidden = !state.used;
    if (state.used) sent.textContent = MF.t('jo.sentN').replace('{n}', state.used);
  }
  function appr() {
    var card = document.getElementById('appr'), h = document.getElementById('hold');
    document.getElementById('hl').textContent = MF.t('jo.hold');
    if (!state.appr) return;
    card.classList.add('done'); h.hidden = true;
    document.getElementById('hh').hidden = true;
    var st = card.querySelector('.stamp'); if (st) st.remove();
    card.insertAdjacentHTML('beforeend', '<div class="stamp"><svg viewBox=' +
      '"0 0 44 44"><path class="ring" d="M22 3l19 19-19 19L3 22z"/><path ' +
      'class="tick" d="M13 23l7 7 12-15"/></svg><b>' + MF.t('jo.approved') +
      '</span></div>');
  }
  function acts() { var A = [['L', 'ac1', '10:42'], ['Y', 'ac2', '10:31'], ['S', 'ac3', '09:58']];
    document.getElementById('acts').innerHTML = A.map(function (a) {
      return '<div><span class="oct sm">' + (MF.lang() === 'ar' ? {L:'ل',Y:'ي',S:'س'}[a[0]] : a[0]) + '</span><span class="grow"><span class="t2">' + MF.t('jo.' + a[1]) + '</span></span><time>' + a[2] + '</time></div>'; }).join(''); }
  function all() { acts(); document.getElementById('dirn').textContent =
      MF.t('cn.nm' + (pick + 1)); art(); trail(); rounds(); appr(); }
  document.getElementById('send').onclick = function () {
    if (state.used >= 3) return;
    if (!req.value.trim() && !Object.keys(state.areas).some(function (k) {
      return state.areas[k]; })) { req.focus(); return; }
    state.used++; S.set('mf-used', state.used); req.value = ''; state.areas = {};
    rounds(); MF.toast('jo.toastSent'); };
  function dev2(m) { state.mob = m; dev.classList.toggle('phone', m);
    document.getElementById('dd').setAttribute('aria-pressed', !m);
    document.getElementById('dp').setAttribute('aria-pressed', m);
    setTimeout(art, MF.reduce ? 0 : 420); art(); }
  document.getElementById('dd').onclick = function () { dev2(false); };
  document.getElementById('dp').onclick = function () { dev2(true); };
  /* hold to approve: one deliberate second, pointer or keyboard */
  var hold = document.getElementById('hold'), fill = document.getElementById('fill'),
    t0 = 0, raf = 0, T = 1100;
  function step(now) { var p = Math.min((now - t0) / T, 1);
    fill.style.transform = 'scaleX(' + p + ')';
    if (p >= 1) return finish(); raf = requestAnimationFrame(step); }
  function begin() { if (state.appr || raf) return; hold.classList.add('going');
    t0 = performance.now(); raf = requestAnimationFrame(step); }
  function stop() { cancelAnimationFrame(raf); raf = 0; if (!state.appr) {
    hold.classList.remove('going'); fill.style.transform = 'scaleX(0)'; } }
  function finish() { raf = 0; state.appr = true; S.set('mf-appr', '1'); all();
    MF.toast('jo.toastAppr'); }
  hold.addEventListener('pointerdown', begin);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (e) {
    hold.addEventListener(e, stop); });
  hold.addEventListener('keydown', function (e) { if ((e.key === ' ' ||
    e.key === 'Enter') && !e.repeat) { e.preventDefault(); begin(); } });
  hold.addEventListener('keyup', stop); hold.addEventListener('blur', stop);
  document.getElementById('goappr').onclick = function () { document.getElementById('appr')
    .scrollIntoView({ behavior: MF.reduce ? 'auto' : 'smooth', block: 'center' }); };
  all(); document.addEventListener('langchange', all);
  window.addEventListener('resize', fit);
  var sc = qs.get('scroll'); if (sc) setTimeout(function () {
    document.getElementById(sc).scrollIntoView({ block: 'start' }); }, 300);
});
