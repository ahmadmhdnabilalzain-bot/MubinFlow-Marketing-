// Independent review of the launch: the watch over a live form, what an
// approval binds, and the letters the cut Arabic faces keep.
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import zlib from 'node:zlib';
import { register } from 'tsx/esm/api';
import { takeClientActs } from './lib/pick-lock.mjs';
import { WEIGHTS } from './lib/site-fonts.mjs';
import { watchLaunch } from './lib/site-launch-step.mjs';

register();

function orderIn(order) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'review-launch-'));
  fs.mkdirSync(path.join(dir, 'build'));
  fs.writeFileSync(path.join(dir, 'build', 'index.html'), '<html></html>');
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify(order));
  return { dir, file };
}
const record = (finished) => ({ artifact: 'website-build',
  buildDir: 'build', finished });

test('the watch reads the live form when a newer build has none', async () => {
  const { dir, file } = orderIn({ records: [record('t2')], siteLaunch: {
    live: { url: 'https://www.demo.example', mark: 'm1',
      action: '/api/forms/contact' } } });
  const seen = [];
  await watchLaunch({ file, jobNumber: 'J-1', deps: {
    tell: async () => {}, http: async (r) => {
      seen.push(r.url);
      return { status: 200, headers: {},
        body: new TextEncoder().encode('{"ready":true}') };
    } } });
  assert.deepStrictEqual(seen,
    ['https://www.demo.example/api/forms/contact']);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('an approval never binds a build finished after it', () => {
  // the order has its number: the row that asks the client again
  // holds the order it names
  const { dir, file } = orderIn({ orderId: 'J-1',
    signed: ['website-build'],
    records: [record('2030-01-02T10:00:00+04:00')] });
  takeClientActs(file, { approval: { approvedBy: { name: 'N' },
    at: '2030-01-01T10:00:00+04:00', version: 1 } });
  const { approved } = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.strictEqual(approved.stamp, undefined);
  assert.strictEqual(approved.fingerprint, undefined);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('the row that asks again names the job its caller knows', () => {
  const stale = () => orderIn({ signed: ['website-build'],
    records: [record('t2')], approved: { version: 1, at: 't1' } });
  const { dir, file } = stale();
  takeClientActs(file, {}, 'C-0001-J001');
  const rows = JSON.parse(fs.readFileSync(file, 'utf8')).approvals;
  assert.deepStrictEqual(rows.map((r) => r.order), ['C-0001-J001']);
  // with no job anywhere it says so aloud: no row for nobody
  assert.throws(() => takeClientActs(stale().file, {}), /names its job/);
  fs.rmSync(dir, { recursive: true, force: true });
});

// WOFF2: a table directory, then one Brotli stream; cmap is stored plain
const TAGS = ['cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2',
  'post', 'cvt ', 'fpgm', 'glyf', 'loca'];
function cmapOf(buf) {
  let at = 48;
  const base128 = () => {
    let n = 0;
    for (;;) {
      const b = buf[at++];
      n = n * 128 + (b & 127);
      if (b < 128) return n;
    }
  };
  const tables = [];
  for (let i = 0; i < buf.readUInt16BE(12); i += 1) {
    const flags = buf[at++];
    let tag = TAGS[flags & 63];
    if ((flags & 63) === 63) tag = buf.toString('latin1', at, at += 4);
    const length = base128();
    const glyf = (flags & 63) === 10 || (flags & 63) === 11;
    const moved = glyf ? flags >> 6 !== 3 : flags >> 6 !== 0;
    tables.push({ tag, length: moved ? base128() : length });
  }
  const data = zlib.brotliDecompressSync(buf.subarray(at,
    at + buf.readUInt32BE(20)));
  let from = 0;
  for (const t of tables) {
    if (t.tag === 'cmap') return data.subarray(from, from + t.length);
    from += t.length;
  }
  return null;
}
/** The code points of a format 4 subtable. */
function lettersOf(cmap) {
  for (let i = 0; i < cmap.readUInt16BE(2); i += 1) {
    const s = cmap.subarray(cmap.readUInt32BE(8 + i * 8));
    if (s.readUInt16BE(0) !== 4) continue;
    const n = s.readUInt16BE(6) / 2;
    const out = new Set();
    for (let k = 0; k < n; k += 1) {
      const end = s.readUInt16BE(14 + k * 2);
      const start = s.readUInt16BE(16 + n * 2 + k * 2);
      for (let c = start; c <= end && c < 0xFFFF; c += 1) out.add(c);
    }
    return out;
  }
  return new Set();
}
const run = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
// letters, tatweel, marks, both digit sets, punctuation, ornate brackets
const NEEDED = [0x060C, 0x061B, 0x061F, ...run(0x0621, 0x063A),
  ...run(0x0640, 0x065F), ...run(0x0660, 0x066D), ...run(0x06F0, 0x06F9),
  0x067E, 0x0686, 0x06A4, 0x06AF, 0xFD3E, 0xFD3F, 0xFDF2, 0xFDF4,
  0xFDFA, 0xFDFC];

test('each cut Arabic face keeps what a later page may write', () => {
  for (const w of WEIGHTS) {
    const has = lettersOf(cmapOf(fs.readFileSync(new URL(
      `lib/site-fonts/ibm-plex-sans-arabic-arabic-${w}.woff2`,
      import.meta.url))));
    assert.ok(has.size > 90, `${w}: the face was not read`);
    const lost = NEEDED.filter((c) => !has.has(c))
      .map((c) => c.toString(16));
    assert.deepStrictEqual(lost, [], `weight ${w}`);
  }
});
