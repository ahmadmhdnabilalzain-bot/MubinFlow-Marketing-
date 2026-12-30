// One step of the proof run, in its own process (see proof.mjs).
import fs from 'node:fs';
import path from 'node:path';
import '../../../tools/lib/gate-testkit.mjs';
import '../../../tools/lib/gen-loop-open-testkit.mjs';
import { plantBrief } from '../../../tools/lib/brief-fixture.mjs';
import { read, write } from '../../../tools/lib/make-testkit.mjs';
import { standInSeat, reviewingSession } from '../../../tools/lib/site-standins-testkit.mjs';
import { conceptStandIn } from './concept-standin.mjs';
import { makeDispatch } from '../../../tools/lib/visual-flow-make.mjs';
import { loopConfig } from '../../../tools/lib/gen-loop-config.mjs';
import { nextVersion, openOf } from './store.mjs';
import { standInPageGate } from '../../../tools/lib/site-arabic-gate.mjs';
import { main, needsOf } from '../../../tools/visual-flow.mjs';

const root = path.resolve(import.meta.dirname, '..', '..', '..');
const [file, cmd, artifact, mode] = process.argv.slice(2);
const jobs = process.env.MF_JOBS_ROOT;
const job = 'INT-mubinflow-ae-site';
const seatsFile = `${process.env.PROOF_STATE}.seats`;

/** An existing ledger item that quotes the owner, so that the proof's
 * in-memory entry passes the same check a real one must. It is not an
 * allowance: nothing is written to org/ or LEDGER.md, and no paid model
 * is called. */
function quoted() {
  const items = fs.readFileSync(path.join(root, 'LEDGER.md'), 'utf8')
    .split(/^(?=- \*\*)/m);
  for (const t of items) {
    const m = t.match(/^- \*\*([0-9][0-9a-z]*)\*\*[\s\S]*?Owner[^"\n]*"/);
    const words = m && t.slice(m[0].length).split('"')[0];
    if (words) return { ledger: m[1], words };
  }
  throw new Error('no quoted ledger item');
}

/** The hold as the repository has it, plus (only in this proof, never
 * in org/) the entries the lead would write. */
function loop(lifted) {
  const cfg = loopConfig();
  const entry = (a, agent) => ({ lifted_by: 'owner', artifact: a, agent,
    order: 'mubinflow-ae-site', version: 1, date: '2026-12-21',
    ...quoted() });
  const { SIGNER } = loop.frame;
  const rows = Object.entries(SIGNER).flatMap(([a, s]) => [1, 2, 3, 4]
    .map((version) => ({ ...entry(a, s), version })));
  return { ...cfg, reviewHold: { ...cfg.reviewHold,
    lifts: lifted ? rows : [] } };
}

if (cmd === 'concept') {
  plantBrief(jobs, 'mubinflow-ae-site');
  await conceptStandIn(file);
} else if (cmd === 'make') {
  loop.frame = await import('../../../tools/lib/site-doc-frame.mjs');
  const order = read(file);
  const seats = [];
  const acts = [];
  const agents = read(path.join(root, 'org', 'org.json')).agents
    .map((a) => a.id);
  await makeDispatch('make', file, artifact, { 'job-number': job },
    { read, write, needsOf, agents, root, seat: standInSeat(seats,
        mode === 'crash' ? 'website-copy-contact-ar' : null),
      pageGate: standInPageGate, loop: loop(mode !== 'held'),
      session: reviewingSession(order.client, { artifact,
        version: nextVersion(file, artifact),
        open: (by, kind) => openOf(file, artifact, by, kind) }, acts) });
  console.log(`seat calls: ${seats.length}; agent runs: ${
    acts.join(', ') || 'none'}`);
  fs.appendFileSync(seatsFile, `${seats.join('\n')}\n`);
} else if (cmd === 'approve') {
  await main(['signoff', file, artifact, '--typed', 'yes',
    '--client', JSON.parse(fs.readFileSync(file, 'utf8')).client]);
} else if (cmd === 'needs') {
  const order = read(file);
  for (const a of ['website-design', 'website-build']) {
    const left = needsOf(a, order).needs.map((n) => n.artifact ?? n.id ?? n)
      .filter((n) => !order.signed.includes(n));
    console.log(`${a}: needs still open: ${left.join(', ') || 'none'}`);
  }
  console.log(`signed: ${order.signed.join(', ')}`);
  console.log(`needs met by signed sources: ${
    (order.needsMet ?? []).map((n) => `${n.need}<-${n.for}`).join(', ')}`);
}
