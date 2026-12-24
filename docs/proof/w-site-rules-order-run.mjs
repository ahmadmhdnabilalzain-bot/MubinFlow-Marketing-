// 5bb proof: one order through the real step loop (design, motion, build)
// with stand-in model, picture and film seams; no paid call.
// Run from the repository root, with ffmpeg, LIGHTHOUSE_BIN, CHROME_PATH:
//   node docs/proof/w-site-rules-order-run.mjs <empty out dir>
// RUN=none: the design names nothing. RUN=differs: no film is made.
import '../../tools/lib/open-hold-for-tests.mjs';
import '../../tools/lib/gate-testkit.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { register } from 'tsx/esm/api';
import { runBound } from '../../tools/lib/website-steps.mjs';
import { makersFor } from '../../tools/lib/website-makers.mjs';
import { ARABIC_GATE, standInGate } from '../../tools/lib/arabic-headlines.mjs';
import { stateOf } from '../../tools/lib/website-state.mjs';
import { config as loopOf, stepAsk }
  from '../../tools/lib/gen-loop-testkit.mjs';
import * as flow from '../../tools/visual-flow.mjs';
register();
const dir = process.argv[2];
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
process.chdir(dir);
const png = path.join(dir, 'wm.png');
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i',
  'color=c=black:s=640x360', '-frames:v', '1', png]);
const concept = { id: 'c1',
  headline: 'Work shown first / العمل يظهر أولاً',
  centralIdea: 'one idea', palette: ['000000', 'e8e4da'],
  layout: ['hero'], heroTreatment: 'film', lookAndFeel: 'calm' };
const docFile = path.join(dir, 'concept.json');
fs.writeFileSync(docFile, JSON.stringify({ body: {
  landingConcepts: [concept] } }));
const sign = (a) => ({ artifact: a, kind: 'sign-off' });
const brief = path.join(dir, 'brief.md');
fs.writeFileSync(brief, '# stand-in brief');
const signed = ['client-brief', 'council-record', 'website-concept',
  'concept-preview',
  'website-concept-pictures', 'website-copy', 'website-visuals',
  'measurement-plan', 'website-brief', 'website-motion-choice'];
const file = path.join(dir, 'order.json');
fs.writeFileSync(file, JSON.stringify({ client: 'own', ownSite: true,
  judgeBy: 'owner', job: 'agency-only', orderId: 'o1', orderVersion: 1,
  brand: { kind: 'existing' }, brandDir: dir,
  businessRead: { file: brief, version: 1, writtenBy: 'strategist',
    signedBy: 'creative-director' }, sector: 'consultancy',
  intake: { standIn: true }, standIn: { file: brief },
  payments: [{ order: 'o1', paid: true }], signed, pictures: 5,
  motion: { motion: 'animated' }, logoJob: { file: png },
  shortlist: ['c1'], picks: [{ pick: 'c1', concept: 'c1', order: ['c1'],
    by: { role: 'owner' } }],
  records: [...signed
    .filter((s) => !/^website-(concept|brief|copy)$/.test(s)).map(sign),
    { artifact: 'website-concept', kind: 'sign-off', files: [docFile] }] }));
const film = path.join(dir, 'film.webm');
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i',
  'gradients=s=640x360:d=2:speed=0.2:c0=0x102030:c1=0x405060', '-c:v',
  'libvpx-vp9', '-b:v', '300k', film]);
const ANSWER = 'Mubin is a marketing studio in Dubai that serves businesses '
  + 'across the UAE. The team plans the work, makes each piece, and shows '
  + 'it to the client for approval before anything is published, with the '
  + 'scope and price model written down first.';
const DOT = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAf'
  + 'FcSJAAAADUlEQVR42mNkYGBgAAAABQABXvMqOgAAAABJRU5ErkJggg==';
const page = () => `<!doctype html>
<html lang="en" dir="ltr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Mubin, marketing studio in Dubai</title>
<style>body{margin:0;background:#000;color:#e8e4da;font:18px/1.6 system-ui}
main,header,footer{max-width:40rem;margin:0 auto;padding:1rem}
video{width:100%;height:auto;display:block;aspect-ratio:16/9}
a:focus-visible,video:focus-visible{outline:2px solid #e8e4da}</style></head>
<body><header>Mubin</header><main><h1>Work shown before it goes out</h1>
<p>${ANSWER}</p>
<video controls muted preload="none" poster="${DOT}"
 width="640" height="360" src="assets/film.webm"
 aria-label="How a piece of work moves to approval"></video>
<h2>How we work</h2><p>${ANSWER}</p><h2>What you approve</h2><p>${ANSWER}</p>
<h2>Where we are</h2><p>${ANSWER}</p></main><footer>Dubai, UAE</footer>
</body></html>`;
const rich = { routes: [{ kind: 'film', why: 'the offer is a process; a '
  + 'short film shows it' }], references: ['https://example.com/'] };
const answer = stepAsk(async (r) => {
  if (r.task.startsWith('Choose what this brand website')) {
    const said = process.env.RUN === 'none' ? { routes: [] } : rich;
    return { text: JSON.stringify(said),
      costUsd: 0, model: r.model };
  }
  return { text: r.task.startsWith('Write the image prompt') ? 'a prompt'
    : page(), costUsd: 0, model: 'claude-sonnet-5-6' };
});
const poster = path.join(dir, 'poster.webp');
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', film, '-frames:v',
  '1', poster]);
const makers = makersFor({ live: true, ask: answer, loop: loopOf(false),
  wordmark: png, image: async () => ({ png: fs.readFileSync(png),
    costUsd: 0 }), look: null,
  'website-motion': async () => ({ records: [{ artifact: 'website-motion',
    kind: 'make', role: 'web-developer', design: 'c1', model: 'stand-in',
    files: process.env.RUN === 'differs' ? []
      : [path.relative(dir, film)], costUsd: 0, round: 1,
    findings: 0, points: [], returns: 0, decidedBy: null, done: true,
    orderFileVersion: 1, started: '2026-12-24T09:00:00+04:00',
    finished: '2026-12-24T09:05:00+04:00' }] }) });
makers[ARABIC_GATE] = standInGate;
for (const step of ['website-design', 'website-motion', 'website-build']) {
  const at = stateOf(JSON.parse(fs.readFileSync(file, 'utf8'))).step;
  const r = await runBound(step, { file, flow, makers,
    jobNumber: 'C-0001-J001' });
  console.log(`${step} (order stood at ${at}):`, r.ok ? 'ok'
    : `${r.code} ${r.message}`);
  if (!r.ok) break;
}
const o = JSON.parse(fs.readFileSync(file, 'utf8'));
for (const r of o.records.filter((x) => x.kind === 'make')) {
  console.log('record', r.artifact, JSON.stringify(r.richMedia
    ?? r.files ?? r.buildDir));
}
console.log('stands at', stateOf(o).step);
const plan = path.join(dir, 'build', 'rich-media.json');
if (fs.existsSync(plan)) console.log(fs.readFileSync(plan, 'utf8'));
