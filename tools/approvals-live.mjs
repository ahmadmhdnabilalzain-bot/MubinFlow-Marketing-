#!/usr/bin/env node
// A live run of the approval wiring (LEDGER 4rd, 4kg): one order file,
// the real `approve` command, the real matrix, the real lifecycle needs;
// only the seats' answers are scripted (no paid call). Every matter's
// seat decides one step; one is sent back; one escalates on a consult
// that disagrees. Prints what the order holds afterwards.
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { approveCommand } from './lib/approve-command.mjs';
import { loadApprovals, seatFor } from './lib/approvals.mjs';
import { makerOf } from './lib/approval-talks.mjs';
import { loadLifecycle } from './lib/split.mjs';

const root = new URL('../', import.meta.url).pathname;
const org = JSON.parse(fs.readFileSync(`${root}org/org.json`, 'utf8'));
const life = loadLifecycle(root, org).data;
const matrix = loadApprovals(root);
const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'live-')),
  'order.json');
let order = { signed: [], records: [], approvals: [] };
const needsOf = (id) => ({ needs: (life.artifacts[id]?.needs ?? [])
  .map((n) => n.artifact) });
const deps = { read: () => structuredClone(order),
  write: (_f, o) => { order = o; }, needsOf };

const PLAN = [
  ['direction', 'website-concept'],
  ['creative', 'website-design', 'consult-disagree'],
  ['copy', 'website-copy', 'return-once'],
  ['arabic', 'arabic-brand-sheet'], ['brand', 'brand-guidelines'],
  ['strategy', 'marketing-strategy'], ['client-comms', 'client-brief'],
  ['build-qa', 'qa-report'], ['performance', 'seo-audit'],
  ['money-scope', 'request-routing'], ['governance', 'sop'],
  ['client-comms', 'issue-reply'], ['client-comms', 'support-entry'],
  ['build-qa', 'launch-live'], ['money-scope', 'refund-request'],
];

function askFor(mode, returned) {
  return async (i) => {
    if (i.kind === 'consult') return { stance: 'return',
      reasons: ['the layout hides the offer'] };
    if (i.kind === 'answer') return { words: 'I remade it on that point.' };
    if (i.kind === 'confirm') {
      return { settled: true, words: 'I take the decision.' };
    }
    if (mode === 'consult-disagree' && i.seat === matrix.matters.creative
      .seat && i.consults.length === 0) return { verdict: 'consult',
      reasons: [], consult: { seat: 'graphic-designer',
        question: 'does the layout carry the offer?' } };
    if (mode === 'return-once' && !returned.done) {
      returned.done = true;
      return { verdict: 'return', reasons: ['claims outrun the proof'] };
    }
    return { verdict: 'approve', reasons: ['meets the brief'] };
  };
}

const say = (s) => console.log(s);
// each piece is on the order under the seat that made it
order.records = PLAN.filter(([, id]) => makerOf(id)).map(([, id]) =>
  ({ artifact: id, kind: 'make', role: makerOf(id) }));
for (const [matter, subject, mode] of PLAN) {
  const needs = needsOf(subject).needs;
  order.signed = [...new Set([...order.signed, ...needs])];
  const returned = { done: false };
  const seat = seatFor(matrix, subject);
  say(`\n== ${matter}: ${subject} (seat ${seat})`);
  for (let run = 0; run < 3; run++) {
    await approveCommand(file, subject, { about: `Decision on ${subject}.` },
      { ...deps, ask: askFor(mode, returned) });
    const last = order.approvals.findLast((a) => a.artifact === subject);
    if (last?.kind === 'approval') break;
    process.exitCode = 0;
  }
}
const kinds = {};
for (const a of order.approvals) kinds[a.kind] = (kinds[a.kind] ?? 0) + 1;
const deciders = new Set(order.approvals.map((a) => a.decidedBy));
const agents = new Set(org.agents.map((a) => a.id));
say(`\nfiled ${order.approvals.length}: ${JSON.stringify(kinds)}`);
say(`deciders: ${[...deciders].join(', ')}`);
const people = [...deciders].filter((d) => !agents.has(d));
say(`decided by a person: ${people.length}`);
say('\ntalks (LEDGER: no talk ends without the opener confirming):');
for (const t of order.talks ?? []) {
  say(`  ${t.id} | ${t.asker} -> ${t.to} | ${t.state} | `
    + (t.turns ?? []).map((x) => `${x.by}:${x.kind}`).join(' '));
}
const held = (order.talks ?? []).filter((t) => t.state !== 'confirmed');
say(`talks ${order.talks?.length ?? 0}, not confirmed: ${held.length}`);
process.exitCode = people.length === 0 && held.length === 0 ? 0 : 1;
