(function () {
  var st = document.getElementById('stages');
  [1, 2, 3, 4, 5].forEach(function (i) {
    st.insertAdjacentHTML('beforeend', '<li class="' + (i < 2 ? 'done' : i === 2
      ? 'now' : '') + '" data-t="st.' + i + '"></li>');
  });
  var strip = document.getElementById('strip');
  [1, 2, 3, 4, 5].forEach(function (n) {
    strip.insertAdjacentHTML('beforeend', thumb(n));
  });
  var team = [['rania', 'cd', 1], ['omar', 'ad', 1], ['salma', 'cl', 1],
    ['noor', 'wl', 0], ['khalid', 'am', 0]];
  var ul = document.getElementById('team');
  team.forEach(function (p) {
    ul.insertAdjacentHTML('beforeend', '<li class="' + (p[2] ? 'on' : '')
      + '"><span class="mono" data-t="n.' + p[0] + '"></span><div><b>'
      + '<span data-t="n.' + p[0] + '"></span>' + (LANG === 'ar' ? '، ' : ', ')
      + '<span data-t="r.' + p[1]
      + '"></span></b><span class="st">' + (p[2] ? '<span class="pulse">'
      + '</span>' : '') + '<span data-t="s.' + p[0] + '"></span></span>'
      + '</div></li>');
  });
  initPage();
  document.querySelectorAll('.mono').forEach(function (m) {
    m.textContent = m.textContent.trim().charAt(0);
  });
  var tick = document.getElementById('tick'), k = 1;
  tick.textContent = t('tk.1');
  if (!reduced) setInterval(function () {
    tick.classList.add('out');
    setTimeout(function () {
      k = k % 4 + 1; tick.textContent = t('tk.' + k);
      tick.classList.remove('out');
    }, 220);
  }, 4200);
  addEventListener('load', function () { fitThumbs(); });
  addEventListener('resize', function () { fitThumbs(); });
  fitThumbs();
})();
