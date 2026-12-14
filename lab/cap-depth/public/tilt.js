// Cursor-tilt cards. Pointer only: touch uses CSS scroll timelines.
// Per card we spring four numbers and publish them as CSS variables:
//   --rx/--ry (deg)  tilt        --mx/--my (%)  highlight position
//   --sx/--sy (px)   shadow offset, opposite to the tilt
(function () {
  var MAX_DEG = 12;       // largest tilt, either axis
  var OMEGA = 14;         // spring stiffness (critically damped)
  var EPS = 0.002;        // "settled" threshold
  var REST = [0, 0, 32, 22]; // tilt x, tilt y, highlight x, y (%)

  var hover = matchMedia('(hover: hover) and (pointer: fine)');
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  if (!hover.matches || calm.matches) return;

  // Critically damped spring, semi-implicit Euler. Returns true if moving.
  function step(s, dt) {
    var moving = false;
    for (var i = 0; i < s.pos.length; i++) {
      var d = s.pos[i] - s.target[i];
      var a = -OMEGA * OMEGA * d - 2 * OMEGA * s.vel[i];
      s.vel[i] += a * dt;
      s.pos[i] += s.vel[i] * dt;
      var scale = i < 2 ? 1 : 100;
      if (Math.abs(d) / scale > EPS || Math.abs(s.vel[i]) / scale > EPS) {
        moving = true;
      }
    }
    return moving;
  }

  // Write the spring state to the card as CSS custom properties.
  function paint(el, p) {
    var st = el.style;
    st.setProperty('--rx', (-p[1] * MAX_DEG).toFixed(2) + 'deg');
    st.setProperty('--ry', (p[0] * MAX_DEG).toFixed(2) + 'deg');
    st.setProperty('--mx', p[2].toFixed(1) + '%');
    st.setProperty('--my', p[3].toFixed(1) + '%');
    st.setProperty('--sx', (-p[0] * 18).toFixed(1) + 'px');
    st.setProperty('--sy', (-p[1] * 14).toFixed(1) + 'px');
  }

  function attach(el) {
    var s = { pos: REST.slice(), vel: [0, 0, 0, 0], target: REST.slice() };
    var raf = 0, last = 0;

    function frame(t) {
      var dt = Math.min((t - last) / 1000, 0.05);
      last = t;
      if (step(s, dt)) { raf = requestAnimationFrame(frame); }
      else { s.pos = s.target.slice(); raf = 0; }  // settled: stop loop
      paint(el, s.pos);
    }
    function aim(target) {
      s.target = target;
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    }
    function onMove(e) {
      var r = el.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width;
      var y = (e.clientY - r.top) / r.height;
      aim([x * 2 - 1, y * 2 - 1, x * 100, y * 100]);
    }
    function lit() {                          // keyboard focus: centre light
      if (el.matches(':focus-visible')) aim([0, 0, 50, 40]);
    }
    function rest() { aim(REST); }

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerenter', onMove);
    el.addEventListener('pointerleave', rest);
    el.addEventListener('focus', lit);
    el.addEventListener('blur', rest);
    paint(el, s.pos);
  }

  document.querySelectorAll('[data-tilt]').forEach(attach);
})();
