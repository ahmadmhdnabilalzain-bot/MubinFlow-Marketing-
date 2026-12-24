// Rehearsal of the whole mubinflow-ae-site order with brief v10
// approved: run it ONLY in a scratch copy of the repository (it edits
// the order). Stand-in seats and stand-in paid doors; real gates, real
// filing, real builder. No paid call, nothing live.
//   node --import tsx lab/w-own-rehearsal/tests/rehearse.mjs <scratch-repo>
import '../../../tools/lib/gate-testkit.mjs';
import '../../../tools/lib/sector-bar-testkit.mjs';
import '../../../tools/lib/gen-loop-open-testkit.mjs';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { config as loopOf, stepAsk }
  from '../../../tools/lib/gen-loop-testkit.mjs';
import { standInSeat, reviewingSession }
  from '../../../tools/lib/site-standins-testkit.mjs';
import { signs } from '../../../tools/lib/make-testkit.mjs';
import { standInAsk } from '../../../tools/lib/site-build-fixture.mjs';
import { standInPageGate } from '../../../tools/lib/site-arabic-gate.mjs';
import { standInGate } from '../../../tools/lib/arabic-headlines.mjs';
import { makeDispatch } from '../../../tools/lib/visual-flow-make.mjs';
import { readOrderFile as read, writeOrderFile as write }
  from '../../../tools/lib/hand-edit.mjs';
import { websiteOrderPort } from '../../../tools/lib/website-order-port.mjs';
import { makersFor } from '../../../tools/lib/website-makers.mjs';
import { stateOf } from '../../../tools/lib/website-state.mjs';
import { motionMaker } from '../../../tools/lib/website-motion-maker.mjs';
import { approveFilmScript, filmScriptOf }
  from '../../../tools/lib/website-film-script.mjs';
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
const RICH = { routes: [{ kind: 'film', why: 'it shows the work' }],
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
  : fixture(r));
const ask = stepAsk(async (r) => {
  note('seat', r.unit ?? r.step ?? 'ask');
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
  return makeDispatch('make', file, artifact, { 'job-number': JOB,
    'jobs-root': DIR }, { ...base, seat: standInSeat([]), loop: config,
    pageGate: standInPageGate, session: reviewingSession(order.client, {
      artifact, get version() { return newest(artifact)?.version ?? 1; },
      open: (by, kind) => openOf(artifact, by, kind) }, []) });
} };

const makers = makersFor({ live: true, ask, image: picture, loop: config,
  jobsRoot: DIR, arabicGate: standInGate(),
  'website-motion': motionMaker({ ...film, ask }) });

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
  return false;
}

async function approveBrief() {
  process.exitCode = 0;
  await makeDispatch('make', F, 'client-brief', { 'job-number': JOB,
    'jobs-root': DIR }, { ...base,
    session: signs(ID, 'client-brief', 'pass', 10) });
  await makeDispatch('signoff', F, 'client-brief', { typed: 'approved' },
    base);
}

const CLIENT = ['pick', 'payment', 'brief-confirm', 'approve',
  'website-motion-choice', 'website-film-script', 'hosting'];
const port = websiteOrderPort(ID, { [ID]: F }, flow, false, makers);

// The order holds no picture of the Projects product's screens (see the
// report): grey stand-ins let the rehearsal go on past that stop.
async function standInScreens() {
  if (process.env.REHEARSE_NO_SCREENS) return;
  const dir = `${DIR}/rehearsal-screens`;
  fs.mkdirSync(dir, { recursive: true });
  const assets = [];
  for (const n of ['overview', 'site', 'quality']) {
    const file = `${dir}/projects-${n}.png`;
    fs.writeFileSync(file, (await picture({ prompt: n })).png);
    assets.push({ id: `projects-${n}`, product: 'MubinFlow - Projects',
      file });
  }
  fs.writeFileSync(`${dir}/record.json`, JSON.stringify({ madeBy:
    'the agency', bringer: 'web-developer', on: '2026-12-24' }));
  fs.writeFileSync(`${dir}/screens.json`, JSON.stringify(assets.map((x) => ({
    id: x.id, file: path.basename(x.file), title: 'Stand-in',
    shows: 'A stand-in screen.',
    label: 'STAND-IN with fictional data' }))));
  const o = read(F);
  write(F, { ...o, screenAssets: [...o.screenAssets ?? [], ...assets] });
}

await approveBrief();
await standInScreens();
for (let n = 0, last = ''; n < 20; n += 1) {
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
