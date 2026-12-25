// Free dry run of the period comparison, pacing watch and report
// (4wk). INVENTED fixture days for a fixture client; no model, no paid
// call, no real order.
//   node --import tsx tools/period-watch-dry-run.mjs \
//     > docs/verification/period-watch.txt
import * as m from '../packages/engine/src/marketing/index.ts';

const add = (d, n) => new Date(Date.parse(`${d}T00:00:00Z`)
  + n * 86_400_000).toISOString().slice(0, 10);
const run = (from, n, reach) => Array.from({ length: n }, (_, i) => ({
  day: add(from, i), state: 'read', figures: { reach } }));
const say = (s = '') => console.log(s);

say('PERIOD WATCH DRY RUN: FIXTURE client (invented figures)');
say();
const prev = run('2026-09-01', 30, 100);
say('== 1. Dashboard: this period beside the previous (30 days) ==');
for (const [label, now] of [['fell', run('2026-10-01', 30, 70)],
  ['rose', run('2026-10-01', 30, 130)],
  ['too few days', run('2026-10-01', 3, 70)]]) {
  const c = m.marketingComparePeriods([...prev, ...now], 'reach',
    '2026-10-30', 30);
  say(`${label}: ${c.direction}, tone ${m.marketingChangeTone(c.direction)}`
    + `; ${m.marketingChangeWords(c)}`);
}
say();
say('== 2. Pacing watch, day 15 of the period (2026-10-15) ==');
const facts = { platform: 'instagram', periodStart: '2026-10-01',
  length: 30, today: '2026-10-15', winningFormats: ['reel-15s'],
  losingFormats: ['carousel-5'], winnerPost: 'p-7', adsCapLeft: 0 };
for (const reach of [95, 70]) {
  const p = m.marketingPeriodPacing([...prev, ...run('2026-10-01', 15,
    reach)], 'reach', '2026-10-01', 30, '2026-10-15');
  say(`daily reach ${reach}: ${p.state}. ${p.why}`);
  const r = m.marketingCorrectivePlan(p, facts);
  if (r) {
    say(`  recorded steps: ${r.steps.map((s) => s.kind).join(', ')}`);
    say(`  held: ${r.held.join('; ')}`);
    say(`  client words: ${r.clientWords}`);
    say(`  weekly message: ${m.marketingWeeklyPacingText([r])}`);
  }
}
say();
say('== 3. This period beside the last: moving dates ==');
const jul = m.marketingComparePeriods([...run('2026-06-01', 30, 100),
  ...run('2026-07-01', 30, 80)], 'reach', '2026-07-30', 30);
const oct = m.marketingComparePeriods([...prev, ...run('2026-10-01', 30,
  70)], 'reach', '2026-10-30', 30);
const dec = m.marketingComparePeriods([...run('2026-10-26', 30, 100),
  ...run('2026-11-25', 30, 90)], 'reach', '2026-12-24', 30);
for (const [l, c] of [['July', jul], ['October', oct], ['National Day',
  dec]]) {
  const when = m.marketingSeasonsOver(c.now.from, c.now.to)
    .map((x) => `${x.name}${x.estimate ? ' (estimate)' : ''}`);
  say(`${l}: ${m.marketingChangeWords(c)}\n  dates: ${
    when.join(', ') || 'no season'}`);
}
