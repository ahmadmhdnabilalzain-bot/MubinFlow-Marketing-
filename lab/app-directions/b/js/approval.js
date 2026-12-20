(function () {
  var art = [
    '<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><rect '
    + 'width="100" height="100" fill="#101012"/><path d="M20 100V55a30 30 0 '
    + '0 1 60 0v45" fill="none" stroke="#F2A93B" stroke-width="2"/><path '
    + 'd="M34 100V58a16 16 0 0 1 32 0v42" fill="none" stroke="#F2A93B" '
    + 'stroke-width="1.5" opacity=".6"/></svg>',
    '<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><rect '
    + 'width="100" height="100" fill="#0E3A2D"/><circle cx="50" cy="50" '
    + 'r="26" fill="#D9A441"/><circle cx="50" cy="50" r="12" fill="#0E3A2D"'
    + '/></svg>',
    '<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><rect '
    + 'width="100" height="100" fill="#FFC93C"/><rect x="12" y="12" '
    + 'width="40" height="40" fill="#2433FF"/><circle cx="68" cy="66" '
    + 'r="22" fill="#0E0F12"/></svg>'];
  var box = document.getElementById('posts'), n = 0;
  [1, 2, 3].forEach(function (i) {
    box.insertAdjacentHTML('beforeend', '<article class="post" data-i="' + i
      + '"><div class="pic">' + art[i - 1] + '</div><span class="tag">'
      + ic('clock', 16) + t('ap.wait') + ' · ' + t('ap.ch') + '</span><p>'
      + t('ap.t' + i) + '</p><div class="rowx"><button class="btn" '
      + 'data-a>' + ic('check') + t('ap.ok') + '</button><button class="chip"'
      + '>' + t('ap.chg') + '</button></div></article>');
  });
  function count() {
    n = box.querySelectorAll('.done').length;
    document.getElementById('cnt').textContent = n + ' ' + t('ap.of')
      + ' 3 ' + t('ap.sum');
  }
  function approve(p) {
    p.classList.add('done');
    p.querySelector('.tag').innerHTML = ic('check', 16) + t('ap.done');
    p.querySelector('[data-a]').disabled = true;
    count();
  }
  box.querySelectorAll('[data-a]').forEach(function (b) {
    b.onclick = function () { approve(b.closest('.post')); };
  });
  document.getElementById('all').onclick = function () {
    box.querySelectorAll('.post').forEach(approve);
  };
  if (qs('demo') === 'one') approve(box.firstElementChild);
  count();
  initPage();
})();
