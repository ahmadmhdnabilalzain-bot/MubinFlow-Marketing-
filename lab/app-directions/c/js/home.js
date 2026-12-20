document.addEventListener('mfready', function () {
  MF.ring(document.getElementById('ring'), 3, 8);
  MF.live(['live.cd', 'live.copy', 'live.dev', 'live.strat']);
  var P = [['L', 'tm.cd', 'tm.cdAct', 1], ['K', 'tm.st', 'tm.stAct', 1],
    ['S', 'tm.cp', 'tm.cpAct', 1], ['Y', 'tm.fe', 'tm.feAct', 0],
    ['A', 'tm.ad', 'tm.adAct', 0]];
  var AR = { L: 'ل', K: 'ك', S: 'س', Y: 'ي', A: 'ع' };
  function build() {
    var ar = MF.lang() === 'ar';
    document.getElementById('people').innerHTML = P.map(function (p) {
      return '<li><span class="oct' + (p[3] ? ' busy' : '') + '">' +
        (ar ? AR[p[0]] : p[0]) + '</span><div><b>' + MF.t(p[1] + 'N') +
        '</b><span class="muted t-s">' + MF.t(p[1]) + '</span>' +
        '<span class="act t-s">' + MF.t(p[2]) + '</span></div></li>';
    }).join('');
    var J = [['jb.web', 4, 'jb.webS', 'job.html'], ['jb.logo', 3, 'jb.logoS',
      'messages.html'], ['jb.soc', 1, 'jb.socS', 'messages.html']];
    document.getElementById('jobs').innerHTML = J.map(function (j) {
      var ticks = ''; for (var i = 0; i < 8; i++) ticks += '<i' + (i < j[1] ?
        ' class="on"' : '') + '></i>';
      return '<a class="card job" href="' + j[3] + '"><b class="display h-s">' +
        MF.t(j[0]) + '</b><span class="muted t-s">' + MF.t(j[2]) + '</span>' +
        '<span class="ticks" aria-hidden="true">' + ticks + '</span></a>';
    }).join('');
    var F = [['fd.1', 'fd.1t', 1], ['fd.2', 'fd.2t', 1], ['fd.3', 'fd.3t', 0]];
    document.getElementById('feedl').innerHTML = F.map(function (f) {
      return '<li class="' + (f[2] ? 'now' : 'done') + '"><span class="node">' +
        (f[2] ? '' : '✓') + '</span><div><b>' + MF.t(f[0]) + '</b><small>' +
        MF.t(f[1]) + '</small></div></li>'; }).join('');
  }
  build(); document.addEventListener('langchange', build);
});
