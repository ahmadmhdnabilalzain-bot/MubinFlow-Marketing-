/* Stroke icon set, 24px grid. MF.icon(name, cls) returns an <svg>. */
(function () {
  var P = {
    home: 'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z',
    orders: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5',
    msg: 'M4 5h16v11H9l-5 4z',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.5-6 8-6s8 2 8 6',
    arrow: 'M5 12h14M13 6l6 6-6 6',
    back: 'M19 12H5M11 6l-6 6 6 6',
    check: 'M5 12.5l4.5 4.5L19 7.5',
    close: 'M6 6l12 12M18 6L6 18',
    phone:
      'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2',
    desk: 'M3 5h18v11H3zM8 20h8M12 16v4',
    send: 'M4 12l16-8-6 16-3-7z',
    clip:
      'M20 11l-8 8a5 5 0 0 1-7-7l8-8a3.5 3.5 0 0 1 5 5l-8 8a2 2 0 0 1-3-3l7-7',
    lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',
    mail: 'M3 6h18v12H3zM3 7l9 7 9-7',
    cd: 'M12 3l3 6 6 1-4.5 4 1.2 6.2L12 17l-5.7 3.2L7.5 14 3 10l6-1z',
    pen: 'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4',
    frame: 'M4 4h16v16H4zM4 9h16M9 9v11',
    code: 'M9 7l-5 5 5 5M15 7l5 5-5 5M13.5 5l-3 14',
    shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
    chat: 'M4 6h16v10H10l-4 4v-4H4z',
    quote: 'M5 17c0-4 1-7 4-9M13 17c0-4 1-7 4-9M5 17h4v-4M13 17h4v-4',
    search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5',
    globe:
      'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
    eye:
      'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
    flag: 'M5 21V4M5 5h12l-2 4 2 4H5',
    star: 'M12 3l2.5 6 6.5.5-5 4.3 1.6 6.4L12 17l-5.6 3.2L8 13.8 3 9.5 9.5 9z'
  };
  window.MF = window.MF || {};
  MF.icon = function (n, cls) {
    return '<svg class="ico ' + (cls || '') + '" viewBox="0 0 24 24" ' +
      'aria-hidden="true"><path d="' + P[n] + '"/></svg>';
  };
})();
