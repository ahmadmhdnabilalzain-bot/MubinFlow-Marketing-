// Five full-page website concepts, drawn in SVG and CSS. No photographs.
(function () {
  var P = 'viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"';
  var art = {
    1: '<svg ' + P + '><defs><linearGradient id="g1" x1="0" y1="0" x2="0"'
      + ' y2="1"><stop offset="0" stop-color="#F6E7CC"/><stop offset="1"'
      + ' stop-color="#EBC393"/></linearGradient></defs>'
      + '<rect width="400" height="300" fill="url(#g1)"/>'
      + '<circle cx="290" cy="96" r="44" fill="#1B2A55"/>'
      + '<path d="M0 190C80 150 140 170 210 190S340 200 400 160V300H0Z"'
      + ' fill="#33467A"/><path d="M0 230C90 190 170 220 250 232S350 220'
      + ' 400 205V300H0Z" fill="#1B2A55"/>'
      + '<path d="M0 270C120 245 240 275 400 250V300H0Z" fill="#101A3A"/>'
      + '</svg>',
    2: '<svg ' + P + '><rect width="400" height="300" fill="#0E3A2D"/>'
      + [-60, -40, -20, 0, 20, 40, 60].map(function (a) {
        return '<ellipse cx="200" cy="40" rx="9" ry="150" fill="#1C6A4F"'
          + ' opacity=".85" transform="translate(0 150) rotate(' + a
          + ' 200 40)"/>';
      }).join('')
      + [[150, 215], [178, 232], [214, 226], [244, 240], [196, 258]]
        .map(function (p) {
          return '<ellipse cx="' + p[0] + '" cy="' + p[1]
            + '" rx="9" ry="13" fill="#D9A441"/>';
        }).join('') + '</svg>',
    3: '<svg ' + P + '><rect width="400" height="300" fill="#101012"/>'
      + [150, 118, 86, 54].map(function (r, i) {
        return '<path d="M' + (200 - r) + ' 300V' + (170) + 'A' + r + ' '
          + r + ' 0 0 1 ' + (200 + r) + ' 170V300" fill="none"'
          + ' stroke="#F2A93B" stroke-width="' + (3 - i * .5)
          + '" opacity="' + (1 - i * .18) + '"/>';
      }).join('')
      + '<path d="M0 300H400" stroke="#F2A93B" stroke-width="2"/></svg>',
    4: '<svg ' + P + '><rect width="400" height="300" fill="#FFC93C"/>'
      + '<rect x="30" y="40" width="130" height="130" fill="#2433FF"/>'
      + '<circle cx="262" cy="105" r="65" fill="#0E0F12"/>'
      + '<path d="M30 300V210A90 90 0 0 1 120 300Z" fill="#FF6FA5"/>'
      + '<path d="M290 300V230H400V300Z" fill="#2433FF"/>'
      + '<circle cx="190" cy="250" r="34" fill="#FFF"/>'
      + '<rect x="320" y="30" width="50" height="50" fill="#FF6FA5"/></svg>',
    5: '<svg ' + P + '><defs><radialGradient id="g5" cx=".35" cy=".3"'
      + ' r=".8"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".6"'
      + ' stop-color="#DCE5EE"/><stop offset="1" stop-color="#B9C8D8"/>'
      + '</radialGradient></defs><rect width="400" height="300"'
      + ' fill="#E9EEF3"/>'
      + [130, 105, 80].map(function (r, i) {
        return '<circle cx="200" cy="150" r="' + r + '" fill="none"'
          + ' stroke="#9FB2C7" stroke-width="1" opacity="' + (.8 - i * .2)
          + '"/>';
      }).join('')
      + '<circle cx="200" cy="150" r="58" fill="url(#g5)"/>'
      + '<ellipse cx="200" cy="232" rx="50" ry="6" fill="#9FB2C7"'
      + ' opacity=".35"/></svg>'
  };
  function box(i) {
    return '<i class="cp-box"><b class="cp-ph"></b><span data-t="p.d' + i
      + '"></span><em data-t="p.dp"></em></i>';
  }
  window.conceptPage = function (n) {
    return '<div class="cp cp' + n + '"><div class="cp-nav">'
      + '<b data-t="p.brand">'
      + '</b><span data-t="p.n1"></span><span data-t="p.n2"></span>'
      + '<span data-t="p.n3"></span></div><section class="cp-hero">'
      + '<div class="cp-art">' + art[n] + '</div><div class="cp-copy">'
      + '<h4 data-t="p.h' + n + '"></h4><p data-t="p.sub"></p>'
      + '<u data-t="p.cta"></u></div></section>'
      + '<section class="cp-row">' + box(1) + box(2) + box(3) + '</section>'
      + '<section class="cp-mid"><p data-t="p.mid"></p></section>'
      + '<footer class="cp-foot"><b data-t="p.brand"></b>'
      + '<span data-t="p.foot"></span></footer></div>';
  };
})();
// Miniature of a concept page: 1000px design scaled into its box.
window.thumb = function (n) {
  return '<div class="thumb"><div class="cpw tin">' + conceptPage(n)
    + '</div></div>';
};
window.fitThumbs = function (scope) {
  (scope || document).querySelectorAll('.thumb').forEach(function (b) {
    var s = b.clientWidth / 1000;
    var c = b.firstChild;
    c.style.transform = 'scale(' + s + ')';
    b.style.height = (c.offsetHeight * s) + 'px';
  });
};
