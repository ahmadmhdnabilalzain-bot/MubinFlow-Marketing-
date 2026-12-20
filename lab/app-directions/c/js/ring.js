/* Eight-petal progress ring: one petal per stage of the order. */
MF.ring = function (box, done, total) {
  var R = 112, C = 130, gap = 0.1, svg = '';
  function pt(a, r) { return [C + r * Math.sin(a), C - r * Math.cos(a)]; }
  for (var i = 0; i < total; i++) {
    var a0 = (i / total) * 2 * Math.PI + gap, a1 = ((i + 1) / total) * 2 *
      Math.PI - gap, p0 = pt(a0, R), p1 = pt(a1, R), cls = i < done ? 'on' :
      i === done ? 'now' : 'off';
    svg += '<path class="seg ' + cls + '" style="--i:' + i + '" d="M' + p0 +
      ' A' + R + ' ' + R + ' 0 0 1 ' + p1 + '"/>';
  }
  var star = '';
  [0, 45].forEach(function (rot) { star += '<rect x="' + (C - 52) + '" y="' +
    (C - 52) + '" width="104" height="104" transform="rotate(' + rot + ' ' + C +
    ' ' + C + ')"/>'; });
  box.innerHTML = '<svg viewBox="0 0 260 260" fill="none" aria-hidden="true">' +
    '<g class="mot">' + star + '</g>' + svg + '</svg><div class="mid">' +
    '<b class="display">' + (done + 1) + '</b><span class="t-xs" dir="ltr">/ ' + total +
    '</span></div>';
};
