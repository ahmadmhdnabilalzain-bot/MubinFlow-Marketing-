import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { buildSheet, caseProblems, check, checkSpec, fetchSheets,
  keepSheets, readIndex, sha256, sheets } from './clean-pool-pictures.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'clean-pool-'));
process.env.SITE_VISIT_HOME = path.join(dir, 'home');
test.after(() => fs.rmSync(dir, { recursive: true, force: true }));
const HEX = 'a'.repeat(64);
const list = [1, 2].map((n) => ({ file: `x-${n}.webp`, stored: `s${n}`,
  sha256: HEX }));

function text({ rows = 48, speed = true, names = true } = {}) {
  const out = ['# A site'];
  for (let n = 1; n <= 9; n++) {
    out.push(`## ${n}. Part`);
    if (n === 3) {
      out.push(names ? 'x-1.webp x-2.webp' : 'none', '|a|', '|-|', '|1|');
    }
    if (n === 5 && speed) out.push('|a|', '|-|', '|1|');
  }
  return `${[...out, ...Array(rows).fill('words')].join('\n')}\n`;
}

test('a whole case passes', () => {
  assert.deepEqual(caseProblems(text(), list), []);
});
test('a case without pictures is refused', () => {
  assert.ok(caseProblems(text(), []).includes('no picture sheets listed'));
  assert.match(caseProblems(text({ names: false }), list).join(),
    /does not name x-1/);
  assert.match(caseProblems(text(), [list[0], { file: 'x-2.webp',
    sha256: HEX }]).join(), /not kept/);
});
test('a case without a speed table is refused', () => {
  assert.deepEqual(caseProblems(text({ speed: false }), list),
    ['part 5 has no speed table']);
});
test('a case too long or too short is refused', () => {
  assert.match(caseProblems(text({ rows: 120 }), list)[0], /not 60 to 130/);
  assert.match(caseProblems(text({ rows: 5 }), list)[0], /not 60 to 130/);
});
test('long lines and lost parts are refused', () => {
  assert.match(caseProblems(`${text()}${'y'.repeat(81)}\n`, list).join(),
    /over 80/);
  assert.match(caseProblems(text().replace('## 9.', 'nine'), list).join(),
    /parts 1 to 9/);
});
test('a sheet over 2000 px or a path as video is refused', () => {
  const one = { name: 'a', cols: 1, width: 100,
    stills: [{ video: 'v.mp4', t: 1 }] };
  assert.throws(() => checkSpec({ sheets: [{ ...one, cols: 2,
    width: 1000 }] }), /over 2000/);
  assert.throws(() => checkSpec({ sheets: [{ ...one,
    stills: [{ video: '../v.mp4', t: 1 }] }] }), /video name/);
  assert.throws(() => checkSpec({ sheets: [] }), /no sheets/);
});

const root = path.join(dir, 'repo');
const web = path.join(root, 'clean-pool', 'websites');
fs.mkdirSync(path.join(web, 'sheets'), { recursive: true });
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i',
  'testsrc2=s=640x360:r=30:d=3', '-pix_fmt', 'yuv420p',
  path.join(dir, 'v.mp4')]);
const stills = [0.5, 1, 1.5].map((t) => ({ video: 'v.mp4', t }));
fs.writeFileSync(path.join(web, 'sheets', 'x.json'), JSON.stringify({
  sheets: [{ name: 'visit', cols: 2, width: 320, stills },
    { name: 'motion', cols: 3, width: 320, stills }] }));

test('sheets are webp, numbered on, listed with their sha256', () => {
  const made = sheets('x', dir, root);
  assert.deepEqual(made.map((m) => m.stills), [[1, 3], [4, 6]]);
  const file = path.join(web, 'pictures', 'x', 'x-1-visit.webp');
  assert.equal(fs.readFileSync(file).subarray(8, 12).toString(), 'WEBP');
  assert.equal(made[0].sha256, sha256(file));
  assert.equal(readIndex(root).x.sheets.length, 2);
  assert.throws(() => check(root), /no cases/);
});
test('a sheet takes a still picture, which has no time', () => {
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(dir, 'v.mp4'),
    '-frames:v', '1', path.join(dir, 'p.jpg')]);
  const one = { name: 'still', cols: 1, width: 320,
    stills: [{ video: 'p.jpg' }] };
  assert.doesNotThrow(() => checkSpec({ sheets: [one] }));
  assert.throws(() => checkSpec({ sheets: [{ ...one,
    stills: [{ video: 'p.jpg', t: 1 }] }] }), /no time/);
  const to = path.join(dir, 'still.webp');
  buildSheet(one, dir, to, 1);
  assert.equal(fs.readFileSync(to).subarray(8, 12).toString(), 'WEBP');
});
test('keep notes the store names and ends the machine', async () => {
  let ended = 0;
  const d = { store: async () => ({}), stop: async () => { ended++; },
    keep: async (s, site, files) => ({ failed: [],
      kept: files.map((f) => ({ name: `kept-${path.basename(f)}` })) }) };
  const names = await keepSheets('x', 'model', root, d);
  assert.equal(names[0], 'clean-pool/kept-x-1-visit.webp');
  assert.equal(ended, 1);
});
test('fetch checks sha256 and ends the machine either way', async () => {
  let ended = 0;
  const from = (s, which) => path.join(web, 'pictures', 'x',
    which.replace('clean-pool/kept-', ''));
  const d = { store: async () => ({}), stop: async () => { ended++; },
    fetchKept: async (s, which, out) => {
      const to = path.join(out, path.basename(which));
      fs.copyFileSync(from(s, which), to);
      return to;
    } };
  assert.equal((await fetchSheets('x', 'model', root, d)).length, 2);
  await assert.rejects(fetchSheets(undefined, 'model', root, { ...d,
    fetchKept: async (s, w, out) => {
      fs.writeFileSync(path.join(out, 'bad'), 'bad');
      return path.join(out, 'bad');
    } }), /sha256 differs/);
  assert.equal(ended, 2);
});
/** A store that answers 404 `misses` times, on a clock that sleeps. */
function slowStore(misses, error = 'the store answered 404') {
  const seen = { tries: 0, now: 0, ended: 0 };
  const d = { store: async () => ({}), stop: async () => { seen.ended++; },
    clock: () => seen.now, sleep: async (ms) => { seen.now += ms; },
    fetchKept: async (s, which, out) => {
      if (++seen.tries <= misses) throw new Error(error);
      const to = path.join(out, path.basename(which));
      fs.copyFileSync(path.join(web, 'pictures', 'x',
        which.replace('clean-pool/kept-', '')), to);
      return to;
    } };
  return { d, seen };
}
test('a 404 from a machine just started is asked again', async () => {
  const { d, seen } = slowStore(3);
  assert.equal((await fetchSheets('x', 'model', root, d)).length, 2);
  assert.equal(seen.tries, 5);
});
test('a 404 that stays fails loudly after 60 s', async () => {
  const { d, seen } = slowStore(Infinity);
  await assert.rejects(fetchSheets('x', 'model', root, d),
    /answered 404, still after 60 s/);
  assert.equal(seen.now, 60_000);
  assert.equal(seen.ended, 1);
});
test('any other refusal is not asked again', async () => {
  const { d, seen } = slowStore(Infinity, 'the store answered 401');
  await assert.rejects(fetchSheets('x', 'model', root, d), /401$/);
  assert.equal(seen.tries, 1);
});
/** A store whose uploads and read-back answer 404 for a while. */
function coldUpload(misses) {
  const seen = { tries: 0, now: 0, ended: 0 };
  const no = 'the store answered 404';
  const d = { store: async () => ({}), stop: async () => { seen.ended++; },
    clock: () => seen.now, sleep: async (ms) => { seen.now += ms; },
    fetchKept: async () => {},
    keep: async (s, site, files, lane, inner) => {
      const cold = ++seen.tries <= misses;
      const [done, left] = cold ? [files.slice(0, 1), files.slice(1)]
        : [files, []];
      await inner.fetchKept(s, 'x/y');
      return { failed: left.map((file) => ({ file, why: no })),
        kept: done.map((f) => ({ name: `kept-${path.basename(f)}` })) };
    } };
  return { d, seen };
}
test('an upload refused with 404 is sent again, in order', async () => {
  const { d, seen } = coldUpload(1);
  const names = await keepSheets('x', 'model', root, d);
  assert.deepEqual(names, ['clean-pool/kept-x-1-visit.webp',
    'clean-pool/kept-x-2-motion.webp']);
  assert.equal(seen.tries, 2);
});
test('an upload that stays 404 fails loudly after 60 s', async () => {
  const { d, seen } = coldUpload(Infinity);
  d.keep = async (s, site, files) => ({ kept: [], failed: files.map(
    (file) => ({ file, why: 'the store answered 404' })) });
  await assert.rejects(keepSheets('x', 'model', root, d), /after 60 s/);
  assert.equal(seen.now, 60_000);
  assert.equal(seen.ended, 1);
});
test('the read-back after an upload also waits out a 404', async () => {
  const { d } = coldUpload(0);
  let reads = 0;
  d.fetchKept = async () => {
    if (++reads < 3) throw new Error('the store answered 404');
  };
  await keepSheets('x', 'model', root, d);
  assert.equal(reads, 3);
});
test('check reads the sheet plan beside the case', () => {
  const at = path.join(web, 'cases');
  fs.mkdirSync(at, { recursive: true });
  fs.writeFileSync(path.join(at, 'x.md'), text());
  assert.match(check(root).join(), /x\.md: part 3: .*picture 2/);
  fs.writeFileSync(path.join(at, 'y.md'), text());
  assert.match(check(root).join(), /y\.md: no sheet plan/);
});
test('no picture is tracked by git', () => {
  const repo = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
  const git = (...args) => execFileSync('git', args,
    { cwd: repo, encoding: 'utf8' });
  const at = 'clean-pool/websites/pictures';
  // fetched pictures, in a site folder or loose, are all ignored
  for (const f of [`${at}/site/a.webp`, `${at}/loose.webp`, `${at}/a.png`]) {
    assert.equal(git('check-ignore', f).trim(), f);
  }
  // the folder also holds the picture guides: pages only, never a picture
  const tracked = git('ls-files', at).split('\n').filter(Boolean);
  assert.deepEqual(tracked.filter((f) => !/\/pictures\/[^/]+\.md$/.test(f)),
    []);
});
