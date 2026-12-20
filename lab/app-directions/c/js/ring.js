/* Eight-petal progress ring: one petal per stage. Mirrors in RTL. */
MF.ring = function (box, done, total) {
  var R = 112, C = 130, gap = 0.1, svg = '', rtl = document.documentElement.dir === 'rtl';
  function pt(a, r) { var x = r * Math.sin(a); return [C + (rtl ? -x : x), C - r * Math.cos(a)]; }
  for (var i = 0; i < total; i++) {
    var a0 = (i / total) * 2 * Math.PI + gap, a1 = ((i + 1) / total) * 2 * Math.PI - gap,
      p0 = pt(a0, R), p1 = pt(a1, R), cls = i < done ? 'on' : i === done ? 'now' : 'off';
    svg += '<path class="seg ' + cls + '" d="M' + p0 + ' A' + R + ' ' + R + ' 0 0 ' +
      (rtl ? 0 : 1) + ' ' + p1 + '"/>';
  }
  box.innerHTML = '<svg viewBox="0 0 260 260" aria-hidden="true">' + svg + '</svg>' +
    '<div class="mid"><b>' + (done + 1) + '</b><span dir="ltr">/ ' + total + '</span></div>';
};
