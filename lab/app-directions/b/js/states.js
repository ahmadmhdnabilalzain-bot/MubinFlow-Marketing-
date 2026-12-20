(function () {
  var g = document.getElementById('sg');
  function card(k, icon, cls, body) {
    g.insertAdjacentHTML('beforeend', '<article class="card"><span class="ring '
      + cls + '">' + ic(icon, 24) + '</span><h2 class="display d3">' + t(k)
      + '</h2>' + body + '</article>');
  }
  card('st.empty', 'chat', '', '<p class="small">' + t('st.emptyP') + '</p>');
  card('st.load', 'clock', '', '<span class="skel" style="display:block;'
    + 'width:80%;height:20px"></span><span class="skel" style="display:block;'
    + 'width:60%;height:20px"></span><span class="skel" style="display:block;'
    + 'width:70%;height:20px"></span>');
  card('st.err', 'alert', 'bad', '<p class="small">' + t('st.errP') + '</p>'
    + '<button class="chip">' + ic('refresh', 16) + t('g.retry')
    + '</button>');
  card('st.ok', 'check', 'ok', '<p class="small">' + t('st.okP') + '</p>');
  card('st.off', 'offline', '', '<p class="small">' + t('st.offP') + '</p>');

  initPage();
})();
