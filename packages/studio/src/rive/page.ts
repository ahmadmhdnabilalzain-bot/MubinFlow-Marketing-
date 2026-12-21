// The page a Rive file plays in. The browser's frame clock is
// replaced by one the render steps by hand, so a frame is the same
// every run. The canvas is never filled: it keeps its alpha, and the
// PNG is read off the canvas itself, not off a screenshot.

export const RIVE_ORIGIN = 'http://rive.local';

export const FAKE_CLOCK = `
window.__q = [];
window.requestAnimationFrame = function (cb) {
  window.__q.push(cb); return window.__q.length;
};
window.cancelAnimationFrame = function () {};
window.__tick = function (t) {
  var q = window.__q; window.__q = [];
  q.forEach(function (cb) { cb(t); });
};
`;

export const PAGE_HTML = `<!doctype html><html><body style="margin:0;`
  + `background:transparent"><canvas id="c"></canvas></body></html>`;

/** Opens the file and answers with what it holds. */
export const OPEN_SCRIPT = `(async function (a) {
  var R = window.rive;
  R.RuntimeLoader.setWasmUrl(a.wasm);
  var bin = Uint8Array.from(atob(a.b64), function (c) {
    return c.charCodeAt(0);
  });
  var cv = document.getElementById('c');
  cv.width = a.width; cv.height = a.height;
  window.__bin = bin.buffer;
  var opts = { buffer: bin.buffer, canvas: cv, autoplay: false };
  return await new Promise(function (res, rej) {
    var r = new R.Rive(Object.assign(opts, {
      onLoad: function () { window.__r = r; res(r.contents); },
      onLoadError: function (e) { rej(new Error(String(e))); },
    }));
  });
})`;

/** Loads the artboard with a state machine or a timeline animation
 * and sets the inputs. It writes nothing: frames are read in batches. */
export const SETUP_SCRIPT = `(async function (a) {
  var R = window.rive;
  window.__r.cleanup();
  var cv = document.getElementById('c');
  var o = { buffer: window.__bin, canvas: cv, artboard: a.artboard,
    autoplay: true };
  if (a.machine) o.stateMachines = [a.machine];
  else o.animations = [a.animation];
  var r = await new Promise(function (res, rej) {
    var x = new R.Rive(Object.assign(o, {
      onLoad: function () { res(x); },
      onLoadError: function (e) { rej(new Error(String(e))); } }));
  });
  var ins = a.machine ? r.stateMachineInputs(a.machine) || [] : [];
  a.inputs.forEach(function (s) {
    var i = ins.find(function (n) { return n.name === s.name; });
    if (s.kind === 'trigger') i.fire(); else i.value = s.value;
  });
  window.__play = { cv: cv, ctx: cv.getContext('2d'), fps: a.fps, next: 0 };
})`;

/** Steps the clock and reads the next `count` frames, one PNG each. */
export const BATCH_SCRIPT = `(function (a) {
  var P = window.__play, cv = P.cv, out = [];
  for (var k = 0; k < a.count; k++) {
    window.__tick(P.next * 1000 / P.fps);
    P.next++;
    var px = P.ctx.getImageData(0, 0, cv.width, cv.height).data;
    var seen = 0;
    for (var p = 3; p < px.length; p += 4) if (px[p] > 0) seen++;
    out.push({ png: cv.toDataURL('image/png').split(',')[1], seen: seen });
  }
  return out;
})`;
