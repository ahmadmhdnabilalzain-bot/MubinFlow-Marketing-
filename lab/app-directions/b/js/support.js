(function () {
  var f = document.getElementById('faq');
  [1, 2, 3].forEach(function (i) {
    f.insertAdjacentHTML('beforeend', '<details' + (i === 1 ? ' open' : '')
      + '><summary>' + t('su.q' + i) + ic('chevron') + '</summary><p>'
      + t('su.a' + i) + '</p></details>');
  });
  document.getElementById('sf').onsubmit = function (e) {
    e.preventDefault();
    e.target.hidden = true;
    document.getElementById('sok').hidden = false;
    document.getElementById('sr').innerHTML = CHECK;
  };
  initPage();
})();
