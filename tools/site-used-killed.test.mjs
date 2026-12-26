// The source road under a kill at every write: the rewrite and its check
// are paid once, the ruled version is built on by no reader, and two files
// are both rewritten. Stand-in seats, USD 0.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { writeAtomic } from './lib/atomic-write.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { walked } from './lib/kill-writes-testkit.mjs';
import { producerSays } from './lib/site-used.mjs';

const AT = 'assessment-website@1';
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'used-kill-'));
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

/** A source filed on the order in `n` files. */
function world(n = 1) {
  const dir = tmp();
  const files = Array.from({ length: n }, (_, i) => `a${i}.md`);
  files.forEach((f) => fs.writeFileSync(path.join(dir, f), `OLD ${f}`));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ jobNumber: 'J1', talks: [],
    records: [{ kind: 'make', artifact: 'assessment-website',
      role: 'web-developer', round: 1, files }] }));
  const w = { dir, file, calls: [], cache: tmp() };
  const seat = async (s) => {
    w.calls.push(s);
    if (s.step.startsWith('used-web') || s.step === 'used-measurement-plan') {
      return JSON.stringify({ [AT]: { words: 'No menu.', wrong: true },
        own: { wrong: false } });
    }
    if (s.step === 'used-answer') return '{"wrong":false,"words":"It has."}';
    if (s.step === 'used-read') return '{"settled":false,"words":"Not."}';
    if (s.step === 'used-rule') return ruled('Name it.', false);
    if (s.step === 'used-remake') {
      // declared, as the closed form asks
      const declare = (document) => JSON.stringify({
        kind: 'document', document });
      return declare(files.map((f) => `--- ${f} ---\nNEW ${f}`).join('\n')
        .slice(files.length > 1 ? 0 : `--- ${files[0]} ---\n`.length));
    }
    if (s.step === 'used-check') return '{"settled":true,"words":"Yes."}';
    return had('I have the ruling.');
  };
  w.run = (artifact = 'website-brief', reader = 'account-manager') => {
    const order = read(file);
    const ctx = { order, file, jobNumber: 'J1', seat, cacheDir: w.cache,
      save: () => writeAtomic(file, `${JSON.stringify(order)}\n`) };
    const source = { at: AT, artifact: 'assessment-website', version: 1,
      maker: 'web-developer', text: 'OLD' };
    return producerSays(ctx, artifact, reader, { body: {} }, [source]);
  };
  w.of = (step) => w.calls.filter((c) => c.step === step).length;
  w.made = () => read(file).records.filter((r) => r.kind === 'make').length;
  return w;
}

async function killed(n, at) {
  const w = world(n);
  const writes = await walked(at, 6, () => w.run());
  return { w, writes, got: [w.of('used-remake'), w.of('used-check'),
    w.made()] };
}

for (const n of [1, 2]) {
  test(`killed at any write, ${n} file(s): paid once, filed once`,
    async () => {
      const clean = await killed(n, 0);
      assert.deepEqual(clean.got, [1, 1, 2]);
      const signed = read(clean.w.file).records.at(-1);
      assert.equal(signed.kind, 'sign-off');
      for (const f of signed.files) {
        assert.match(fs.readFileSync(path.join(clean.w.dir, f), 'utf8'),
          /NEW/);
      }
      const bad = [];
      const again = [];
      for (let at = 1; at <= clean.writes; at += 1) {
        const { got, w } = await killed(n, at);
        const rows = (read(w.file).approvals ?? []).length;
        if (got[2] !== 2 || rows > 1) bad.push(`write ${at}: ${got}`);
        if (got[0] + got[1] > 2) again.push(`${got[0]}/${got[1]}`);
      }
      assert.deepEqual(bad, [], `${clean.writes} writes`);
      // only a death at the very write that records a paid answer asks it
      // again: once the rewrite, once the check
      assert.deepEqual(again, ['2/1', '1/2']);
    });
}

test('a second reader does not build on the ruled version', async () => {
  const w = world();
  assert.ok((await w.run()).hold);
  const got = await w.run('measurement-plan', 'marketing-analyst');
  assert.match(got.hold ?? '', /may not build on assessment-website@1/);
  assert.equal(w.of('used-remake'), 1);
});
