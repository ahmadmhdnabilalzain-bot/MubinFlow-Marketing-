import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fill, missingSheets } from './clean-pool-sheets.mjs';
import { admit, put } from './lib/clean-pool-testkit.mjs';
import { startPostgres } from './lib/host-smoke-world.mjs';
import { loadSheets, openSheetStore, OWNER, refOf }
  from './lib/clean-pool-sheets.mjs';

const sha = (b) => createHash('sha256').update(b).digest('hex');
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'sheets-'));
const bytes = (name) => Buffer.from(`webp ${name} `.repeat(200));

/** A repository of one folder: a pictures.json with the named sheets. */
function repo(sites = { alpha: ['a1', 'a2'] }) {
  const root = temp();
  const dir = path.join(root, 'clean-pool', 'websites');
  fs.mkdirSync(dir, { recursive: true });
  const all = Object.fromEntries(Object.entries(sites).map(([s, list]) =>
    [s, { sheets: list.map((n, i) => ({ file: `${n}.webp`,
      stills: [i * 3 + 1, i * 3 + 3], sha256: sha(bytes(n)),
      bytes: bytes(n).length, stored: `${n}.webp` })) }]));
  fs.writeFileSync(path.join(dir, 'pictures.json'), JSON.stringify(all));
  for (const site of Object.keys(sites)) {
    put(root, `clean-pool/websites/cases/${site}.md`, `# ${site}\n`);
  }
  admit(root);
  return root;
}

const folder = () => ({ MF_SHEETS_DIR: temp() });
const source = (log, broken = []) => () => ({
  read: async (row) => {
    log.push(row.file);
    if (broken.includes(row.file)) throw new Error('the volume said no');
    return bytes(row.file.replace('.webp', ''));
  },
  close: async () => log.push('closed'),
});
const filled = async (root, env) => {
  await fill({ root, env, source: source([]) });
  return env;
};

test('found: the sheets come back with their bytes, in order', async () => {
  const root = repo();
  const env = await filled(root, folder());
  const got = await loadSheets('alpha', { root, env });
  assert.deepEqual(got.map((s) => s.file), ['a1.webp', 'a2.webp']);
  assert.deepEqual(got[0].stills, [1, 3]);
  assert.equal(got[1].sha256, sha(bytes('a2')));
  assert.ok(got[1].bytes.equals(bytes('a2')));
});

test('missing: a plain reason, never fewer pictures', async () => {
  const root = repo();
  const env = folder();
  await assert.rejects(loadSheets('alpha', { root, env }),
    /a1\.webp is missing from the sheet store/);
  await assert.rejects(loadSheets('nobody', { root, env }),
    /no sheets are listed for nobody/);
});

test('altered byte: the step stops', async () => {
  const root = repo();
  const env = await filled(root, folder());
  const file = path.join(env.MF_SHEETS_DIR, refOf(sha(bytes('a2'))));
  const b = fs.readFileSync(file);
  b[5] ^= 1;
  fs.writeFileSync(file, b);
  await assert.rejects(loadSheets('alpha', { root, env }),
    /a2\.webp in the sheet store is altered/);
});

test('second read: nothing is fetched again', async () => {
  const root = repo();
  const env = await filled(root, folder());
  let opened = 0;
  const open = (e) => (opened++, openSheetStore(e));
  const one = await loadSheets('alpha', { root, env, open });
  fs.rmSync(env.MF_SHEETS_DIR, { recursive: true });
  const two = await loadSheets('alpha', { root, env, open });
  assert.equal(opened, 1);
  assert.ok(two[0].bytes.equals(one[0].bytes));
});

test('plain node, as the door calls it, needs no loader flag', async () => {
  const root = repo();
  const env = await filled(root, folder());
  const module = new URL('./lib/clean-pool-sheets.mjs', import.meta.url);
  const code = `const m = await import(${JSON.stringify(module.href)});`
    + `const s = await m.loadSheets('alpha',`
    + `{ root: ${JSON.stringify(root)} });console.log(s.length);`;
  const out = execFileSync(process.execPath, ['--input-type=module', '-e',
    code], { env: { PATH: process.env.PATH, ...env }, encoding: 'utf8' });
  assert.equal(out.trim(), '2');
});

test('a case the pool has not admitted gets no pictures', async () => {
  const root = repo();
  const env = await filled(root, folder());
  await loadSheets('alpha', { root, env });
  put(root, 'clean-pool/websites/cases/alpha.md', '# changed\n');
  await assert.rejects(loadSheets('alpha', { root, env }),
    /alpha: not admitted to the clean pool/);
});

test('without .git the gate still serves, and still refuses', async () => {
  const root = repo({ gamma: ['g1'] });
  const env = await filled(root, folder());
  fs.rmSync(path.join(root, '.git'), { recursive: true });
  assert.equal((await loadSheets('gamma', { root, env })).length, 1);
  put(root, 'clean-pool/websites/cases/gamma.md', '# changed\n');
  await assert.rejects(loadSheets('gamma', { root, env }), /not admitted/);
});

test('unsigned: no credentials, no sheets', async () => {
  const root = repo();
  await assert.rejects(loadSheets('alpha', { root, env: {} }),
    /no private sheet store is configured/);
});

test('fill: resumable, says what is missing, idempotent', async () => {
  const root = repo({ alpha: ['a1', 'a2'], beta: ['b1'] });
  const env = folder();
  const log = [];
  const first = await fill({ root, env, source: source(log, ['a2.webp']) });
  assert.equal(first.put, 2);
  assert.deepEqual(first.missing,
    ['alpha/a2.webp: the volume said no']);
  log.length = 0;
  const second = await fill({ root, env, source: source(log) });
  assert.deepEqual(log, ['a2.webp', 'closed']);
  assert.deepEqual([second.put, second.present, second.missing], [1, 2, []]);
  log.length = 0;
  await fill({ root, env, source: source(log) });
  assert.deepEqual(log, []);
  assert.deepEqual(await missingSheets({ root, env }), []);
});

test('fill refuses bytes that do not match pictures.json', async () => {
  const root = repo();
  const env = folder();
  const wrong = () => ({ read: async () => Buffer.from('other'),
    close: async () => {} });
  const r = await fill({ root, env, source: wrong });
  assert.equal(r.put, 0);
  assert.match(r.missing[0], /sha256 differs/);
});

test('PostgreSQL: kept apart from clients, unsigned refused', async (t) => {
  const base = temp();
  const pg = await startPostgres(base);
  const q = await import('../packages/queue/src/index.ts');
  const host = await import('../packages/host-pg/src/index.ts');
  const db = await host.connectPg(pg.url, { max: 2 });
  t.after(async () => { await db.close(); pg.stop(); });
  await host.migrate(db, () => '2026-12-24T00:00:00Z');
  await q.applyIsolation(db);
  const root = repo();
  const env = await filled(root, { DATABASE_URL: pg.url });
  const got = await loadSheets('alpha', { root, env });
  assert.ok(got[1].bytes.equals(bytes('a2')));
  const count = (client) => q.asClient(db, client, async (tx) => Number(
    (await tx.query('select count(*) n from file_pieces')).rows[0].n));
  assert.equal(await count('acme-1a2b3c'), 0);
  assert.equal(await count(OWNER), 2);
  await assert.rejects(loadSheets('alpha', { root: repo(),
    env: { DATABASE_URL: pg.url.replace('smoke@', 'stranger@') } }),
  /the sheet store cannot be read/);
  await db.query('update file_pieces set bytes = $1',
    [Buffer.from('tampered')]);
  await assert.rejects(loadSheets('alpha', { root: repo(), env }),
    /is altered/);
});
