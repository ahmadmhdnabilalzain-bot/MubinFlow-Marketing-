// The stage adapters' loop helper (review: capc-gl): no frame is asked
// for off screen or in a hidden tab, and a lost context ends the draw.
import test from 'node:test';
import assert from 'node:assert/strict';
import { visibleFrames, onContextLost, releaseGl, boxSize }
  from './lib/web-runtime/stage/life.ts';


function world() {
  const w = { raf: [], io: null, doc: new Map(), hidden: false,
    cancelled: 0, ioOff: 0 };
  globalThis.requestAnimationFrame = (f) => w.raf.push(f);
  globalThis.cancelAnimationFrame = () => { w.cancelled++; w.raf = []; };
  globalThis.IntersectionObserver = class {
    constructor(cb) { w.io = cb; } observe() {}
    disconnect() { w.ioOff++; } };
  globalThis.document = { get hidden() { return w.hidden; },
    addEventListener: (t, f) => w.doc.set(t, f),
    removeEventListener: (t) => w.doc.delete(t) };
  w.tick = (t = 0) => w.raf.shift()?.(t);
  return w;
}
const host = {};

test('frames run while shown, stop off screen, resume on screen', () => {
  const w = world(); let n = 0;
  const stop = visibleFrames(host, () => { n++; });
  w.tick(); w.tick();
  assert.equal(n, 2);
  w.io([{ isIntersecting: false }]);
  w.tick();                      // the frame already asked for lands, no more
  assert.equal(w.raf.length, 0);
  w.io([{ isIntersecting: true }]);
  assert.equal(w.raf.length, 1);
  stop();
  assert.equal(w.raf.length, 0);
  assert.equal(w.ioOff, 1);
  assert.equal(w.doc.size, 0);
});

test('a hidden tab asks for no frame, and showing it starts again', () => {
  const w = world(); let n = 0;
  visibleFrames(host, () => { n++; });
  w.tick();
  w.hidden = true; w.tick();
  assert.equal(w.raf.length, 0);
  assert.equal(n, 1);
  w.hidden = false; w.doc.get('visibilitychange')();
  assert.equal(w.raf.length, 1);
});

test('stop inside a frame ends the loop; works without observers', () => {
  const w = world(); delete globalThis.IntersectionObserver;
  let stop; let n = 0;
  stop = visibleFrames(host, () => { n++; stop(); });
  w.tick();
  assert.equal(n, 1);
  assert.equal(w.raf.length, 0);
});

test('a lost context is cancelled and reported once', () => {
  const l = new Map(); let lost = 0, prevented = 0;
  const cv = { addEventListener: (t, f) => l.set(t, f),
    removeEventListener: (t) => l.delete(t) };
  const off = onContextLost(cv, () => { lost++; });
  const e = { preventDefault: () => { prevented++; } };
  l.get('webglcontextlost')(e); l.get('webglcontextlost')(e);
  assert.equal(lost, 1); assert.equal(prevented, 2);
  off();
  assert.equal(l.size, 0);
});

test('releaseGl loses the context, and is safe with none', () => {
  let lost = 0;
  const gl = { getExtension: () => ({ loseContext: () => { lost++; } }) };
  releaseGl({ getContext: (k) => k === 'webgl2' ? gl : null });
  assert.equal(lost, 1);
  assert.doesNotThrow(() => releaseGl({ getContext: () => null }));
});

test('the backing store never uses a pixel ratio above 2', () => {
  const box = { getBoundingClientRect: () => ({ width: 100, height: 50 }) };
  const at = (dpr, ...a) => {
    globalThis.devicePixelRatio = dpr; return boxSize(box, 5000, ...a);
  };
  assert.deepEqual(at(3), { width: 200, height: 100 });
  assert.deepEqual(at(3, 8), { width: 200, height: 100 });
  assert.deepEqual(at(1.5), { width: 150, height: 75 });
  assert.deepEqual(at(3, 1), { width: 100, height: 50 });
  assert.deepEqual(at(2, 1.5), { width: 150, height: 75 });
});
