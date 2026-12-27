// A kept paid result that is there and cannot be read is never "not there":
// nothing is bought again, and one row names the file until it reads.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { paidOnce } from './lib/website-paid.mjs';
import { paid } from './lib/hand-over-paid.mjs';
import { paidReview } from './lib/concept-review-kept.mjs';
import { keptShader } from './lib/web-shader-kept.mjs';
import { libraryBed } from './lib/social-genfilm-bed.mjs';
import { writeInTurn } from './lib/copy-pages-command.mjs';
import { writerGate } from './lib/arabic-talk.mjs';
import { confirmArabic } from './lib/site-arabic-confirm.mjs';
import { openRows } from './lib/held-rows.mjs';
import { keptJson } from './lib/needed-file.mjs';
import { heldMake } from './lib/social-held.mjs';

const world = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kp-'));
  fs.writeFileSync(path.join(dir, 'order.json'), '{"jobNumber":"J-1"}');
  return dir;
};
const rows = (dir) => openRows(path.join(dir, 'order.json'), 'J-1');
const files = (dir) => fs.readdirSync(dir, { recursive: true })
  .map((f) => path.join(dir, String(f)))
  .filter((f) => fs.statSync(f).isFile()
    && !/(^|\/)order\.json$/.test(f));

/** Each reader: `run(dir, bought)` buys through `bought` when it asks. */
const readers = {
  'the website paid answer': (dir, bought) => paidOnce(
    path.join(dir, 'order.json'), 'website-build', async (p) => {
      await p.ask(async () => { bought(); return { text: 'x', model: 'm',
        costUsd: 1 }; })({ step: 'draft', task: 'a' });
      return { ok: false, code: 'not-connected' };
    }),
  'the hand-over answer': (dir, bought) => paid({ dir, used: new Set() },
    { q: 1 }, async () => { bought(); return '{"value":1}'; }),
  'the concept review': async (dir, bought) => {
    const r = paidReview(dir, 'a', { envelope: { version: 1 }, body: {} },
      't');
    if (r.had) return;
    bought();
    const abs = path.join(dir, 'review.md');
    fs.writeFileSync(abs, 'good');
    r.keep({ abs });
  },
  'the shader answer': async (dir, bought) => {
    const k = keptShader(path.join(dir, 'kept'), { text: 'a',
      controls: [] }, async () => { bought(); return 'r'; });
    k.keep(await k.model({ attempt: 1 }));
  },
  'the music pick': (dir, bought) => libraryBed({ film: { shots: [] },
    seconds: 9, id: 'p1', dir, d: { castBed: async () => { bought();
      return { id: null, reason: 'x' }; } } }),
  'the kept Arabic talk': (dir, bought) => writerGate(async () => {
    bought();
    return { approved: false, reasons: ['x'] };
  }, () => ({ dir, piece: 'p', job: 'J-1', say: async () => '' }))([
    { id: 'a', ar: 'x' }]).catch((e) => {
    if (e.unreadable) throw e;
  }),
};

for (const [what, run] of Object.entries(readers)) {
  test(`${what} unreadable: nothing is bought again, one row`, async () => {
    const dir = world();
    let buys = 0;
    const go = () => run(dir, () => { buys += 1; });
    await go();
    assert.equal(buys, 1);
    const kept = files(dir).filter((f) => !/held|talks|review\.md$/.test(f));
    assert.ok(kept.length, 'something was kept');
    const bytes = kept.map((f) => fs.readFileSync(f));
    for (const f of kept) { fs.rmSync(f); fs.symlinkSync(f, f); }
    for (let n = 0; n < 2; n += 1) {
      await assert.rejects(async () => go(), /unreadable: the /);
    }
    assert.equal(buys, 1);
    const named = rows(dir).filter((r) => /unreadable: the /i.test(r.why));
    assert.equal(named.length, 1, JSON.stringify(rows(dir)));
    kept.forEach((f, i) => { fs.rmSync(f); fs.writeFileSync(f, bytes[i]); });
    await go();
    assert.equal(rows(dir).filter((r) => /unreadable/i.test(r.why)).length,
      0);
  });
}

test('filed copy pages unreadable: no page is written over them',
  async () => {
    const dir = world();
    const file = path.join(dir, 'docs', 'website-copy-pages.json');
    fs.mkdirSync(path.dirname(file));
    fs.writeFileSync(file, '{"pages":[{"name":"about"');
    let asked = 0;
    await assert.rejects(writeInTurn(['home'], async (name) => { asked += 1;
      return { name }; }, file), /unreadable: the filed copy pages/);
    assert.equal(asked, 0);
    assert.equal(rows(dir).length, 1);
    assert.match(fs.readFileSync(file, 'utf8'), /about/);
  });

test('the site\'s Arabic talk record unreadable: no seat is asked again',
  async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'sa-'));
    process.env.MF_JOBS_ROOT = root;
    const job = path.join(root, 'internal', 'INT-x');
    const cacheDir = path.join(job, 'cache');
    fs.mkdirSync(cacheDir, { recursive: true });
    fs.writeFileSync(path.join(job, 'order.json'), '{"jobNumber":"INT-x"}');
    let asks = 0;
    const ask = async () => { asks += 1; return { text: '{}', costUsd: 0 }; };
    const run = () => confirmArabic({ order: {}, cacheDir, ask, say: ask,
      jobNumber: 'INT-x', jobsRoot: root }, { languages: ['en', 'ar'] },
    { text: { en: { h: 'a' }, ar: { h: 'ب' } } });
    await assert.rejects(run);
    const before = asks;
    assert.ok(before > 0);
    const f = path.join(cacheDir, fs.readdirSync(cacheDir)
      .find((x) => x.startsWith('talk-arabic')));
    fs.rmSync(f);
    fs.symlinkSync(f, f);
    await assert.rejects(run, /unreadable: the kept Arabic talk record/);
    assert.equal(asks, before);
  });

// who hears of it where the kept file lies in a folder with no order
for (const [how, folder, job] of [
  ['our own job folder', ['internal', 'INT-x', 'docs'], 'INT-x'],
  ['a client job folder', ['clients', 'C-0001', 'jobs',
    'C-0001-J002-cafe', 'docs'], 'C-0001-J002'],
]) {
  test(`with no order, ${how} holds the row`, async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'nf-'));
    const dir = path.join(root, ...folder);
    fs.mkdirSync(dir, { recursive: true });
    const go = () => paid({ dir, used: new Set() }, { q: 1 },
      async () => '{"value":1}');
    await go();
    const [file] = files(dir);
    fs.rmSync(file);
    fs.symlinkSync(file, file);
    await assert.rejects(go, /unreadable: the kept answer/);
    const held = path.join(path.dirname(dir), 'held.json');
    const [row, ...more] = JSON.parse(fs.readFileSync(held, 'utf8'))
      .approvals ?? JSON.parse(fs.readFileSync(held, 'utf8'));
    assert.equal(more.length, 0);
    assert.equal(row.order, job);
    assert.equal(row.to, 'account-manager');
  });
}

test('a social make with no order anywhere still ends in one row',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'so-'));
    const pick = () => libraryBed({ film: { shots: [] }, seconds: 9,
      id: 'p1', dir, d: { castBed: async () => ({ id: null }) } });
    await pick();
    const [file] = fs.readdirSync(dir).map((f) => path.join(dir, f));
    fs.rmSync(file);
    fs.symlinkSync(file, file);
    const made = await heldMake(dir, 'J-1', async () => {
      try { await pick(); return { ok: true }; } catch (e) {
        return { ok: false, message: e.message };
      }
    });
    assert.equal(made.code, 'held');
    assert.equal(made.held.length, 1);
    assert.match(made.held[0].why, /p1-bed-cast\.json cannot be read/);
  });

test('a file of the same name elsewhere never takes the row away', () => {
  const dir = world();
  const [a, b] = ['a', 'b'].map((d) => path.join(dir, d, 'releases.json'));
  fs.mkdirSync(path.dirname(a));
  fs.writeFileSync(a, '[{"cut"');
  const look = (file) => keptJson(file, 'kept record', { dir });
  assert.throws(() => look(a), /unreadable/);
  assert.equal(look(b), null);
  assert.equal(rows(dir).length, 1);
  assert.throws(() => look(a), /unreadable/);
  fs.writeFileSync(a, '[]');
  look(a);
  assert.deepEqual(rows(dir), []);
});

test('a kept answer that holds only null is not an absent one', () => {
  const dir = world();
  const file = path.join(dir, 'x.json');
  fs.writeFileSync(file, 'null');
  assert.throws(() => keptJson(file, 'kept record', { dir }),
    /unreadable: the kept record .*holds nothing/);
  assert.equal(rows(dir).length, 1);
});

for (const [what, run, file] of [
  ['hand-over answer', (dir, bought) => paid({ dir, used: new Set() },
    { q: 1 }, async () => { bought(); return '{"value":1}'; }),
  (f) => !/(order|held)\.json$/.test(f)],
  ['concept review record', readers['the concept review'],
    (f) => f.endsWith('a-reviewed.json')],
]) {
  test(`a half ${what}: held on one row, never replayed cut`, async () => {
    const dir = world();
    let buys = 0;
    const go = async () => run(dir, () => { buys += 1; });
    await go();
    const at = files(dir).find(file);
    fs.truncateSync(at, Math.floor(fs.statSync(at).size / 2));
    await assert.rejects(go, /unreadable: the kept/);
    assert.equal(buys, 1);
    assert.equal(rows(dir).length, 1);
  });
}
