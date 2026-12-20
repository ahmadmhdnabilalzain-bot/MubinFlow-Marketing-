// One icon set: 24 grid, 1.5 stroke, round caps. Sizes 16, 20, 24 only.
(function () {
  var d = {
    home: 'M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z',
    chat: 'M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H10l-5 4v-4a1 1 0 0 1-1-1V6'
      + 'a1 1 0 0 1 1-1z',
    grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    pulse: 'M3 12h4l3-7 4 14 3-7h4',
    help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5'
      + ' 2.3c-.7.4-1 .9-1 1.7M12 17h.01',
    card: 'M3 6h18v12H3zM3 10h18M7 15h3',
    check: 'M5 12.5l4.5 4.5L19 7.5',
    download: 'M12 4v11m0 0l-4-4m4 4l4-4M5 20h14',
    send: 'M4 12l16-8-6 16-3-7z',
    plus: 'M12 5v14M5 12h14',
    alert: 'M12 4l9 16H3zM12 10v4m0 3h.01',
    offline: 'M3 3l18 18M8.5 8.5A9 9 0 0 0 3 11m5 3a5 5 0 0 1 4-2m5.5.5'
      + 'A9 9 0 0 0 12 10M12 19h.01',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
    file: 'M7 3h7l5 5v13H7zM14 3v5h5',
    lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',
    arrow: 'M5 12h14m-5-5l5 5-5 5',
    chevron: 'M6 9l6 6 6-6',
    mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
    refresh: 'M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5',
    moon: 'M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z',
    image: 'M3 5h18v14H3zM3 16l5-5 5 5 3-3 5 5M9 9h.01',
  };
  var sp = '<svg width="0" height="0" style="position:absolute" '
    + 'aria-hidden="true">';
  Object.keys(d).forEach(function (k) {
    sp += '<symbol id="i-' + k + '" viewBox="0 0 24 24" fill="none" '
      + 'stroke="currentColor" stroke-width="1.5" stroke-linecap="round" '
      + 'stroke-linejoin="round"><path d="' + d[k] + '"/></symbol>';
  });
  document.body.insertAdjacentHTML('afterbegin', sp + '</svg>');
  window.ic = function (n, s) {
    s = s || 20;
    return '<svg class="ic' + (n === 'arrow' ? ' dir' : '') + '" width="' + s
      + '" height="' + s + '" aria-hidden="true"><use href="#i-' + n
      + '"/></svg>';
  };
})();
