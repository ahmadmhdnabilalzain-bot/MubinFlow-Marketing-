document.addEventListener('mfready', function () {
  var qs = new URLSearchParams(location.search);
  var cur = +(qs.get('c') || MF.store.get('mf-pick') || 3) - 1;
  var vp = document.getElementById('vp'), sizer = document.getElementById('sizer'),
    thumbs = document.getElementById('thumbs'), sheet = document.getElementById('sheet'),
    scrim = document.getElementById('scrim'), done = document.getElementById('sealed');
  MF.live(['live.cd', 'live.strat']);
  function T(k, i) { return MF.t('cn.' + k + (i + 1)); }
  function drawThumbs() {
    thumbs.innerHTML = ART.palettes.map(function (p, i) {
      return '<button class="thumb" role="tab" aria-label="' + T('nm', i) + '" data-i="' + i + '" aria-selected="' +
        (i === cur) + '"><span class="arch">' + ART.html(i) + '</span>' +
        '<span class="nm">' + (i + 1) + '<span class="nn"> ' + T('nm', i) + '</span></span></button>'; }).join('');
    thumbs.querySelectorAll('.thumb').forEach(function (b) {
      b.onclick = function () { cur = +b.dataset.i; show(true); }; });
  }
  function fit() {
    var art = sizer.firstChild; if (!art) return;
    var s = vp.clientWidth / ART.width; art.style.transform = 'scale(' + s + ')';
    sizer.style.height = art.offsetHeight * s + 'px';
  }
  function show(anim) {
    thumbs.querySelectorAll('.thumb').forEach(function (b, i) {
      b.setAttribute('aria-selected', i === cur); });
    sizer.innerHTML = ART.html(cur); vp.scrollTop = 0; fit();
    if (anim && !MF.reduce) { vp.classList.remove('swap'); void vp.offsetWidth;
      vp.classList.add('swap'); }
    document.getElementById('num').textContent = '0' + (cur + 1);
    document.getElementById('nm').textContent = T('nm', cur);
    document.getElementById('nma').textContent = MF.t('cn.nm' + (cur + 1),
      MF.lang() === 'ar' ? 'en' : 'ar');
    document.getElementById('nma').lang = MF.lang() === 'ar' ? 'en' : 'ar';
    document.getElementById('nt').textContent = T('nt', cur);
    document.getElementById('moods').innerHTML = [1, 2].map(function (k) {
      return '<span class="chip">' + MF.t('cn.md' + (cur + 1) + k) + '</span>';
    }).join('');
    var p = ART.palettes[cur];
    document.getElementById('dots').innerHTML = [p.bg, p.sec, p.ac, p.ink].map(
      function (c) { return '<i style="background:' + c + '"></i>'; }).join('');
    document.getElementById('rec').hidden = cur !== 2;
    MF.store.set('mf-pick-view', cur + 1);
  }
  function peek() { if (MF.reduce) return; var h = sizer.offsetHeight -
    vp.clientHeight; vp.scrollTo({ top: Math.min(h, 900), behavior: 'smooth' });
    setTimeout(function () { vp.scrollTo({ top: 0, behavior: 'smooth' }); }, 1800); }
  function open() { sheet.hidden = scrim.hidden = false;
    document.getElementById('sh').textContent = MF.t('cn.sure') + ' ' + T('nm', cur) +
      (MF.lang() === 'ar' ? '؟' : '?'); document.getElementById('yes').focus(); }
  function close() { sheet.hidden = scrim.hidden = true; }
  document.getElementById('pick').onclick = open;
  document.getElementById('pick2').onclick = open;
  document.getElementById('no').onclick = close;
  scrim.onclick = close;
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  document.getElementById('yes').onclick = function () { close();
    MF.store.set('mf-pick', cur + 1);
    document.getElementById('sdn').textContent = T('nm', cur);
    document.getElementById('sda').textContent = MF.t('cn.sealed');
    done.hidden = false; };
  function all() { drawThumbs(); show(false); }
  all(); document.addEventListener('langchange', all);
  window.addEventListener('resize', fit);
  if (qs.get('state') === 'sealed') document.getElementById('yes').onclick();
  else if (qs.get('state') === 'confirm') open(); else if (!qs.has('still')) setTimeout(peek, 900);
});
