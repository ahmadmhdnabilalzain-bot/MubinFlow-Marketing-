(function () {
  var threads = [
    { t: 'm.t1', p: 'm.p1', ms: [
      ['khalid', 'am', 'm1', '09:05'], ['rania', 'cd', 'm2', '09:40'],
      ['me', '', 'm3', '10:02'], ['omar', 'ad', 'm4', '10:10']] },
    { t: 'm.t2', p: 'm.p2', ms: [['khalid', 'am', 'm5', '20 Dec']] }
  ];
  var cur = 0, log = document.getElementById('log');
  var tl = document.getElementById('tl');
  function entry(m, i) {
    var me = m[0] === 'me';
    var name = me ? t('m.you') : t('n.' + m[0]);
    var role = me ? '' : '<span>' + t('r.' + m[1]) + '</span>';
    return '<article class="m' + (me ? ' mine' : '') + '" style="--i:' + i
      + '"><span class="mono">' + name.charAt(0) + '</span><div><header>'
      + '<b>' + name + '</b>' + role + '<time>' + m[3] + '</time></header>'
      + '<p>' + t(m[2]) + '</p></div></article>';
  }
  function draw() {
    tl.innerHTML = threads.map(function (h, i) {
      return '<li class="' + (i === cur ? 'on' : '') + '" data-i="' + i
        + '"><b>' + t(h.t) + '</b><span>' + t(h.p) + '</span></li>';
    }).join('');
    log.innerHTML = threads[cur].ms.map(entry).join('');
    tl.querySelectorAll('li').forEach(function (li) {
      li.onclick = function () { cur = +li.dataset.i; draw(); };
    });
  }
  initPage();
  draw();
  var form = document.getElementById('comp');
  var txt = document.getElementById('txt');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = txt.value.trim();
    if (!v) return;
    var el = document.createElement('div');
    log.insertAdjacentHTML('beforeend', entry(['me', '', 'x', '10:24'], 0));
    log.lastElementChild.querySelector('p').textContent = v;
    txt.value = '';
    var ty = document.createElement('div');
    ty.className = 'typing';
    ty.innerHTML = '<i></i><i></i><i></i><span>' + t('m.typing') + '</span>';
    log.appendChild(ty);
    setTimeout(function () {
      ty.remove();
      log.insertAdjacentHTML('beforeend', entry(['khalid', 'am', 'm.reply',
        '10:24'], 0));
    }, reduced ? 300 : 1800);
  });
})();
