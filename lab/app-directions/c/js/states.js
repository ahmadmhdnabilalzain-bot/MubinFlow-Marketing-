/* State harness: ?state=loading|empty|error|offline on any screen.
   Loading uses skeletons (no spinners). Offline keeps saved content. */
window.MFSTATES = (function () {
  function sk(w, h, c) { return '<div class="sk ' + (c || '') + '" style="width:' + w +
    ';height:' + h + 'px"></div>'; }
  function card(n) { var o = ''; for (var i = 0; i < n; i++) o += '<div class="card">' +
    sk('40%', 24) + sk('90%', 16) + sk('70%', 16) + sk('100%', 48) + '</div>'; return o; }
  var VAR = {
    cards: function () { return '<div style="display:grid;gap:24px">' + sk('60%', 48) +
      card(3) + '</div>'; },
    chat: function () { return '<div class="card" style="gap:16px">' + sk('50%', 48) +
      sk('70%', 56) + sk('55%', 40) + sk('65%', 64) + sk('100%', 48) + '</div>'; },
    list: function () { return '<div style="display:grid;gap:16px">' + sk('50%', 48) +
      card(2) + '</div>'; }
  };
  function block(kind, page) {
    var ic = kind === 'error' ? 'alert' : 'file', pre = kind === 'error' ? 'er' : 'es.' + page;
    var act = kind === 'error' ? '<button class="btn btn-pri" id="retry">' +
      '<span data-t="er.a"></span></button>' : '<a class="btn btn-pri" href="' +
      MF.t('es.' + page + '.h') + '"><span data-t="es.' + page + '.a"></span></a>';
    return '<div class="state ' + kind + '" role="' + (kind === 'error' ? 'alert' : 'status') +
      '">' + MF.icon(ic) + '<h2 class="t4" data-t="' + pre + '.t"></h2><p class="muted" ' +
      'data-t="' + pre + '.d"></p>' + act + '</div>';
  }
  function init() {
    var s = MF.qs.get('state'), reg = document.getElementById('region');
    if (!reg) return; var page = document.body.dataset.page, saved = reg.innerHTML;
    function offline(on) { var b = document.getElementById('off');
      if (on && !b) { reg.insertAdjacentHTML('beforebegin', '<div class="banner err" id="off" ' +
        'role="status">' + MF.icon('wifioff', 's') + '<span data-t="er.off"></span></div>');
        MF.apply(document.getElementById('off')); document.querySelectorAll('.btn-pri,.btn-dark')
        .forEach(function (x) { x.setAttribute('aria-disabled', 'true'); }); }
      if (!on && b) { b.remove(); document.querySelectorAll('[aria-disabled]')
        .forEach(function (x) { x.removeAttribute('aria-disabled'); }); } }
    window.addEventListener('offline', function () { offline(true); });
    window.addEventListener('online', function () { offline(false); });
    if (s === 'offline') setTimeout(function () { offline(true); }, 0);
    if (s === 'loading' || s === 'empty' || s === 'error') document.querySelectorAll('.dock')
      .forEach(function (d) { d.hidden = true; });
    if (s === 'loading') { reg.setAttribute('aria-busy', 'true');
      reg.innerHTML = VAR[reg.dataset.sk || 'cards'](); }
    if (s === 'empty' || s === 'error') { reg.innerHTML = block(s, page); MF.apply(reg);
      var r = document.getElementById('retry'); if (r) r.onclick = function () {
        location.search = location.search.replace(/&?state=[a-z]+/, ''); }; }
    if (s && document.body.dataset.page === 'signin') return;
    reg.dataset.saved = saved.length;
  }
  return { init: init };
})();
