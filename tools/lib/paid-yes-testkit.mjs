// One yes is exactly one send, however the run after it is cut. A send is
// lost, the manager says yes, the next run is killed at each write in turn,
// then clean runs follow.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PIECE } from './paid-kill-roads.mjs';
import { submits } from './paid-kill-fal.mjs';
import { each, fresh, known, log, rows, run }
  from './paid-kill-testkit.mjs';

const YES = fileURLToPath(new URL('paid-yes-run.mjs', import.meta.url));
const yes = (root) => execFileSync(process.execPath,
  ['--import', 'tsx', YES, root], { stdio: 'ignore' });

/** A root where one send was lost and the manager has said yes. */
async function said() {
  const root = fresh();
  await run(road(), root, 0, { DIE_ON_SUBMIT: '1' });
  await run(road(), root);
  yes(root);
  return root;
}
let under;
const road = () => under;

/** What is wrong after the yes, a cut at write `at` and clean runs. */
async function fault(at, paid) {
  const root = await said();
  try {
    const before = submits(log(root));
    const cut = await run(road(), root, at);
    const had = { sent: submits(log(root)) - before, known: known(root) };
    let last = cut.killed ? await run(road(), root) : cut;
    if (!last.ok) last = await run(road(), root);
    const where = () => `${at}: yes-sends at the cut ${had.sent}, ${
      submits(log(root))} in all, ${rows(root).length} rows`;
    let allowed = before + paid;
    if (!last.ok) {
      // held again only where the yes's own send left and no id was saved
      if (!rows(root).length) return `${where()}; stuck, no row: ${last.why}`;
      // with two purchases, one saved says nothing of the other
      if (!had.sent || (had.known && paid === 1)) {
        return `${where()}; held: ${last.why}`;
      }
      const sent = submits(log(root));
      await run(road(), root);
      if (submits(log(root)) !== sent) return `${where()}; sent by itself`;
      yes(root);
      allowed += 1;
      last = await run(road(), root);
    }
    if (!last.ok) return `${where()}; stuck after a yes: ${last.why}`;
    if (submits(log(root)) > allowed) return `${where()}; twice`;
    if (submits(log(root)) === before) return `${where()}; nothing sent`;
    if (rows(root).length) return `${where()}; a row left standing`;
    const piece = fs.readFileSync(path.join(root, 'work', PIECE[road()]));
    return /made-\d+$/.test(piece.toString('latin1')) ? ''
      : `${where()}; wrong piece`;
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

/** The cuts of `writes` that part `part` of `of` makes: every `of`th. */
export const cutsOf = (writes, part, of) => Array.from({ length: writes },
  (_, i) => i + 1).filter((at) => (at - 1) % of === part);

/** `part` of `of` where one file would run too long
 * (paid-yes-parts.test.mjs holds the parts to every write). */
export function yesCases(name, part = 0, of = 1) {
  test(`${name}: one yes, a cut at every write, one send`, async (t) => {
    under = name;
    const root = await said();
    const before = submits(log(root));
    const clean = await run(name, root);
    assert.equal(clean.ok, true, clean.why);
    const paid = submits(log(root)) - before;
    // a yes is one send; the 3D model still has its mesh to buy
    assert.equal(paid, name === 'model3d' || name === 'logo' ? 2 : 1);
    fs.rmSync(root, { recursive: true, force: true });
    const cuts = cutsOf(clean.writes, part, of);
    assert.ok(cuts.length > 0, 'no write was reached');
    const bad = (await each(cuts.length, (n) => fault(cuts[n - 1], paid)))
      .filter(Boolean);
    t.diagnostic(`${name}: ${cuts.length} of ${clean.writes} writes (part ${
      part + 1} of ${of})`);
    assert.deepEqual(bad, [], `${clean.writes} writes`);
  });
}
