// A blind judge (a separate seat, not the writer): ranks ten homepage
// concepts, five ours and five a fresh model's, without knowing which
// is which. Two shuffles, to cancel position bias. English text only:
// our Arabic is written by the sheet step, which did not finish.
import fs from 'node:fs';
import { claudeAsk } from '../../../tools/lib/claude-ask.mjs';
import { withUsage } from '../../../tools/lib/usage.mjs';

const dir = new URL('./', import.meta.url);
const run = JSON.parse(fs.readFileSync(new URL(
  'council/council-run.json', dir), 'utf8'));
const first = (s) => String(s).split(/(?<=[.!?])\s/)[0];
const ours = run.picks.map((p) => ({ src: 'ours', h: p.draft.headline,
  sub: p.draft.message, idea: first(p.draft.centralIdea) }));
const raw = fs.readFileSync(new URL('baseline-raw.txt', dir), 'utf8');
const RE = new RegExp('\\*\\*EN:\\*\\* (.+)\\n\\*\\*AR:\\*\\*.+\\n'
  + '\\*\\*Subline:\\*\\* (.+)\\n\\*\\*AR subline:\\*\\*.+\\n'
  + '\\*\\*Idea:\\*\\* (.+)', 'g');
const theirs = [...raw.matchAll(RE)]
  .map((m) => ({ src: 'baseline', h: m[1], sub: m[2], idea: m[3] }));
if (ours.length !== 5 || theirs.length !== 5) throw new Error('need 5+5');
fs.writeFileSync(new URL('items.json', dir), JSON.stringify(
  { ours, theirs }, null, 1));

const rng = (seed) => () => (seed = (seed * 1664525 + 1013904223)
  % 4294967296) / 4294967296;
const shuffle = (a, seed) => { const r = rng(seed); const o = [...a];
  for (let i = o.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
  return o; };
const SYSTEM = 'You are an impartial judge of homepage concepts for '
  + 'technology companies. You know nothing about who wrote what.';
const out = [];
for (const seed of [7, 99]) {
  const set = shuffle([...ours, ...theirs], seed);
  const text = set.map((c, i) => `${'ABCDEFGHIJ'[i]}. Headline: ${c.h}\n`
    + `   Subline: ${c.sub}\n   Idea: ${c.idea}`).join('\n');
  const task = 'Ten homepage concepts for the website of MubinFlow, a '
    + 'software and technology company that builds complete systems for '
    + 'every sector (insurance brokers live, marketing next, six more '
    + 'coming) and must read as an international tech leader.\n\n'
    + `${text}\n\nRank all ten from best (1) to worst (10) against: `
    + '(1) reads as a top international tech company, (2) ambition, '
    + '(3) clarity of what the company is and offers, (4) '
    + 'distinctiveness. Arabic is not shown: do not rate it. Answer '
    + 'with a line "RANK: " and the ten letters best to worst, then one '
    + 'sentence on why the top three win and one on why the bottom '
    + 'three lose.';
  const r = await withUsage({ job: 'INT-mubinflow-ae-site',
    step: 'bar-judge', role: 'creative-director',
    root: process.env.MF_JOBS_ROOT }, () => claudeAsk({
    model: 'claude-sonnet-5-5', system: SYSTEM, task }));
  const rank = /RANK:\s*([A-J ,>-]+)/.exec(r.text)?.[1].match(/[A-J]/g);
  out.push({ seed, mapping: set.map((c, i) => `${'ABCDEFGHIJ'[i]}=${c.src}:${
    c.h}`), rank, text: r.text, costUsd: r.costUsd });
}
fs.writeFileSync(new URL('judge.json', dir), JSON.stringify(out, null, 1));
for (const o of out) {
  const pos = o.rank.map((l, i) => [o.mapping.find((m) => m[0] === l), i + 1]);
  console.log(o.seed, o.costUsd, pos.map(([m, p]) => `${p}:${m.slice(2)}`)
    .join(' | '));
}
