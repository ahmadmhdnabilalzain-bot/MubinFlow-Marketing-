(function () {
  var track = document.getElementById('track'), cur = 1, slides = [];
  var rec = 3;
  function nm(n) { return t('c.name' + n); }
  for (var n = 1; n <= 5; n++) {
    track.insertAdjacentHTML('beforeend', '<figure class="slide" data-n="'
      + n + '"><div class="frame2"><div class="chrome"><i></i><i></i><i></i>'
      + '<span>' + 'al-waha.preview / ' + n + '</span></div>'
      + '<div class="vp"><div class="cpw"><div class="scr">'
      + conceptPage(n) + '</div></div></div></div>'
      + (n === rec ? '<span class="badge" data-t="c.pick"></span>' : '')
      + '</figure>');
  }
  slides = Array.prototype.slice.call(track.children);
  initPage();
  function paint() {
    slides.forEach(function (s, i) {
      s.classList.toggle('act', i + 1 === cur);
    });
    document.getElementById('num').textContent = '0' + cur;
    document.getElementById('nm').textContent = nm(cur);
    document.getElementById('why').textContent = t('c.why' + cur);
    document.getElementById('cnt').textContent = cur + ' ' + t('c.of') + ' 5';
    document.getElementById('chooseT').textContent = t('c.choose') + ' '
      + nm(cur);
  }
  function go(n, smooth) {
    cur = Math.max(1, Math.min(5, n));
    slides[cur - 1].scrollIntoView({ inline: 'center', block: 'nearest',
      behavior: smooth && !reduced ? 'smooth' : 'auto' });
    paint();
  }
  var tmr;
  track.addEventListener('scroll', function () {
    clearTimeout(tmr);
    tmr = setTimeout(function () {
      var r = track.getBoundingClientRect(), best = 1, d = 1e9;
      var mid = r.left + r.width / 2;
      slides.forEach(function (s, i) {
        var q = s.getBoundingClientRect();
        var c = Math.abs(q.left + q.width / 2 - mid);
        if (c < d) { d = c; best = i + 1; }
      });
      if (best !== cur) { cur = best; paint(); }
    }, 80);
  });
  var step = LANG === 'ar' ? -1 : 1;
  document.getElementById('next').onclick = function () { go(cur + 1, 1); };
  document.getElementById('prev').onclick = function () { go(cur - 1, 1); };
  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') go(cur + step, 1);
    if (e.key === 'ArrowLeft') go(cur - step, 1);
  });
  slides.forEach(function (s, i) {
    s.addEventListener('click', function (e) {
      if (i + 1 !== cur && !document.body.classList.contains('picked')) {
        go(i + 1, 1);
      }
    });
  });
  var veil = document.getElementById('veil');
  document.getElementById('choose').onclick = function () {
    document.getElementById('qH').textContent = fmt('c.q', nm(cur));
    openSheet(veil);
    document.getElementById('yes').focus();
  };
  document.getElementById('no').onclick = function () { closeSheet(veil); };
  document.getElementById('yes').onclick = function () {
    closeSheet(veil);
    slides[cur - 1].classList.add('chosen');
    document.body.classList.add('picked');
    document.querySelector('.won .seal').innerHTML = CHECK;
    document.getElementById('wonH').textContent = fmt('c.done', nm(cur));
    document.querySelector('.cx-h').style.display = 'none';
    scrollTo(0, 0);
  };
  var start = parseInt(new URLSearchParams(location.search).get('c'), 10);
  go(start || 1, 0);
  if (new URLSearchParams(location.search).get('pick')) {
    document.getElementById('choose').click();
    if (new URLSearchParams(location.search).get('pick') === 'done') {
      document.getElementById('yes').click();
    }
  }
  addEventListener('resize', function () { go(cur, 0); });
})();
