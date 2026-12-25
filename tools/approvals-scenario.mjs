#!/usr/bin/env node
// A scenario order through the approval seats, with stubbed seats (no
// paid call; LEDGER 4rd, 4kg): steps start as their inputs are ready,
// the creative director returns the concept once and consults the copy
// seat, the disagreement goes up to the managing director, and a later
// finding pulls an earlier step back. Prints the filed decisions.
import fs from 'node:fs';
import { approve } from './lib/approval-run.mjs';
import { pullBack, readySteps } from './lib/approval-flow.mjs';
import { loadApprovals } from './lib/approvals.mjs';
import { loadLifecycle } from './lib/split.mjs';

const root = new URL('..', import.meta.url).pathname;
const org = JSON.parse(fs.readFileSync(`${root}org/org.json`, 'utf8'));
const matrix = loadApprovals(root);
const life = loadLifecycle(root, org).data;
const agents = org.agents.map((a) => a.id);
const ORDER = ['client-brief', 'brand-guidelines', 'council-record',
  'website-concept', 'concept-preview', 'website-concept-pictures'];
const say = (s) => console.log(s);

const answers = {
  'review:managing-director:website-concept': [
    { verdict: 'return', reasons: ['one idea, not a list of features'] },
    { verdict: 'consult', consult: { seat: 'quality-reviewer',
      question: 'does the headline claim hold up?' } },
    { verdict: 'approve', reasons: ['the story now carries'] }],
  'consult:quality-reviewer:website-concept': [
    { stance: 'approve', reasons: ['the claim is shown by its proof'] }],
  'review:creative-director:website-concept-pictures': [
    { verdict: 'consult', consult: { seat: 'copywriter',
      question: 'does the headline claim hold in formal Arabic?' } },
    { verdict: 'approve', reasons: ['the story now carries'] }],
  'consult:copywriter:website-concept-pictures': [
    { stance: 'return', reasons: ['the claim is stronger than the proof'] }],
  'review:managing-director:website-concept-pictures': [
    { verdict: 'approve', reasons: ['claim softened; idea stands'] }],
};
const ask = async (i) => {
  const key = `${i.kind}:${i.seat}:${i.artifact}`;
  const next = answers[key]?.shift();
  return next ?? { consult: { stance: 'approve',
    reasons: ['no objection'] },
  confirm: { settled: true, words: 'I take the decision.' } }[i.kind]
    ?? { verdict: 'approve', reasons: ['meets the brief'] };
};

const state = {};
const filed = [];
async function round(n) {
  const ready = readySteps(life, state).filter((a) => ORDER.includes(a));
  if (ready.length === 0) return false;
  say(`round ${n}: ready together -> ${ready.join(', ')}`);
  ready.forEach((a) => { state[a] = 'draft'; });
  const done = await Promise.all(ready.map((a) => approve({ artifact: a,
    matrix, agents, ask, now: () => 'scenario',
    rework: async (x, why, seat) => say(
      `  ${seat} sent ${x} back: ${why}`) })));
  done.forEach((r, k) => {
    state[ready[k]] = r.status === 'signed-off' ? 'signed-off' : 'rework';
    filed.push(...r.records);
    say(`  ${ready[k]}: ${r.status} by ${r.by}`);
  });
  return true;
}

for (let n = 1; await round(n); n++);
const p = pullBack({ matrix, lifecycle: life, state,
  artifact: 'council-record', bySeat: 'creative-director',
  reason: 'the site read changed the idea of the concept' });
Object.assign(state, p.state);
filed.push(p.record);
say(`pull-back by ${p.record.seat}: affected ${p.record.affected}`);
say(`state: ${JSON.stringify(state)}`);
say('\nfiled decisions (artifact, kind, seat, verdict, reasons):');
for (const r of filed) {
  say(`  ${r.artifact} | ${r.kind} | ${r.seat} | ${r.verdict ?? '-'} | `
    + `${(r.reasons ?? []).join('; ')}${r.question ? ` | ask: ${r.question}`
      : ''}`);
}
const people = filed.filter((r) => !agents.includes(r.decidedBy));
say(`\nfiled ${filed.length}; decided by a person: ${people.length}`);
process.exitCode = people.length === 0 ? 0 : 1;
