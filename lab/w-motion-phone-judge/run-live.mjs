// Live run of the judge of motion, interaction, speed and the phone
// (LEDGER 4nt, 4nu, 4ny, 4kg) on one real page and one real story of
// this repository, beside the real evidence on this machine. The whole
// floor gate (tools/floor-all.mjs) refuses first, because most of the
// references' still pictures are not held here (see gate-refusal.txt);
// this run therefore files what the four-aspect judge makes of the
// evidence that is held, for every reference of the kind, with cost.
//   MF_JOBS_ROOT=lab/w-motion-phone-judge/jobs node --import tsx \
//     lab/w-motion-phone-judge/run-live.mjs page <capture> <probe>
//   ... story <film.mp4>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const [kind, a, b] = process.argv.slice(2);
const c = await import('../../packages/contract/src/index.ts');
const m = await import('../../packages/marketing/src/marketing/index.ts');
const { gatherLive } = await import('../../tools/lib/live-gather.mjs');
const { refsDir } = await import('../../tools/lib/references.mjs');
const { withUsage } = await import('../../tools/lib/usage.mjs');
const { claudeAsk } = await import('../../tools/lib/claude-ask.mjs');
const { buildSystem } = await import('../../tools/media-review.mjs');
const { checkedSeat, seatModel, shuffler } = await import(
  '../../tools/lib/floor-run.mjs');

const raw = JSON.parse(fs.readFileSync(path.join(root,
  'org/visual-evidence.json'), 'utf8'));
const evidence = c.marketingVisualEvidenceOf(raw);
const ids = c.marketingVisualState(kind, evidence).judge;
const aspects = c.marketingAspectsOf(kind).filter((x) =>
  c.MARKETING_LIVE_ASPECTS.includes(x));
const ours = kind === 'page' ? { capture: a, probe: b } : { film: a };
const input = await gatherLive({ ids, m, root, refDir: refsDir(), ours,
  aspects });
const { text: system } = buildSystem('creative-director');
const seat = seatModel();
const out = path.join(here, kind);
fs.mkdirSync(out, { recursive: true });
const judge = checkedSeat(async ({ task, files }) => {
  const r = await withUsage({ job: 'INT-motion-phone-judge',
    step: `live-${kind}`, role: 'creative-director' }, () => claudeAsk({
    model: seat, system, task, files }));
  fs.appendFileSync(path.join(out, 'answers.txt'),
    `--- ${r.model}, USD ${r.costUsd}\n${r.text}\n`);
  return { text: r.text, costUsd: r.costUsd, model: r.model };
}, seat);
const res = await m.marketingLiveJudge({ judge, shuffle: shuffler(7) },
  kind, ids, evidence, input);
fs.writeFileSync(path.join(out, 'live-result.json'),
  `${JSON.stringify(res, null, 1)}\n`);
const best = (x) => Math.max(...Object.values(res.refs).map(
  (r) => r[x]).filter((v) => v != null));
console.log(`${kind}: ${ids.length} references, ${res.gaps.length} gaps, `
  + `cost USD ${res.costUsd}`);
for (const x of aspects) {
  console.log(`  ${x}: ours ${res.ours[x] ?? 'not judged'}; best reference `
    + `${Number.isFinite(best(x)) ? best(x) : 'none judged'}`);
}
for (const n of res.notes.slice(0, 8)) console.log(`  note: ${n}`);
