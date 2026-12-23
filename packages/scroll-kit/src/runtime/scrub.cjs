// The page side of the scroll scrub: scroll progress to a frame, a
// canvas that draws it, text that comes and goes, and the fallbacks.
// Native scrolling only (no hijack). A reduced-motion visitor, or one
// without script, gets the still poster and the text in reading order.
(function () {
  var K = typeof module !== "undefined" && module.exports
    ? module.exports : (window.ScrollKit = window.ScrollKit || {});

  K.frameAt = function (stops, total, progress) {
    var p = Math.min(1, Math.max(0, progress)) * total;
    var s = stops[stops.length - 1];
    for (var i = 0; i < stops.length; i++) {
      if (p < stops[i].start + stops[i].len) { s = stops[i]; break; }
    }
    var k = Math.min(1, Math.max(0, (p - s.start) / s.len));
    return Math.round(s.from + (s.to - s.from) * k);
  };

  K.pickSet = function (sets, matches) {
    for (var i = 0; i < sets.length; i++) {
      if (!sets[i].media || matches(sets[i].media)) return sets[i];
    }
    return sets[sets.length - 1];
  };

  function cover(ctx, img, w, h) {
    var s = Math.max(w / img.width, h / img.height);
    var dw = img.width * s, dh = img.height * s;
    ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
  }

  function pic(url) {
    return new Promise(function (ok, bad) {
      var im = new Image();
      im.onload = function () { ok(im); };
      im.onerror = bad;
      im.src = url;
    });
  }

  K.start = function (win, doc, cfg) {
    var sec = doc.querySelector("[data-scroll-kit]");
    var cv = sec.querySelector("canvas");
    var set = K.pickSet(cfg.sets, function (q) {
      return win.matchMedia(q).matches; });
    var calm = win.matchMedia("(prefers-reduced-motion: reduce)");
    var ctx = !calm.matches && cv.getContext("2d");
    if (!ctx) { sec.classList.add("sk-still"); return { mode: "still" }; }
    var loader = K.createLoader({ count: set.count, load: pic,
      url: function (i) { return set.base + set.names[i]; },
      release: function (im) { im.src = ""; },
      maxLive: cfg.maxLive || 60, onframe: function () { draw(want); } });
    var want = 0, shown = null, busy = false, gone = false;
    var viewW = 0, viewH = 0;
    var touch = win.matchMedia("(hover: none)").matches;
    var drewAt = -Infinity;
    function size() {
      viewW = win.innerWidth; viewH = win.innerHeight;
      var r = Math.min(win.devicePixelRatio || 1, 2);
      cv.width = Math.round(cv.clientWidth * r);
      cv.height = Math.round(cv.clientHeight * r);
      shown = null; draw(want);
    }
    function draw(i) {
      var b = loader.best(i);
      if (gone || !b || b.img === shown) return;
      shown = b.img; cover(ctx, b.img, cv.width, cv.height);
      // Only now does the canvas have something to take over with.
      sec.classList.add("sk-drawn");
    }
    function words(p) {
      var items = sec.querySelectorAll("[data-beat]");
      for (var j = 0; j < items.length; j++) {
        var on = items[j].getAttribute("data-beat") === K.beatAt(set, p);
        if (on) items[j].setAttribute("data-active", "");
        else items[j].removeAttribute("data-active");
      }
    }
    function tick(now) {
      busy = false;
      if (gone) return;
      // at most 60 draws a second on a faster screen (rule 5ai)
      if (now - drewAt < 14.7) { ask(); return; }
      drewAt = now;
      var r = sec.getBoundingClientRect();
      var span = r.height - viewH;
      var p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
      want = K.frameAt(set.stops, set.total, p);
      loader.set(want); draw(want); words(p);
    }
    function ask() {
      if (!busy) { busy = true; win.requestAnimationFrame(tick); }
    }
    sec.style.height = set.sectionVh + "vh";
    sec.classList.add("sk-live");
    win.addEventListener("scroll", ask, { passive: true });
    // A phone's address bar showing or hiding fires a resize that only
    // changes the height, mid-scroll: redrawing then flashes the canvas
    // and moves the progress. Only a new width (a turned phone) counts.
    function resize() {
      if (!touch || win.innerWidth !== viewW) size();
    }
    win.addEventListener("resize", resize);
    // Less motion asked for while the page is open: back to the poster.
    function settle() {
      if (gone || !calm.matches) return;
      gone = true; loader.dispose();
      win.removeEventListener("scroll", ask);
      win.removeEventListener("resize", resize);
      sec.classList.remove("sk-live", "sk-drawn");
      sec.classList.add("sk-still"); sec.style.height = "";
    }
    if (calm.addEventListener) calm.addEventListener("change", settle);
    size(); tick();
    return { mode: "live", loader: loader };
  };

  K.beatAt = function (set, p) {
    var at = p * set.total;
    for (var i = 0; i < set.stops.length; i++) {
      if (at < set.stops[i].start + set.stops[i].len) return set.stops[i].id;
    }
    return set.stops[set.stops.length - 1].id;
  };
})();
