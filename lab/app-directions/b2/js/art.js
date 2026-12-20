// Five concept renders, drawn procedurally (no photographs, no text).
(function () {
  var n = 0;
  function rg(id, cx, cy, r, stops) {
    return '<radialGradient id="' + id + '" cx="' + cx + '" cy="' + cy
      + '" r="' + r + '">' + stops.map(function (s) {
        return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"/>';
      }).join('') + '</radialGradient>';
  }
  var A = {
    1: function (g) {
      return rg(g, .72, .28, .9, [[0, '#F8EBD2'], [.5, '#E9BC8E'],
        [1, '#9A6342']]) + '|<rect width="400" height="260" fill="url(#'
        + g + ')"/><circle cx="288" cy="74" r="38" fill="#1B2A55"/>'
        + '<path d="M0 170C80 134 140 152 210 170S340 178 400 140V260H0Z" '
        + 'fill="#33467A"/><path d="M0 214C90 178 170 206 250 216S350 204 '
        + '400 190V260H0Z" fill="#1B2A55"/><path d="M0 246C120 224 240 250 '
        + '400 228V260H0Z" fill="#101A3A"/>';
    },
    2: function (g) {
      var f = [-50, -30, -10, 10, 30, 50].map(function (a) {
        return '<ellipse cx="200" cy="40" rx="8" ry="140" fill="#1F7A58" '
          + 'opacity=".8" transform="translate(0 130) rotate(' + a
          + ' 200 40)"/>';
      }).join('');
      return rg(g, .5, .6, .8, [[0, '#1E6B50'], [1, '#0A2B21']])
        + '|<rect width="400" height="260" fill="url(#' + g + ')"/>' + f
        + '<circle cx="168" cy="196" r="9" fill="#D9A441"/><circle cx="198" '
        + 'cy="210" r="9" fill="#D9A441"/><circle cx="228" cy="198" r="9" '
        + 'fill="#D9A441"/>';
    },
    3: function (g) {
      var r = [130, 100, 70, 40].map(function (v, i) {
        return '<path d="M' + (200 - v) + ' 260V150A' + v + ' ' + v
          + ' 0 0 1 ' + (200 + v) + ' 150V260" fill="none" '
          + 'stroke="#F7C948" stroke-width="' + (2.4 - i * .4)
          + '" opacity="' + (1 - i * .2) + '"/>';
      }).join('');
      return rg(g, .5, 1, .9, [[0, '#4A3711'], [.5, '#17161A'],
        [1, '#0C0C0F']]) + '|<rect width="400" height="260" fill="url(#' + g
        + ')"/>' + r;
    },
    4: function (g) {
      return rg(g, .3, .2, 1, [[0, '#FFE08A'], [1, '#FFC93C']])
        + '|<rect width="400" height="260" fill="url(#' + g + ')"/>'
        + '<rect x="28" y="34" width="120" height="120" fill="#2433FF"/>'
        + '<circle cx="262" cy="96" r="62" fill="#10151C"/>'
        + '<path d="M28 260V190A70 70 0 0 1 98 260Z" fill="#FF6FA5"/>'
        + '<circle cx="196" cy="214" r="30" fill="#F4F6F8"/>';
    },
    5: function (g) {
      var r = [120, 96, 74].map(function (v, i) {
        return '<circle cx="200" cy="130" r="' + v + '" fill="none" '
          + 'stroke="#9FB2C7" stroke-width=".8" opacity="' + (.8 - i * .2)
          + '"/>';
      }).join('');
      return rg(g, .5, .5, .8, [[0, '#F4F7FA'], [1, '#D2DCE6']]) + rg(g
        + 's', .35, .3, .8, [[0, '#F4F6F8'], [.6, '#D9E3EC'],
        [1, '#A9BBCD']]) + '|<rect width="400" height="260" fill="url(#' + g
        + ')"/>' + r + '<circle cx="200" cy="130" r="54" fill="url(#' + g
        + 's)"/>';
    },
  };
  window.MFArt = function (i) {
    var g = 'g' + (++n), p = A[i](g).split('|');
    return '<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" '
      + 'aria-hidden="true"><defs>' + p[0] + '</defs>' + p[1] + '</svg>';
  };
})();
