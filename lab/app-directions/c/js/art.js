/* Five placeholder full-page concepts, drawn in CSS and SVG.
   Latin brand letters only; no Arabic inside the art; no photographs. */
(function () {
  var W = 1000;
  var P = [
    { n: 'dune', bg: '#EBD9B8', ink: '#3B2A14', ac: '#B8742A', sec: '#F6EBD3' },
    { n: 'mash', bg: '#14110D', ink: '#F1E4C6', ac: '#C9922F', sec: '#1E1A14' },
    { n: 'oasis', bg: '#F3EEDD', ink: '#12302A', ac: '#1F5B4B', sec: '#E3EAD9' },
    { n: 'souk', bg: '#F1D9C7', ink: '#4A1B14', ac: '#C2492F', sec: '#E9BFA4' },
    { n: 'pearl', bg: '#E8EDF0', ink: '#1E2A33', ac: '#7C93A6', sec: '#F7F9FA' }
  ];
  function bar(w, h, c, o) { return '<i class="b" style="width:' + w + '%;height:' +
    h + 'px;background:' + c + ';opacity:' + (o || 1) + '"></i>'; }
  function bottle(c, a, s) { return '<svg viewBox="0 0 100 160" style="width:' +
    s + 'px"><rect x="38" y="4" width="24" height="22" rx="3" fill="' + a +
    '"/><rect x="44" y="26" width="12" height="14" fill="' + c + '" ' +
    'opacity=".6"/><rect x="14" y="40" width="72" height="116" rx="22" ' +
    'fill="' + c + '"/><rect x="26" y="60" width="48" height="52" rx="4" ' +
    'fill="none" stroke="' + a + '" stroke-width="1.5"/></svg>'; }
  function arch(c, w, h) { return '<svg viewBox="0 0 100 150" style="width:' + w +
    'px;height:' + h + 'px"><path d="M4 150V50C4 22 24 4 50 4s46 18 46 46v100z" ' +
    'fill="' + c + '"/></svg>'; }
  function lattice(c, o) { return '<svg class="lat" width="100%" height="100%">' +
    '<defs><pattern id="l' + o + '" width="64" height="64" ' +
    'patternUnits="userSpaceOnUse"><rect x="16" y="16" width="32" height="32" ' +
    'fill="none" stroke="' + c + '"/><path d="M32 6 58 32 32 58 6 32z" ' +
    'fill="none" stroke="' + c + '"/></pattern></defs><rect width="100%" ' +
    'height="100%" fill="url(#l' + o + ')" opacity=".35"/></svg>'; }
  function grid(p, k, sq) { var o = ''; for (var i = 0; i < k; i++) o +=
    '<div class="cell" style="background:' + p.sec + '">' + (sq ? bottle(p.ac,
    p.ink, 54) : arch(p.ac, 64, 96)) + bar(60, 12, p.ink, .8) + bar(34, 9,
    p.ink, .4) + '</div>'; return o; }
  var HERO = [
    function (p) { return '<div class="hero" style="background:linear-gradient(' +
      '#F3E2C0,' + p.bg + ')"><svg class="dunes" viewBox="0 0 1000 300" ' +
      'preserveAspectRatio="none"><path d="M0 220C200 120 380 260 560 180s330' +
      '-90 440-20v140H0z" fill="#D8B987"/><path d="M0 270C240 190 420 300 650 ' +
      '230s260-40 350 0v70H0z" fill="#C79B5C"/></svg><div class="mid">' +
      bar(14, 14, p.ac) + '<b class="mk" style="color:' + p.ink + '">NOOR</b>' +
      bar(46, 14, p.ink, .55) + bar(30, 14, p.ink, .35) + '</div>' +
      '<div class="obj">' + bottle(p.ac, p.ink, 120) + '</div></div>'; },
    function (p) { return '<div class="hero split" style="background:' + p.bg +
      '">' + lattice(p.ac, 2) + '<div class="col">' + bar(18, 12, p.ac) +
      '<b class="mk" style="color:' + p.ink + '">NOOR</b>' + bar(80, 16, p.ink,
      .8) + bar(62, 16, p.ink, .5) + '<i class="pill" style="background:' +
      p.ac + '"></i></div><div class="col r">' + arch('#2B261E', 280, 400) +
      '<div class="obj">' + bottle(p.ac, p.ink, 110) + '</div></div></div>'; },
    function (p) { return '<div class="hero" style="background:' + p.bg + '">' +
      '<div class="arches">' + arch(p.ac, 200, 360) + arch(p.sec, 240, 440) +
      arch(p.ac, 200, 360) + '</div><div class="mid low">' + '<b class="mk" ' +
      'style="color:' + p.ink + '">NOOR</b>' + bar(50, 14, p.ink, .6) + bar(
      28, 14, p.ink, .35) + '<i class="pill" style="background:' + p.ink +
      '"></i></div><div class="obj mid2">' + bottle(p.ac, p.ink, 120) + '</div>' +
      '</div>'; },
    function (p) { var l = ''; for (var i = 0; i < 9; i++) l += '<i class="lamp" ' +
      'style="left:' + (6 + i * 11) + '%;top:' + (8 + (i % 3) * 34) + 'px;' +
      'background:radial-gradient(#FFE9B0,#E58A3A 60%,transparent 72%)"></i>';
      return '<div class="hero" style="background:linear-gradient(160deg,' +
      '#E7A27F,#C2492F)">' + l + '<div class="mid">' + '<b class="mk" ' +
      'style="color:#FFF1DC">NOOR</b>' + bar(46, 14, '#FFF1DC', .8) + bar(26,
      14, '#FFF1DC', .5) + '<i class="pill" style="background:#FFF1DC"></i>' +
      '</div><div class="obj">' + bottle('#4A1B14', '#FFD9A0', 130) + '</div>' +
      '</div>'; },
    function (p) { return '<div class="hero" style="background:' + p.bg + '">' +
      '<i class="pearl"></i><div class="mid">' + bar(10, 10, p.ac) + '<b ' +
      'class="mk thin" style="color:' + p.ink + '">NOOR</b>' + bar(36, 12, p.ink,
      .5) + '</div></div>'; }
  ];
  function section(p, i) {
    if (i === 3) return '<div class="sec row" style="background:' + p.bg + '">' +
      grid(p, 3, 1) + '</div><div class="sec band" style="background:' + p.ac +
      '">' + bar(40, 18, '#FFF1DC') + bar(22, 12, '#FFF1DC', .6) + '</div>';
    if (i === 1) return '<div class="sec row" style="background:' + p.sec + '">' +
      grid(p, 3, 1) + '</div><div class="sec story" style="background:' + p.bg +
      '">' + lattice(p.ac, 3) + bar(48, 16, p.ink) + bar(70, 12, p.ink, .5) +
      bar(60, 12, p.ink, .5) + '</div>';
    if (i === 4) return '<div class="sec story" style="background:' + p.sec +
      '">' + bar(30, 14, p.ink, .8) + bar(64, 10, p.ink, .35) + bar(52, 10,
      p.ink, .35) + '</div><div class="sec row" style="background:' + p.bg +
      '">' + grid(p, 4, 1) + '</div>';
    return '<div class="sec story" style="background:' + p.sec + '">' + bar(40,
      16, p.ink) + bar(72, 12, p.ink, .5) + bar(58, 12, p.ink, .5) + '</div>' +
      '<div class="sec row" style="background:' + p.bg + '">' + grid(p, 3, 0) +
      '</div>';
  }
  function foot(p, i) { return '<div class="sec foot" style="background:' +
    (i === 1 ? '#0E0C09' : p.ink) + '">' + bar(14, 14, p.ac) + bar(30, 10,
    p.bg, .45) + bar(24, 10, p.bg, .3) + '</div>'; }
  window.ART = {
    palettes: P,
    html: function (i, mob) { var p = P[i]; return '<div class="art a' + i +
      (mob ? ' m' : '') + '" style="width:' + (mob ? 390 : W) + 'px"><div class="nav" style="background:' + p.bg +
      '">' + '<b class="mk sm" style="color:' + (i === 3 ? p.ink : p.ink) +
      '">NOOR</b>' + bar(8, 8, p.ink, .5) + bar(8, 8, p.ink, .5) + bar(8, 8,
      p.ink, .5) + '</div>' + HERO[i](p) + section(p, i) + foot(p, i) + '</div>'; },
    width: W
  };
})();
