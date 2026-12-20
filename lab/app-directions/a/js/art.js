/* Placeholder concept art: five full-page layouts, drawn in SVG. */
(function () {
  var W = 640, H = 1000;
  var PAL = [
    { n: 'Dunes', bg: '#f3e6cc', fg: '#3a2a18', acc: '#c9803a',
      soft: '#e6cfa3', dk: '#5b3d22' },
    { n: 'Oud', bg: '#0d0a08', fg: '#f3e7cf', acc: '#e9bc52',
      soft: '#1d1611', dk: '#0d0a08' },
    { n: 'Majlis', bg: '#0f3b3a', fg: '#f1eadb', acc: '#d9a233',
      soft: '#14504d', dk: '#0b2a2a' },
    { n: 'Mirage', bg: '#f6e9ee', fg: '#2c2340', acc: '#d4577a',
      soft: '#ffffff', dk: '#2c2340' },
    { n: 'Atelier', bg: '#efece6', fg: '#121212', acc: '#c8452d',
      soft: '#dcd7cd', dk: '#121212' }];
  function bars(x, y, ws, h, c, o, ctr) {
    return ws.map(function (w, i) {
      var xx = ctr ? x - w / 2 : x;
      return '<rect x="' + xx + '" y="' + (y + i * (h + 10)) + '" width="' + w +
        '" height="' + h + '" rx="' + h / 2 + '" fill="' + c +
        '" opacity="' + (o || 1) + '"/>';
    }).join('');
  }
  function bottle(x, y, s, fill, stroke) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" ' +
      'fill="' + fill + '" stroke="' + stroke + '" stroke-width="2">' +
      '<rect x="-14" y="-96" width="28" height="30" rx="4"/>' +
      '<rect x="-8" y="-66" width="16" height="14"/>' +
      '<rect x="-40" y="-52" width="80" height="112" rx="22"/>' +
      '<rect x="-24" y="-12" width="48" height="26" rx="4" ' +
      'fill="none" opacity=".6"/></g>';
  }
  var HERO = [
    function (p) {
      return '<defs><linearGradient id="d1" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#f6c98a"/><stop offset="1" ' +
        'stop-color="#f3e6cc"/></linearGradient></defs>' +
        '<rect y="56" width="640" height="374" fill="url(#d1)"/>' +
        '<circle cx="470" cy="210" r="96" fill="#e9a35a" opacity=".85"/>' +
        '<path d="M0 360C120 300 220 340 330 330S540 290 640 330V430H0z" ' +
        'fill="' + p.soft + '"/><path d="M0 400C160 350 300 390 440 372S580 ' +
        '360 640 380V430H0z" fill="' + p.acc + '" opacity=".75"/>' +
        bottle(490, 330, .95, p.dk, p.dk);
    },
    function (p) {
      return '<defs><radialGradient id="o1" cx=".7" cy=".5" r=".6">' +
        '<stop offset="0" stop-color="#e9bc52" stop-opacity=".45"/>' +
        '<stop offset="1" stop-color="#e9bc52" stop-opacity="0"/>' +
        '</radialGradient></defs><rect y="56" width="640" height="374" ' +
        'fill="url(#o1)"/><path d="M0 330H640M0 350H640" stroke="' + p.acc +
        '" opacity=".25"/>' + bottle(470, 300, 1.35, 'none', p.acc) +
        '<circle cx="470" cy="255" r="150" fill="none" stroke="' + p.acc +
        '" opacity=".25"/><circle cx="470" cy="255" r="200" fill="none" ' +
        'stroke="' + p.acc + '" opacity=".12"/>';
    },
    function (p) {
      return '<rect x="330" y="56" width="310" height="374" fill="url(#pt3)"/>' +
        '<path d="M400 410V210a70 70 0 0 1 140 0v200z" fill="' + p.bg +
        '" stroke="' + p.acc + '" stroke-width="3"/>' +
        '<path d="M418 410V212a52 52 0 0 1 104 0v198z" fill="' + p.soft + '"/>' +
        bottle(470, 360, .8, p.acc, p.acc);
    },
    function (p) {
      return '<defs><filter id="b4"><feGaussianBlur stdDeviation="30"/>' +
        '</filter></defs><g filter="url(#b4)"><circle cx="420" cy="210" r="110" ' +
        'fill="#f4a58a"/><circle cx="540" cy="300" r="90" fill="#d4577a"/>' +
        '<circle cx="330" cy="330" r="80" fill="#b9a0f0"/></g>' +
        '<rect x="360" y="180" width="200" height="200" rx="28" fill="#fff" ' +
        'opacity=".45" stroke="#fff"/>' + bottle(460, 300, .85, '#fff',
        p.acc);
    },
    function (p) {
      return '<circle cx="470" cy="250" r="150" fill="' + p.fg + '"/>' +
        '<rect x="330" y="300" width="150" height="130" fill="' + p.acc + '"/>' +
        '<path d="M300 130H640M300 190H640M300 250H640M300 310H640" ' +
        'stroke="' + p.fg + '" opacity=".15"/>' +
        bottle(470, 270, .9, p.bg, p.bg);
    }];
  var TILE = [
    function (p, x) { return '<rect x="' + x + '" y="470" width="170" ' +
      'height="150" rx="24" fill="' + p.soft + '"/><circle cx="' + (x + 85) +
      '" cy="545" r="38" fill="' + p.acc + '" opacity=".8"/>'; },
    function (p, x) { return '<rect x="' + x + '" y="470" width="170" ' +
      'height="150" fill="' + p.soft + '" stroke="' + p.acc + '" ' +
      'stroke-opacity=".4"/><path d="M' + (x + 30) + ' 590H' + (x + 140) +
      '" stroke="' + p.acc + '"/>' + bottle(x + 85, 565, .5, 'none', p.acc); },
    function (p, x) { return '<path d="M' + x + ' 620V540a85 85 0 0 1 170 0v80z" ' +
      'fill="' + p.soft + '" stroke="' + p.acc + '"/>'; },
    function (p, x) { return '<rect x="' + x + '" y="470" width="170" ' +
      'height="150" rx="30" fill="#fff" opacity=".55" stroke="#fff"/>' +
      '<circle cx="' + (x + 85) + '" cy="545" r="30" fill="' + p.acc +
      '" opacity=".5"/>'; },
    function (p, x) { return '<rect x="' + x + '" y="470" width="170" ' +
      'height="150" fill="' + p.soft + '"/><rect x="' + x + '" y="470" ' +
      'width="60" height="60" fill="' + p.acc + '"/>'; }];
  var BAND = [
    function (p) { return '<rect y="670" width="640" height="170" ' +
      'fill="' + p.soft + '"/><path d="M0 790C120 740 240 800 360 770S560 ' +
      '740 640 780V840H0z" fill="' + p.acc + '" opacity=".6"/>'; },
    function (p) { return '<rect y="670" width="640" height="170" ' +
      'fill="' + p.soft + '"/><path d="M0 700H640M0 730H640M0 760H640M0 ' +
      '790H640M0 820H640" stroke="' + p.acc + '" opacity=".22"/>'; },
    function (p) { return '<rect y="670" width="640" height="170" ' +
      'fill="url(#pt3)"/>'; },
    function (p) { return '<rect y="670" width="640" height="170" ' +
      'fill="#fbd6dc"/><circle cx="160" cy="760" r="90" fill="#b9a0f0" ' +
      'opacity=".6"/><circle cx="400" cy="740" r="70" fill="#f4a58a" ' +
      'opacity=".7"/>'; },
    function (p) { return '<rect y="670" width="640" height="170" ' +
      'fill="' + p.fg + '"/><circle cx="520" cy="755" r="62" fill="' +
      p.acc + '"/>'; }];
  MF.art = function (n, part) {
    var p = PAL[n - 1], left = n === 5 || n === 1 ? 40 : 40;
    var star = '<rect x="10" y="10" width="20" height="20"/><rect x="10" ' +
      'y="10" width="20" height="20" transform="rotate(45 20 20)"/>';
    var s = '<svg viewBox="0 0 ' + W + ' ' + (part ? 430 : H) + '" ' +
      'xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMin ' +
      'slice" aria-hidden="true" focusable="false"><defs><pattern id="pt3" ' +
      'width="40" height="40" patternUnits="userSpaceOnUse"><g fill="none" ' +
      'stroke="#d9a233" stroke-opacity=".45">' + star + '</g></pattern></defs>' +
      '<rect width="640" height="1000" fill="' + p.bg + '"/>' +
      bars(left, 22, [70], 12, p.fg) + [340, 400, 460].map(function (x) {
        return '<rect x="' + x + '" y="24" width="44" height="8" ' +
          'rx="4" fill="' + p.fg + '" opacity=".5"/>';
      }).join('') +
      '<rect x="540" y="14" width="64" height="28" rx="14" fill="' + p.acc + '"/>' +
      HERO[n - 1](p) + bars(left, 150, [250, 200, 140], 22, p.fg, .95) +
      bars(left, 280, [220, 180], 8, p.fg, .4) +
      '<rect x="' + left + '" y="340" width="120" height="38" rx="19" ' +
      'fill="' + p.acc + '"/>';
    if (!part) {
      [40, 235, 430].forEach(function (x, i) {
        s += TILE[n - 1](p, x) + bars(x, 636, [120, 70], 8, p.fg, .45);
      });
      s += BAND[n - 1](p) + bars(320, 872, [260, 170], 12, p.fg, .85, 1) +
        '<rect x="260" y="930" width="120" height="34" rx="17" fill="' +
        p.acc + '"/><rect y="976" width="640" height="24" fill="' + p.soft +
        '" opacity=".7"/>';
    }
    return s + '</svg>';
  };
  MF.concepts = PAL.map(function (p) { return p.n; });
})();
