// Clock and spring engine. Spring: stiffness 300, damping 28, mass 0.8.
// ?clock=manual hands time to the recorder: MF.step(dt) per frame.
window.MF = (function () {
  var q = new URLSearchParams(location.search);
  var manual = q.get('clock') === 'manual';
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    || q.get('motion') === 'reduced';
  if (reduced) document.documentElement.dataset.motion = 'reduced';
  var subs = [], t = 0, last = null;
  function step(dt) {
    t += dt;
    subs.slice().forEach(function (f) { f(dt, t); });
  }
  function frame(ts) {
    if (last == null) last = ts;
    var dt = Math.min(0.05, (ts - last) / 1000);
    last = ts;
    if (!manual) step(dt);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  function spring(from, onUpdate, opt) {
    opt = opt || {};
    var k = opt.k || 300, c = opt.c || 28, m = opt.m || 0.8;
    var s = { x: from, v: 0, to: from, on: false };
    function run(dt) {
      var n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
      for (var i = 0; i < n; i++) {
        var a = (-k * (s.x - s.to) - c * s.v) / m;
        s.v += a * h; s.x += s.v * h;
      }
      onUpdate(s.x);
      if (Math.abs(s.v) < 0.0005 && Math.abs(s.x - s.to) < 0.0005) {
        s.x = s.to; s.v = 0; onUpdate(s.x); stop();
      }
    }
    function stop() {
      s.on = false;
      var i = subs.indexOf(run);
      if (i > -1) subs.splice(i, 1);
    }
    s.go = function (to, kick) {
      s.to = to;
      if (reduced) { s.x = to; s.v = 0; onUpdate(to); return s; }
      if (kick) s.v += kick;
      if (!s.on) { s.on = true; subs.push(run); }
      return s;
    };
    s.set = function (x) { s.x = x; s.to = x; s.v = 0; onUpdate(x); };
    return s;
  }
  return { reduced: reduced, manual: manual, step: step, spring: spring,
    onTick: function (f) { subs.push(f); }, time: function () { return t; } };
})();
