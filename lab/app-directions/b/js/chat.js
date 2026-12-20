(function () {
  var box = document.getElementById('chat'), st = qs('state');
  function bub(who, key) {
    var me = who === 'me';
    var name = me ? t('m.you') : t('n.khalid') + (LANG === 'ar' ? '، ' : ', ')
      + t('r.am');
    return '<div class="bub' + (me ? ' mine' : '') + '"><span class="mono">'
      + (me ? t('m.you') : t('n.khalid')).charAt(0) + '</span><div>'
      + '<p class="small">' + name + '</p><p>' + t(key) + '</p></div></div>';
  }
  if (st === 'loading') {
    box.innerHTML = [1, 2, 3].map(function () {
      return '<div class="bub"><span class="skel" style="width:40px;'
        + 'height:40px;border-radius:50%"></span><div><span class="skel" '
        + 'style="display:block;width:30%;margin-bottom:12px"></span>'
        + '<span class="skel" style="display:block;width:80%;height:24px;'
        + 'margin-bottom:8px"></span><span class="skel" style="display:'
        + 'block;width:55%;height:24px"></span></div></div>';
    }).join('');
  } else if (st === 'empty') {
    box.innerHTML = '<div class="bub"><span class="ring">' + ic('chat', 24)
      + '</span><p class="small" style="align-self:center">' + t('ch.empty')
      + '</p></div>';
  } else {
    box.innerHTML = bub('k', 'ch.k1') + bub('me', 'ch.c1') + bub('k', 'ch.k2');
  }
  if (st === 'error') {
    box.insertAdjacentHTML('beforeend', '<div class="bub mine"><span '
      + 'class="mono">' + ic('alert') + '</span><div><p class="small">'
      + t('g.err') + '</p><button class="chip" id="rt">' + ic('refresh', 16)
      + ' ' + t('g.retry') + '</button></div></div>');
  }
  var dl = document.getElementById('dl');
  [1, 2, 3, 4].forEach(function (i) {
    dl.insertAdjacentHTML('beforeend', '<div><dt>' + t('ch.b' + i)
      + '</dt><dd>' + t('ch.b' + i + 'v') + '</dd></div>');
  });
  var q = document.getElementById('quick');
  if (!st) {
    ['ch.q1', 'ch.q2'].forEach(function (k) {
      var b = document.createElement('button');
      b.className = 'chip'; b.textContent = t(k);
      b.onclick = function () {
        q.remove();
        box.insertAdjacentHTML('beforeend', bub('me', k));
      };
      q.appendChild(b);
    });
  }
  document.querySelector('.ibtn').innerHTML = ic('send');
  document.getElementById('f').onsubmit = function (e) {
    e.preventDefault();
    var v = document.getElementById('in').value.trim();
    if (!v) return;
    box.insertAdjacentHTML('beforeend', bub('me', 'x'));
    box.lastElementChild.querySelector('p:last-child').textContent = v;
    document.getElementById('in').value = '';
  };
  document.getElementById('conf').onclick = function () {
    location.href = 'concepts.html?lang=' + LANG;
  };
  initPage();
})();
