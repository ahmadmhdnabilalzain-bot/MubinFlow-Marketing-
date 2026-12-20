/* Service chat: one thread per service, same team, true RTL mirror. */
document.addEventListener('mfready', function () {
  MF.live(['live.cdon', 'live.copy']);
  var S = [['work', 'jb.web', 'tm.cd', ['L', 'S', 'Y'], 1], ['star', 'jb.logo', 'tm.st', ['K', 'L'], 0],
    ['image', 'jb.soc', 'tm.cp', ['S', 'A'], 0], ['globe', 'jb.seo', 'tm.st', ['K'], 0],
    ['send', 'jb.cam', 'tm.ad', ['A'], 0]], cur = 0, extra = [], offline = false;
  var AR = { L: 'ل', K: 'ك', S: 'س', Y: 'ي', A: 'ع' },
    NAME = { L: 'tm.cd', K: 'tm.st', S: 'tm.cp', Y: 'tm.fe', A: 'tm.ad' };
  var box = document.getElementById('msgs'), txt = document.getElementById('txt');
  function ar() { return MF.lang() === 'ar'; }
  function mono(k, sz) { return '<span class="oct" style="--sz:' + (sz || 40) + 'px">' +
    (ar() ? AR[k] : k) + '</span>'; }
  function svc() {
    var nav = document.getElementById('svc'); if (!nav) return;
    nav.innerHTML = S.map(function (s, i) { return '<button data-i="' + i + '" aria-current="' +
      (i === cur) + '" aria-label="' + MF.t(s[1]) + '"><span class="oct" style="--sz:40px">' +
      MF.icon(s[0], 's') + '</span><span class="meta"><b class="w5">' + MF.t(s[1]) + '</b><span>' +
      MF.t('ms.p' + i) + '</span></span>' + (s[4] && i ? '<i class="un"></i>' : '') + '</button>'; }).join('');
    nav.querySelectorAll('button').forEach(function (b) { b.onclick = function () {
      cur = +b.dataset.i; extra = []; all(); }; });
    document.getElementById('avs').innerHTML = S[cur][3].map(function (k) { return mono(k, 40); }).join('');
    document.getElementById('who').textContent = MF.t(S[cur][1]);
    document.getElementById('role').textContent = MF.t(S[cur][2]);
  }
  function b(txt, me, time, cls) { return '<div class="m' + (me ? ' me' : '') + (cls ? ' ' + cls : '') +
    '"><span>' + txt + '</span><small>' + time + '</small></div>'; }
  function msgs() {
    var h = '', q = '';
    if (cur === 0) {
      h += b(MF.t('ms.m1'), 0, '10:12') + b(MF.t('ms.m2'), 1, '10:20') + b(MF.t('ms.m3'), 0, '10:24');
      h += '<div class="m card2"><b class="w5">' + MF.t('ms.cardT') + '</b><span class="t2 muted">' +
        MF.t('ms.cardD') + '</span><a class="btn btn-pri" href="concepts.html">' + MF.t('ms.cardA') +
        '</a></div>' + b(MF.t('ms.sys'), 0, '', 'sys');
      q = ['ms.q1', 'ms.q2', 'ms.q3'].map(function (k) { return '<button class="chip" data-q="' + k +
        '">' + MF.t(k) + '</button>'; }).join('');
    } else h += b(MF.t('ms.h' + cur), 0, '09:40');
    extra.forEach(function (e) { h += e; });
    box.innerHTML = h; box.scrollTop = box.scrollHeight;
    var qk = document.getElementById('quick'); qk.innerHTML = q;
    qk.querySelectorAll('button').forEach(function (x) { x.onclick = function () { send(MF.t(x.dataset.q)); }; });
  }
  function all() { svc(); msgs(); }
  function send(v) { if (!v) return; txt.value = '';
    offline = !navigator.onLine || MF.qs.get('state') === 'offline';
    extra.push(b(v.replace(/</g, '&lt;') + (offline ? '' : ''), 1, MF.t(offline ? 'ms.queued' : 'ms.now'),
      offline ? 'queued' : '')); msgs();
    if (offline) return;
    box.insertAdjacentHTML('beforeend', '<div class="typing" id="ty"><i></i><i></i><i></i></div>');
    box.scrollTop = box.scrollHeight;
    setTimeout(function () { var ty = document.getElementById('ty'); if (ty) ty.remove();
      extra.push(b(MF.t('ms.reply'), 0, MF.t('ms.now'))); msgs(); }, MF.reduce ? 200 : 1400); }
  document.getElementById('form').onsubmit = function (e) { e.preventDefault(); send(txt.value.trim()); };
  document.getElementById('att').onclick = function () { MF.toast('ms.attachT'); };
  all(); document.addEventListener('langchange', all);
});
