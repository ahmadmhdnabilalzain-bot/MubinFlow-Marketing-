(function () {
  var tl = document.getElementById('tl');
  [['done', 1], ['done', 2], ['now', 3], ['', 4], ['', 5]].forEach(
    function (s, i) {
      var icn = s[0] === 'done' ? ic('check', 16) : s[0] === 'now'
        ? ic('pulse', 16) : ic('clock', 16);
      tl.insertAdjacentHTML('beforeend', '<li class="' + s[0] + '"><span '
        + 'class="dot">' + icn + '</span><div><b>' + t('pr.s' + s[1])
        + '</b></div></li>');
    });
  var pg = document.getElementById('pgs');
  [1, 2, 3, 4, 5].forEach(function (i) {
    pg.insertAdjacentHTML('beforeend', '<span class="tag' + (i < 4 ? ' ok'
      : '') + '">' + (i < 4 ? ic('check', 16) : i === 4 ? '<span class='
      + '"pulse"></span>' : '') + t('pr.p' + i) + '</span>');
  });
  var feed = document.getElementById('feed');
  function item(k, time) {
    feed.insertAdjacentHTML('afterbegin', '<li><span>' + t(k) + '</span>'
      + '<time class="num">' + time + '</time></li>');
  }
  item('pr.f3', '10:05'); item('pr.f2', '10:31'); item('pr.f1', '10:42');
  setTimeout(function () {
    item('pr.f4', '10:51');
    document.getElementById('bar').style.setProperty('--w', '64%');
  }, reduced ? 0 : 900);
  initPage();
})();
