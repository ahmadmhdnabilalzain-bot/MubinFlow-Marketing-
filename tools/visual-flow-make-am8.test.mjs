// LEDGER 4pt (am-8): a business read the account manager returns is
// revised by the strategist with the reviewer's words and signed;
// refused only at the limit; a failed remake keeps the filed read.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { makeDispatch } from './lib/visual-flow-make.mjs';
import { makeTodo } from './lib/make-text.mjs';
import { needsOf } from './visual-flow.mjs';
import {
  inOrder, openOrder, read, readText, says, workdir, write, writesRead,
} from './lib/make-testkit.mjs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..');
const agents = read(path.join(root, 'org', 'org.json')).agents
  .map((a) => a.id);
const NO = 'VERDICT: changes-asked\nThe read says the cakes are live.';
const OK = 'VERDICT: approved\nSCORE: 95/100\nGrounded.';

async function run(file, o, ses) {
  const out = [];
  const log = console.log;
  console.log = (...a) => out.push(a.join(' '));
  process.exitCode = 0;
  try {
    await makeDispatch('make', file, 'business-read', o, { read, write,
      needsOf, agents, root, session: ses });
  } finally { console.log = log; }
  const code = process.exitCode;
  process.exitCode = 0;
  return { out: out.join('\n'), code };
}
const setup = (name) => {
  const w = workdir(name);
  process.env.MF_JOBS_ROOT = w.jobs;
  return { file: openOrder(w.dir), o: { 'job-number': w.job,
    'name-ar': 'مخبز الصباح' } };
};
const spy = (seen, s) => ({ run: (r) => { seen.push(r.first);
  return s.run(r); } });

test('am-8: a read the reviewer returns is revised and signed',
  async () => {
    const { file, o } = setup('am8ok');
    const seen = [];
    const r = await run(file, o, inOrder(
      spy(seen, writesRead(readText(5))), says(NO),
      spy(seen, writesRead(readText(6))), says(OK),
      // the one who returned it says so in its own words
      says('{"settled":true,"words":"put right, I am content"}')));
    assert.equal(r.code, 0, r.out);
    assert.match(seen[1], /account manager asked for changes/);
    assert.match(seen[1], /the cakes are live/);
    const f = read(file).businessRead.file;
    assert.match(fs.readFileSync(f, 'utf8'), /^S6 /m);
  });

test('am-8: a reviewer who never signs refuses at the limit, with words',
  async () => {
    const { file, o } = setup('am8never');
    const r = await run(file, o, inOrder(...Array.from({ length: 3 },
      () => [writesRead(readText()), says(NO)]).flat()));
    assert.equal(r.code, 1);
    assert.match(r.out, /REFUSED make-read-returned: .*after 3 versions/);
    assert.match(r.out, /the cakes are live/);
    assert.equal(read(file).businessRead, undefined);
  });

test('am-8: a revision meets the shape check too', async () => {
  const { file, o } = setup('am8shape');
  const bold = readText().replace(/^S(\d)/gm, '**S$1**');
  const r = await run(file, o, inOrder(writesRead(readText()), says(NO),
    writesRead(bold), writesRead(bold)));
  assert.equal(r.code, 1);
  assert.match(r.out, /REFUSED make-read-shape: /);
  assert.equal(read(file).businessRead, undefined);
});

test('am-8: a failed remake keeps the filed read', async () => {
  const { file, o } = setup('am8keep');
  const first = await run(file, o, inOrder(writesRead(readText()),
    says(OK)));
  assert.equal(first.code, 0, first.out);
  const was = fs.readFileSync(read(file).businessRead.file, 'utf8');
  const bad = await run(file, o, inOrder(...Array.from({ length: 3 },
    () => [writesRead(readText(7)), says(NO)]).flat()));
  assert.equal(bad.code, 1);
  const order = read(file);
  assert.equal(fs.readFileSync(order.businessRead.file, 'utf8'), was);
  assert.equal(order.remakes ?? undefined, undefined);
});

test('am-8: the read is told the latest client statement wins', () => {
  const t = makeTodo('business-read');
  assert.match(t, /latest statement of the client wins/);
  assert.match(t, /signed client brief if one is filed, even awaiting/);
});
