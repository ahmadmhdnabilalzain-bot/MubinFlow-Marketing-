// W-WAVE1 review: what stands beside a build moves with it, one run at a
// time builds an order, and a refused filing is never replayed.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { asideBuild, inBuild, recover } from './lib/site-build/swap.mjs';
import { fileMade } from './lib/website-steps.mjs';
import { paidOnce } from './lib/website-paid.mjs';
import { leaveOut, pruneUnused } from './lib/site-build/prune.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'review-'));
const put = (f, text) => {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, text);
};
const read = (f) => fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null;
const build = (dir, page, settings) => {
  put(path.join(dir, 'index.html'), page);
  if (settings) put(`${dir}.server.json`, settings);
};

test('the form\'s settings move with their build', () => {
  const out = path.join(tmp(), 'build');
  const first = asideBuild(out);
  build(first.dir, 'one', 'consent one');
  first.keep();
  assert.equal(read(`${out}.server.json`), 'consent one');
  const next = asideBuild(out);
  build(next.dir, 'two', 'consent two');
  next.keep();
  assert.equal(read(`${out}.server.json`), 'consent two');
  const no = asideBuild(out);
  build(no.dir, 'bad', 'consent bad');
  no.refuse();
  assert.equal(read(`${out}.server.json`), 'consent two');
  assert.equal(read(`${out}-refused.server.json`), 'consent bad');
  const bare = asideBuild(out);
  build(bare.dir, 'three');
  bare.keep();
  assert.equal(read(`${out}.server.json`), null);
});

test('a stop between the renames is mended, settings and all', () => {
  const half = path.join(tmp(), 'build');
  build(`${half}-previous`, 'good', 'good settings');
  recover(half);
  assert.equal(read(path.join(half, 'index.html')), 'good');
  assert.equal(read(`${half}.server.json`), 'good settings');
  // the new folder is in place, its settings not yet
  const late = path.join(tmp(), 'build');
  put(path.join(late, 'index.html'), 'new');
  put(`${late}-next.server.json`, 'new settings');
  recover(late);
  assert.equal(read(`${late}.server.json`), 'new settings');
});

test('one run at a time builds an order', async () => {
  const dir = tmp();
  const file = path.join(dir, 'order.json');
  put(file, '{"records":[]}');
  const out = path.join(dir, 'build');
  let open;
  const gate = new Promise((done) => { open = done; });
  const a = inBuild(out, { file, order: {} }, async (next, keep) => {
    put(path.join(next, 'index.html'), 'A');
    await gate;
    keep();
    return { ok: true };
  });
  const b = await inBuild(out, { file, order: {} }, async () => {
    throw new Error('two runs built at once');
  });
  assert.equal(b.ok, false);
  assert.match(b.message, /another run/);
  open();
  assert.equal((await a).ok, true);
  assert.equal(read(path.join(out, 'index.html')), 'A');
  assert.equal(fs.existsSync(path.join(dir, 'build.lock')), false);
});

test('the record is read afresh before an unrecorded page is cleared',
  async () => {
    const dir = tmp();
    const file = path.join(dir, 'order.json');
    const out = path.join(dir, 'build');
    put(path.join(out, 'index.html'), 'good');
    put(file, JSON.stringify({ records: [{ artifact: 'website-build',
      buildDir: 'build' }] }));
    await inBuild(out, { file, order: { records: [] } },
      async () => ({ ok: false }));
    assert.equal(read(path.join(out, 'index.html')), 'good');
  });

test('a record the flow refuses is not replayed, by any caller', async () => {
  const file = path.join(tmp(), 'order.json');
  put(file, '{"records":[]}');
  let paid = 0;
  const make = () => paidOnce(file, 'website-build', async ({ ask }) => {
    await ask(async () => ({ text: `${paid += 1}` }))({ step: 'draft',
      model: 'm', system: 's', task: 't' });
    return { records: [{ artifact: 'website-build' }] };
  });
  const made = await make();
  const flow = { main: async () => { process.exitCode = 1; } };
  const filed = await fileMade('website-build', made, { file, flow });
  assert.equal(filed.ok, false);
  await make();
  assert.equal(paid, 2);
});

const site = (files) => {
  const dir = tmp();
  for (const [f, text] of Object.entries(files)) {
    put(path.join(dir, f), text);
  }
  return dir;
};
const x = 'x';

test('a picture named in any spelling is kept', () => {
  const dir = site({ 'index.html': '<img src="assets/R&amp;D.png">'
    + '<img src="assets/it&#39;s.png"><img src="assets/a%20b.png">'
    + '<style>p{background:url(assets/my\\ shot.png)}'
    + 'q{background:url("assets/x\\20 y.png")}</style>'
    + '<script>a="assets\\/j\\u0020k.png"</script>',
  'assets/R&D.png': x, "assets/it's.png": x, 'assets/a b.png': x,
  'assets/my shot.png': x, 'assets/x y.png': x, 'assets/j k.png': x,
  'assets/spare.png': x });
  assert.deepEqual(pruneUnused(dir), ['assets/spare.png']);
});

test('a playlist, a base or a pattern keeps what it stands for', () => {
  const dir = site({ 'index.html': '<video src="assets/film/main.m3u8">'
    + '<div data-base="assets/seq/" data-name="%04d.webp"></div>'
    + '<div data-frames="assets/turn-%03d.jpg"></div>'
    + '<script>f=`assets/spin-${i}.avif`;d="assets/dash/v.mpd"</script>',
  'assets/film/main.m3u8': 'low/index.m3u8\n',
  'assets/film/low/index.m3u8': 'seg0.ts\n', 'assets/film/low/seg0.ts': x,
  'assets/seq/0001.webp': x, 'assets/seq/0002.webp': x,
  'assets/turn-001.jpg': x, 'assets/spin-2.avif': x,
  'assets/dash/v.mpd': '<MPD/>', 'assets/dash/chunk-1.m4s': x,
  'assets/turn-x.jpg': x, 'assets/other/0001.webp': x });
  assert.deepEqual(pruneUnused(dir).sort(),
    ['assets/other/0001.webp', 'assets/turn-x.jpg']);
});

test('a link the pruning broke is a fault', () => {
  const dir = site({ 'index.html': '<a href="/assets/gone.pdf">g</a>' });
  assert.deepEqual(leaveOut(dir).faults, []);
  const cut = site({ 'index.html': '<a href="/assets/doc.pdf">g</a>',
    'assets/doc.pdf': x });
  assert.deepEqual(leaveOut(cut).faults, []);
  assert.equal(fs.existsSync(path.join(cut, 'assets/doc.pdf')), true);
});
