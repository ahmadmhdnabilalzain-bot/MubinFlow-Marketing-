document.addEventListener('mfready', function () {
  function ring() { var b = document.getElementById('ring'); if (b) MF.ring(b, 3, 8); }
  MF.live(['live.cd', 'live.copy', 'live.dev', 'live.strat']);
  var P = [['L', 'ل', 'tm.cd', 1], ['K', 'ك', 'tm.st', 1], ['S', 'س', 'tm.cp', 1],
    ['Y', 'ي', 'tm.fe', 0], ['A', 'ع', 'tm.ad', 0]];
  function build() {
    var ar = MF.lang() === 'ar'; ring();
    var pe = document.getElementById('people'); if (!pe) return;
    pe.innerHTML = P.map(function (p) {
      return '<div><span class="av"><span class="oct">' + (ar ? p[1] : p[0]) + '</span><i' +
        (p[3] ? '' : ' class="off"') + '></i></span><span class="grow"><b class="w5">' +
        MF.t(p[2] + 'N') + '</b><span class="t2 muted">' + MF.t(p[2]) + '</span>' +
        '<span class="t2 act">' + MF.t(p[2] + 'Act') + '</span></span></div>'; }).join('');
    var J = [['jb.web', 4, 'jb.webS', 'concepts.html'], ['jb.logo', 3, 'jb.logoS', 'job.html'],
      ['jb.soc', 1, 'jb.socS', 'approve.html']];
    document.getElementById('jobs').innerHTML = J.map(function (j) {
      var tk = ''; for (var i = 0; i < 8; i++) tk += '<i' + (i < j[1] ? ' class="on"' : '') + '></i>';
      return '<a class="job" href="' + j[3] + '"><span class="grow"><b class="w5">' + MF.t(j[0]) +
        '</b><span class="t2 muted">' + MF.t(j[2]) + '</span><span class="tk" aria-hidden="true">' +
        tk + '</span></span><span class="flip">' + MF.icon('chevron', 's') + '</span></a>'; }).join('');
    var F = [['fd.1', 'fd.1t', 1], ['fd.2', 'fd.2t', 0], ['fd.3', 'fd.3t', 0]];
    document.getElementById('feedl').innerHTML = F.map(function (f) {
      return '<li class="' + (f[2] ? 'now' : 'done') + '"><span class="node">' +
        (f[2] ? '' : MF.icon('check')) + '</span><div><b class="w5">' + MF.t(f[0]) +
        '</b><small>' + MF.t(f[1]) + '</small></div></li>'; }).join('');
  }
  build(); document.addEventListener('langchange', build);
});
