(function () {
  var st = document.getElementById('stages');
  [1, 2, 3, 4, 5].forEach(function (i) {
    st.insertAdjacentHTML('beforeend', '<li class="' + (i < 4 ? 'done' : i === 4
      ? 'now' : '') + '" data-t="st.' + i + '"></li>');
  });
  document.getElementById('site').innerHTML = conceptPage(3);
  var stage = document.getElementById('stage');
  document.querySelectorAll('.seg button').forEach(function (b) {
    b.onclick = function () {
      document.querySelectorAll('.seg button').forEach(function (x) {
        x.classList.toggle('on', x === b);
      });
      stage.classList.toggle('p', b.dataset.w === 'p');
    };
  });
  initPage();
  document.querySelectorAll('.monos i').forEach(function (m) {
    m.textContent = m.textContent.charAt(0);
  });
  var used = 0, note = document.getElementById('note');
  function send() {
    if (used >= 3) return;
    used++;
    document.getElementById('used').textContent = used;
    document.querySelectorAll('#dots i').forEach(function (d, i) {
      d.classList.toggle('u', i < used);
    });
    document.getElementById('resp').hidden = false;
    note.value = '';
  }
  document.getElementById('send').onclick = send;
  var veil = document.getElementById('veil');
  document.getElementById('approve').onclick = function () {
    openSheet(veil); document.getElementById('yes').focus();
  };
  document.getElementById('no').onclick = function () { closeSheet(veil); };
  document.getElementById('yes').onclick = function () {
    closeSheet(veil);
    var go = document.getElementById('go');
    go.classList.add('done');
    go.innerHTML = '<div class="seal">' + CHECK + '</div><h2 class="display'
      + ' d3">' + t('j.apprD') + '</h2>';
  };
  if (new URLSearchParams(location.search).get('demo') === 'sent') {
    note.value = LANG === 'ar' ? 'ابدأوا صفحة الإهداء بالعلبة الذهبية.'
      : 'Lead the gifting page with the gold box.';
    send();
    document.getElementById('ask').scrollIntoView({ block: 'center' });
  }
})();
