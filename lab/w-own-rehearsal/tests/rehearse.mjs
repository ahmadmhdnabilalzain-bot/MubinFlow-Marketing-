// Rehearsal of the whole mubinflow-ae-site order from a stand-in pick:
// run it ONLY in a scratch copy of the repository (it edits the order).
// Stand-in seats, paid doors, Lighthouse and owner verdicts; real gates,
// filing and builder. No paid call, nothing live.
//   node --import tsx lab/w-own-rehearsal/tests/rehearse.mjs <scratch-repo>
import '../../../tools/lib/gate-testkit.mjs';
import '../../../tools/lib/sector-bar-testkit.mjs';
import '../../../tools/lib/gen-loop-open-testkit.mjs';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { config as loopOf, stepAsk }
  from '../../../tools/lib/gen-loop-testkit.mjs';
import { standInSeat, reviewingSession }
  from '../../../tools/lib/site-standins-testkit.mjs';
import { standInAsk } from '../../../tools/lib/site-build-fixture.mjs';
import { standInPageGate } from '../../../tools/lib/site-arabic-gate.mjs';
import { standInGate } from '../../../tools/lib/arabic-headlines.mjs';
import { makeDispatch } from '../../../tools/lib/visual-flow-make.mjs';
import { readOrderFile as read, writeOrderFile as write }
  from '../../../tools/lib/hand-edit.mjs';
import { websiteOrderPort } from '../../../tools/lib/website-order-port.mjs';
import { makersFor } from '../../../tools/lib/website-makers.mjs';
import { stateOf } from '../../../tools/lib/website-state.mjs';
import { planOf as ideasOf, selectionOf }
  from '../../../tools/lib/interaction-testkit.mjs';
import { entries } from '../../../tools/lib/interaction-index.mjs';
import { motionMaker } from '../../../tools/lib/website-motion-maker.mjs';
import { approveFilmScript, filmScriptOf }
  from '../../../tools/lib/website-film-script.mjs';
import { cardConcept, pickedCard }
  from '../../../tools/lib/concept-expand.mjs';
import { brandHeader } from '../../../tools/lib/make-concept.mjs';
import { docOf } from '../../../tools/lib/make-host.mjs';
import { openMakeHost } from '../../../tools/lib/make-util.mjs';
import * as stand from '../../../tools/lib/cards-expand-standin.mjs';
import * as rule from '../../../packages/contract/src/index.ts';
import { expandViaFlow }
  from '../../../tools/lib/card-expand-live.mjs';
import { buildRecordOf } from '../../../tools/lib/build-folder.mjs';
import * as vf from '../../../tools/visual-flow.mjs';

const here = path.resolve(import.meta.dirname, '..', '..', '..');
if (here === process.env.MF_REAL_REPO) throw new Error('scratch only');
process.chdir(here);
const ID = 'mubinflow-ae-site';
const DIR = `jobs/${ID}`;
const F = `${DIR}/order.json`;
const JOB = `INT-${ID}`;
process.env.MF_JOBS_ROOT = DIR;
process.env.MF_STANDIN_COPY = 'rich';
const sharp = createRequire(path.join(here,
  'packages/site-workspace/package.json'))('sharp');
const calls = [];
const note = (kind, what) => calls.push({ kind, what });

const picture = async ({ prompt, model }) => {
  note('picture', model ?? 'default');
  const svg = `<svg width="1600" height="1000" xmlns="http://www.w3.org/`
    + `2000/svg"><rect width="100%" height="100%" fill="#232B36"/>`
    + `<rect x="120" y="120" width="900" height="520" fill="#434C59"/>`
    + `<text x="120" y="800" font-size="64" fill="#F4F6F8">STAND-IN</text>`
    + '</svg>';
  return { png: await sharp(Buffer.from(svg)).png().toBuffer(), costUsd: 0 };
};
// live 3D: the one choice the builder places itself; the owner's to make
const RICH = { routes: [{ kind: 'live-3d', why: 'it shows the work' }],
  pages: [], references: ['https://lusion.co/'] };
const SHOTS = { size: '720p', shots: [{ seconds: 4,
  scene: 'papers on a desk settle into one tidy stack' }] };
const film = { filmPorts: async () => ({}), loop: loopOf(false),
  filmRoad: async ({ dir, id }) => {
    note('film', id);
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i',
      'testsrc=size=1280x720:rate=24:duration=4', '-pix_fmt', 'yuv420p',
      path.join(dir, `${id}.mp4`)]);
    return { spendUsd: 0 };
  } };
const fixture = standInAsk();
// a page's plan from its own outline: a layout each section may take,
// never the same twice running
const planOf = (task) => {
  let last = '';
  const sections = [...task.matchAll(/^section \d+: .*may use: (.*)$/gm)]
    .map((m) => {
      const can = m[1].split(' ');
      const layout = can.find((l) => l !== last && l !== 'showcase')
        ?? can[0];
      last = layout;
      return { layout, screen: null };
    });
  return { hero: 'type', heroScreen: null, sections, css: '' };
};
const design = async (r) => (/^page-/.test(r.unit)
  ? { text: JSON.stringify(planOf(r.task)), model: r.model, costUsd: 0 }
  : noCodeBackground(await fixture(r)));
// no picture drawn by code, backgrounds included: the scene is none
const noCodeBackground = (a) => ({ ...a,
  text: a.text?.replace(/("scene":\s*)"[^"]+"/g, '$1"none"') });
// the live-3D planning agents, answering with the true shape
const INTERACTION = [['intent', 'Before any technique',
  () => ({ feel: 'measured', do: ['open a system and come back'] })],
['select', 'Choose by meaning', () => selectionOf(entries())],
['plan', 'Plan the live 3D', () => ideasOf()],
['review', 'You did not write', () => ({ score: 95, adjustments: [] })],
['adjust', 'Apply every adjustment', () => ideasOf()]];
const ask = stepAsk(async (r) => {
  note('seat', r.unit ?? r.step ?? 'ask');
  const agent = INTERACTION.find(([, head]) => r.task?.startsWith(head));
  if (agent) return { text: JSON.stringify(agent[2]()), costUsd: 0,
    model: r.model };
  if (r.unit !== undefined) return design(r);
  const said = /Choose what this brand website/.test(r.task) ? RICH
    : /plain everyday words/.test(r.task) ? SHOTS : 'A calm picture.';
  return { text: typeof said === 'string' ? said : JSON.stringify(said),
    costUsd: 0, model: 'claude-sonnet-5-6' };
});
// the reviews are open in this test config only
const config = loopOf(false);
const agents = read('org/org.json').agents.map((a) => a.id);
const base = { read, write, needsOf: vf.needsOf, agents, root: here,
  refusals: vf.refusals };

// what the stand-in seats are asked about: the store's newest version
const docsIn = (v) => (!v || typeof v !== 'object' ? []
  : v.envelope?.artifact ? [v] : Object.values(v).flatMap(docsIn));
const newest = (artifact) => fs.readdirSync(`${F}.store/store`)
  .flatMap((n) => fs.readFileSync(path.join(`${F}.store/store`, n), 'utf8')
    .split('\n').filter(Boolean).flatMap((l) => docsIn(JSON.parse(l))))
  .filter((d) => d.envelope.artifact === artifact)
  .reduce((best, d) => (d.envelope.version >= (best?.envelope.version ?? 0)
    ? d : best), null)?.envelope;
const openOf = (artifact, by, kind = 'blocking') =>
  (newest(artifact)?.ledger ?? []).filter((p) => p.state === 'open'
    && p.kind === kind && p.by === by);

/** `make` and `signoff` with stand-in seats; the rest is the flow's. */
const flow = { ...vf, main: async (argv) => {
  const [cmd, file, artifact] = argv;
  if (cmd !== 'make') return vf.main(argv);
  const order = read(file);
  if (artifact === 'website-concept') return expand(file, order);
  return makeDispatch('make', file, artifact, { 'job-number': JOB,
    'jobs-root': DIR }, { ...base, seat: standInSeat([]), loop: config,
    pageGate: standInPageGate, session: reviewingSession(order.client, {
      artifact, get version() { return newest(artifact)?.version ?? 1; },
      open: (by, kind) => openOf(artifact, by, kind) }, []) });
} };

/** The picked card written out, the maker and review as stand-ins. */
async function expand(file, order) {
  const concept = cardConcept(order, pickedCard(order), brandHeader(order),
    rule);
  const w = await openMakeHost(file, order);
  const had = await docOf(w, 'website-concept');
  await w.close();
  const next = (had?.record.envelope.version ?? 0) + 1;
  await makeDispatch('make', file, 'website-concept', { 'job-number': JOB,
    'jobs-root': DIR }, { ...vf.makeDeps(), ask: stand.standInReview(concept.id),
    captureProbe: async () => [], ensure: async () => {},
    session: stand.standInSession(stand.submission(order, concept,
      brandHeader(order), next)) });
}

const makers = makersFor({ live: true, ask, image: picture, loop: config,
  jobsRoot: DIR, arabicGate: standInGate,
  'website-motion': motionMaker({ ...film, ask }),
  cards: { live: false, ask, expand: expandViaFlow, jobsRoot: DIR },
  // STEPPED OVER, only when asked: nothing places the planned opening on a
  // code-composed site yet, so the steps after the build cannot be reached
  ...process.env.MF_REHEARSE_NO_OPENING
    ? { interact: async () => [], trial: async () => [] } : {} });

/** The client's moves of the rehearsal, made only on the scratch copy. */
async function clientMove(step) {
  if (step === 'website-motion-choice') {
    const choice = path.join(DIR, 'rehearsal-motion.json');
    fs.writeFileSync(choice, JSON.stringify({ motion: 'film',
      by: { role: 'owner', name: 'Owner' }, at: new Date().toISOString() }));
    await vf.main(['motion', F, choice]);
    return true;
  }
  if (step === 'website-film-script') {
    const s = filmScriptOf(read(F));
    console.log(`SCRIPT SHOWN v${s.n}, films so far: ${
      calls.filter((c) => c.kind === 'film').length}\n${s.text}`);
    await approveFilmScript(F, s.n);
    return true;
  }
  // on our own site the owner gives both verdicts (4xe): stand-in yes
  if (step === 'build-match' || step === 'bar-compare') {
    const rec = buildRecordOf(read(F));
    process.exitCode = 0;
    await vf.main([step, F, '--version', String(rec.rec.version ?? rec.n),
      '--by', 'Owner', '--verdict',
      step === 'build-match' ? 'match' : 'passes']);
    const ok = !process.exitCode;
    process.exitCode = 0;
    console.log(`OWNER ${step} ${ok ? 'given' : 'refused'}`);
    return ok;
  }
  return false;
}

// no clone of the private product repository here: the scratch order
// drops its materials; a stand-in seat reads none of their text
write(F, { ...read(F), materials: [] });
// Lighthouse is no dependency of the repository: a stand-in writes a good
// reading, so the build's own path runs. The real run needs the real one.
const lighthouse = path.join(os.tmpdir(), 'rehearsal-lighthouse.mjs');
fs.writeFileSync(lighthouse, `#!${process.execPath}
import fs from 'node:fs';
const out = process.argv.find((a) => a.startsWith('--output-path='))
  .split('=')[1];
fs.writeFileSync(out, JSON.stringify({ audits: {
  'largest-contentful-paint': { numericValue: 1500 },
  'cumulative-layout-shift': { numericValue: 0.01 },
  'total-blocking-time': { numericValue: 20 },
  'first-contentful-paint': { numericValue: 900 } }, categories: {
  performance: { score: 0.99 }, seo: { score: 1 },
  accessibility: { score: 1 } } }));
`, { mode: 0o755 });
Object.assign(process.env, { LIGHTHOUSE_BIN: lighthouse,
  LIGHTHOUSE_RUNS: '1', CHROME_PATH: '/opt/pw-browsers/chromium' });
// a stand-in model for the live scene: the order holds none yet
write(F, { ...read(F), productModel: { file: path.resolve(
  'lab/cap-blender/public/models/bottle.ktx2.glb') } });

// a stand-in for the opening's still: the walk-in's render, which no step
// records on the order yet
const still = path.join(DIR, 'rehearsal-still.png');
fs.copyFileSync('docs/briefs/site-v3-client/screens/projects/'
  + 'projects-project-home.png', still);
write(F, { ...read(F), openingStill: { file: path.relative(process.cwd(),
  still) } });

const CLIENT = ['pick', 'payment', 'brief-confirm', 'approve',
  'website-motion-choice', 'website-film-script', 'hosting',
  'build-match', 'bar-compare'];
const port = websiteOrderPort(ID, { [ID]: F }, flow, false, makers);

for (let n = 0, last = ''; n < 40; n += 1) {
  const st = await port.state(ID, ID);
  const key = `${st.step}:${st.round ?? ''}`;
  if (CLIENT.includes(st.step) && await clientMove(st.step)) continue;
  if (CLIENT.includes(st.step) || st.done) {
    console.log(`PAUSE ${st.step}: the client's move`);
    break;
  }
  const t = Date.now();
  const before = calls.length;
  const r = await port.run(ID, ID, st.step);
  const made = calls.slice(before);
  console.log(`STEP ${st.step} ${r.ok ? 'ran' : 'stopped'} `
    + `${r.message ?? r.note ?? ''} [${((Date.now() - t) / 1000)
      .toFixed(0)}s; seats ${made.filter((c) => c.kind === 'seat').length}, `
    + `pictures ${made.filter((c) => c.kind === 'picture')
      .map((c) => c.what).join(' ')}]`);
  // the service ticks again after a wait; the same stop twice ends it
  const stop = r.ok ? '' : `${st.step} ${r.message}`;
  if (stop ? stop === last : key === last) break;
  last = stop || key;
}
console.log('END', JSON.stringify(stateOf(read(F))));
