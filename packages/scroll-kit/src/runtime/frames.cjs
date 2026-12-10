// The bounded frame loader of the page. Loads the frame asked for
// first, then its neighbours, nearest first and ahead of the travel
// first; keeps at most `maxLive` pictures and lets the farthest go;
// drops late answers from a scroll that has moved on; retries a
// failed frame a few times with a growing wait. A classic script: no
// build step, and the same file is read by the tests.
(function () {
  var K = typeof module !== "undefined" && module.exports
    ? module.exports : (window.ScrollKit = window.ScrollKit || {});

  K.createLoader = function (o) {
    var live = {}, busy = {}, tries = {}, until = {};
    var cur = 0, dir = 1, off = false;
    var maxLive = o.maxLive || 60, maxBusy = o.maxInflight || 4;
    var radius = o.radius === undefined
      ? Math.max(1, Math.floor(maxLive / 2) - 1) : o.radius;
    var retries = o.retries === undefined ? 2 : o.retries;
    var now = o.now || Date.now;
    var later = o.later || function (f, ms) { setTimeout(f, ms); };
    var count = function (m) { return Object.keys(m).length; };

    function order() {
      var out = [];
      for (var d = 0; d <= radius; d++) {
        var a = cur + d * dir, b = cur - d * dir;
        if (a >= 0 && a < o.count) out.push(a);
        if (d && b >= 0 && b < o.count) out.push(b);
      }
      return out;
    }
    function drop(i) {
      if (live[i] && o.release) o.release(live[i]);
      delete live[i];
    }
    function trim() {
      var keys = Object.keys(live).map(Number);
      keys.sort(function (a, b) {
        return Math.abs(b - cur) - Math.abs(a - cur);
      });
      while (keys.length > maxLive) drop(keys.shift());
    }
    function fail(i) {
      tries[i] = (tries[i] || 0) + 1;
      if (tries[i] > retries) return;
      until[i] = now() + 200 * Math.pow(2, tries[i] - 1);
      later(pump, 200 * Math.pow(2, tries[i] - 1));
    }
    function got(i, img) {
      delete busy[i];
      if (off || Math.abs(i - cur) > radius) {
        if (o.release) o.release(img);
      } else { live[i] = img; trim(); if (o.onframe) o.onframe(i); }
      pump();
    }
    function start(i) {
      busy[i] = true;
      o.load(o.url(i)).then(function (img) { got(i, img); },
        function () { delete busy[i]; fail(i); pump(); });
    }
    function pump() {
      if (off) return;
      var want = order();
      for (var k = 0; k < want.length && count(busy) < maxBusy; k++) {
        var i = want[k];
        if (live[i] || busy[i]) continue;
        if ((tries[i] || 0) > retries) continue;
        if (until[i] && until[i] > now()) continue;
        start(i);
      }
    }
    return {
      set: function (i) {
        i = Math.max(0, Math.min(o.count - 1, Math.round(i)));
        if (i !== cur) dir = i > cur ? 1 : -1;
        cur = i; pump();
      },
      best: function (i) {
        if (live[i]) return { index: i, img: live[i] };
        var at = -1, gap = 1e9;
        Object.keys(live).forEach(function (k) {
          var g = Math.abs(k - i);
          if (g < gap) { gap = g; at = Number(k); }
        });
        return at < 0 ? null : { index: at, img: live[at] };
      },
      stats: function () {
        return { live: count(live), busy: count(busy),
          gone: Object.keys(tries).filter(function (k) {
            return tries[k] > retries; }).length };
      },
      dispose: function () {
        off = true;
        Object.keys(live).forEach(function (k) { drop(k); });
      },
    };
  };
})();
