// Review of scene-variables audio (w-review web): the microphone is
// held only while the visitor's toggle is on. A second press before the
// browser answers, or the page letting go, must not leave one open.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..');
const { build } = createRequire(path.join(root,
  'packages/site-runtime/package.json'))('esbuild');
const out = await build({ entryPoints: [path.join(root,
  'tools/lib/web-runtime/stage/bind.ts')], bundle: true, format: 'esm',
write: false, platform: 'node', alias: { '@src': path.join(root,
  'packages') } });
const mod = await import(`data:text/javascript;base64,${Buffer.from(
  out.outputFiles[0].text).toString('base64')}`);

/** A toggle button, a fake microphone that answers when told, and the
 * count of tracks still running. */
function world() {
  const w = { live: 0, asked: [], clicks: [], attrs: {} };
  const btn = { setAttribute: (k, v) => { w.attrs[k] = v; },
    addEventListener: (_, f) => w.clicks.push(f),
    removeEventListener: () => undefined };
  Object.defineProperty(globalThis, 'navigator', { configurable: true,
    value: { mediaDevices: { getUserMedia: () =>
    new Promise((res) => w.asked.push(() => { w.live += 1;
      res({ getTracks: () => [{ stop: () => { w.live -= 1; } }] }); })) } } });
  globalThis.AudioContext = class { createAnalyser() {
    return { frequencyBinCount: 2, getByteFrequencyData() {} }; }
  createMediaStreamSource() { return { connect() {} }; }
  close() { return Promise.resolve(); } };
  w.host = { querySelector: () => btn };
  w.vars = { manifest: () => ({ variables: [{ name: 'glow',
    kind: 'number', min: 0, max: 1 }] }), set() {} };
  return w;
}
const tick = () => new Promise((r) => setTimeout(r, 5));

test('a second press while the browser is asking opens no second mic',
  async () => {
    const w = world();
    mod.bindAudioToggle(w.host, w.vars, 'glow', () => () => undefined,
      false);
    w.clicks[0](); w.clicks[0]();
    await tick();
    assert.equal(w.asked.length, 1, 'one request to the browser');
  });

test('the page letting go before the browser answers frees the mic',
  async () => {
    const w = world();
    const off = mod.bindAudioToggle(w.host, w.vars, 'glow',
      () => () => undefined, false);
    w.clicks[0]();
    off();
    w.asked[0]();
    await tick();
    assert.equal(w.live, 0, 'no microphone left running');
  });
