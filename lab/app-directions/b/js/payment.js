(function () {
  var sum = document.getElementById('sum');
  ['pay.i1', 'pay.i2', 'pay.i3'].forEach(function (k) {
    sum.insertAdjacentHTML('beforeend', '<li>' + ic('check') + '<span>'
      + t(k) + '</span></li>');
  });
  document.querySelector('.ic-l').innerHTML = ic('lock');
  document.querySelector('.ar').innerHTML = ic('arrow');
  var err = document.getElementById('err'), btn = document.getElementById('pay');
  var tag = err.firstElementChild;
  if (qs('state') === 'error') {
    err.hidden = false;
    tag.innerHTML = ic('alert', 16) + t('pay.err');
  }
  function ok() {
    document.getElementById('pf').hidden = true;
    document.querySelector('.price').hidden = true;
    document.querySelector('.sum + .price + p').hidden = true;
    document.getElementById('ok').hidden = false;
    document.getElementById('okr').innerHTML = CHECK;
  }
  document.getElementById('pf').onsubmit = function (e) {
    e.preventDefault();
    err.hidden = true;
    btn.disabled = true;
    btn.querySelector('[data-t]').textContent = t('pay.wait');
    setTimeout(ok, reduced ? 200 : 1600);
  };
  if (qs('state') === 'success') ok();
  initPage();
})();
