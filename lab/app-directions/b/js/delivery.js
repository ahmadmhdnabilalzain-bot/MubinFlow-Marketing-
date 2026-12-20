(function () {
  var ul = document.getElementById('files');
  document.getElementById('live').innerHTML = CHECK;
  document.querySelector('.ar').innerHTML = ic('arrow');
  [1, 2, 3, 4].forEach(function (i) {
    ul.insertAdjacentHTML('beforeend', '<li><span class="fi">' + ic('file', 24)
      + '</span><div><b>' + t('dl.f' + i) + '</b><p class="small">' + t('dl.f'
      + i + 't') + '</p><div class="prog"><i></i></div></div><button '
      + 'class="chip">' + ic('download', 16) + '<span>' + t('dl.get')
      + '</span></button></li>');
  });
  function get(li) {
    var b = li.querySelector('button');
    if (li.classList.contains('busy') || li.dataset.done) return;
    li.classList.add('busy');
    b.querySelector('span').textContent = t('dl.ing');
    requestAnimationFrame(function () {
      li.querySelector('.prog i').style.width = '100%';
    });
    setTimeout(function () {
      li.classList.remove('busy'); li.dataset.done = 1;
      b.className = 'chip ok';
      b.innerHTML = ic('check', 16) + '<span>' + t('dl.got') + '</span>';
    }, reduced ? 100 : 1700);
  }
  ul.querySelectorAll('li').forEach(function (li) {
    li.querySelector('button').onclick = function () { get(li); };
  });
  document.getElementById('dall').onclick = function () {
    ul.querySelectorAll('li').forEach(get);
  };
  if (qs('demo') === 'busy') get(ul.children[1]);
  initPage();
})();
