// W-CONTRA live run: the real engine, contract, gates and the pool
// scanners on realistic cases. Prints what each did; no model call.
import { marketingSilenceVerdict }
  from '../packages/engine/src/marketing/silence.ts';
import { marketingCdMath, MARKETING_CD_PASS }
  from '../packages/contract/src/marketing-cd.ts';
import { ownerTermsFaults } from './lib/owner-terms-gate.mjs';
import { copyAmbitionFaults } from './lib/ambition-gate.mjs';
import { poolFiles, passMarkFaults, oneRoundFaults, silenceFaults,
  pictureRouteFaults, secondScorecardFaults } from './lib/contra-pool.mjs';

const say = (s) => console.log(s);
say(`pass mark in force: ${MARKETING_CD_PASS}`);
const sc = (n) => Object.fromEntries(['hook', 'arc', 'brand', 'copy',
  'proof', 'restraint'].map((a) => [a, n]));
const facts = { headlineWords: 4, buzzwords: [], passive: [], focal: 1,
  invented: [] };
for (const s of [8, 8.9, 9, 10]) {
  const m = marketingCdMath('post', true, sc(s), facts, false);
  say(`post scored ${s}/10 -> total ${m.total}, pass ${m.pass}`);
}
const base = { artifact: 'copy-deliverable', step: 'client-approve',
  shownAt: '2026-12-20T08:00:00Z', now: '2026-12-22T09:00:00Z' };
for (const regulated of [false, true]) {
  const v = marketingSilenceVerdict({ ...base, regulated });
  say(`49 h of silence, regulated=${regulated} -> ${JSON.stringify(v)}`);
}
const q = 'Fees: AED 5,000 a period. VAT at 5% is added on its own line.';
say(`quote with a VAT line: ${ownerTermsFaults(q, ['4ru']).length} fault`);
say(`quote "No VAT is charged.": ${ownerTermsFaults(
  'Fees: AED 5,000 a period. No VAT is charged.', ['4ru']).length} faults`);
for (const c of ['A simple site for a small bakery.',
  'A site that makes the bakery the name a whole district reaches for.']) {
  say(`copy "${c}" -> ${copyAmbitionFaults(c).length} fault`);
}
const pool = poolFiles();
const n = (fn) => pool.flatMap(([f, t]) => fn(t, f)).length;
say(`pool files scanned: ${pool.length}`);
say(`pass-mark hits ${n(passMarkFaults)}, one-round hits `
  + `${n(oneRoundFaults)}, silence hits ${n(silenceFaults)}, `
  + `picture-route hits ${n(pictureRouteFaults)}, second-scorecard hits `
  + `${n(secondScorecardFaults)}`);
