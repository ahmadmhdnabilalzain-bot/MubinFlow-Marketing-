#!/usr/bin/env node
// The script and storyboard of our order's cinematic reel (p3), free of
// any film clip: the owner approves the script before the film is made.
//   node --import tsx tools/social-film-board.mjs <verb> <order> <piece>
//   verbs: script | mend (take up the talk) | revise <notes> | board | page
import { atHome } from './lib/talk-home.mjs';
import 'tsx';
import './lib/ts-load.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { ensureReferences } from './lib/ensure-references.mjs';
import { scriptHolds, settleScript } from './lib/social-film-talk.mjs';
import { citeFigures, reviseScript,
  writeFilmScript } from './lib/social-film-script.mjs';
import { filmPage } from './lib/film-board-page.mjs';
import { fileTalks } from './lib/talk-seat.mjs';
import { keepJson } from './lib/talks.mjs';
import { fileAccepted, orderPictures, restoreAccepted } from
  './lib/picture-file.mjs';
import { allowedScenes } from './lib/social-storyboard.mjs';

const root = path.resolve(import.meta.dirname, '..');
const [verb, order, piece, ...rest] = process.argv.slice(2);
const VERBS = ['script', 'mend', 'revise', 'board', 'page'];
if (!VERBS.includes(verb) || !order || !piece) {
  console.error('script | mend | revise <notes> | board [n...] | page '
    + '<order> <piece>');
  process.exit(2);
}
const home = path.join(root, 'jobs', order);
const dir = path.join(home, 'work', piece);
const job = `INT-social-${order}`;
process.env.MF_JOBS_ROOT ??= path.join(home, 'work', 'jobs');
fs.mkdirSync(path.join(process.env.MF_JOBS_ROOT, 'internal', job),
  { recursive: true });
const json = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const facts = () => { const d = path.join(home, 'records', 'social-facts');
  return json(path.join(d, fs.readdirSync(d)[0])).value.brief; };
const { withUsage } = await import('./lib/usage.mjs');
const { inPiece } = await import('./lib/generation-lift.mjs');
const piecewise = (fn) => inPiece({ order, piece,
  runsDir: path.join(home, 'lifts') }, fn);
// each call under its own step and role: a script is the copywriter's
// work, its reading the creative director's, a frame the media maker's
const { seatsOf } = await import('./lib/social-film-seats.mjs');
const { door, metered, write: draftOf } = seatsOf({ job, order, piece,
  withUsage, piecewise });

async function writeScript(how) {
  const { claudeAsk } = await import('./lib/claude-ask.mjs');
  const ask = claudeAsk;
  const write = draftOf(ask);
  const file = path.join(dir, 'script.json');
  const onFile = path.join(home, 'ideas-on-file.json');
  // an unread buyer's row lies in the job folder, where the sweep looks
  const hold = { root: path.join(process.env.MF_JOBS_ROOT, job), order: job };
  const again = { ask, write, door, brief: facts(), hold };
  // `mend` takes up the talk on the filed script where it stopped
  // a script whose talk is still open is taken up, never written anew
  const open = fs.existsSync(file) && scriptHolds(json(file)).length > 0;
  const got = how === 'mend' || (how !== 'revise' && open) ? json(file)
    : how === 'revise' ? await reviseScript({ ...again, got: json(file),
      notes: fs.readFileSync(rest[0], 'utf8') })
    : await writeFilmScript({ ask, write, door, brief: facts(), hold,
      kept: fileTalks(path.join(dir, 'talks.json')),
      onFile: fs.existsSync(onFile) ? json(onFile)[0]?.line : '' });
  const save = () => keepJson(file, got);
  atHome(got.talks ??= [], { file });
  save();
  await settleScript({ ...again, got, save });
  console.log(JSON.stringify(got.script, null, 1), got.reading,
    got.mendRefused ?? '');
  // a talk left open ends this step as it ends `board` and `page`
  confirmed();
}

// no frame is paid for and no page is shown while a talk is open
function confirmed() {
  const open = scriptHolds(json(path.join(dir, 'script.json')));
  if (open.length) {
    throw new Error(`the script's talk is held: ${open.join('; ')}: run mend`);
  }
}

async function board(only) {
  confirmed();
  const door = await import('./lib/people-door.mjs');
  const sp = await import('./lib/social-people.mjs');
  const kept = await orderPictures(home);
  await restoreAccepted(kept);
  const { script } = json(path.join(dir, 'script.json'));
  const base = sp.characterOf({ business: facts().business,
    order: `${order}-${piece}` }).character;
  const { who, age, sex } = script.person;
  // one person for the piece: whoever was first accepted stays
  const c = { ...base, id: script.person.id ?? base.id, age, sex,
    sheet: who };
  const o = { job, dir, ratio: '9:16', d: {},
    model: door.pictureModel('people', { width: 1080, height: 1920 }) };
  const wanted = script.shots.map((x, i) => ({ ...x, n: i + 1 }))
    .filter((x) => !only || only.includes(x.n));
  const shots = await allowedScenes({ shots: wanted, say: console.log,
    check: (still) => sp.peoplePrompt({ character: c,
      scene: `${still} ${who}. A still from a live-action film.` }),
    rewrite });
  await piecewise(() => door.personOf(o, c, shots[0].prompt));
  if (!script.person.id) {
    const file = path.join(dir, 'script.json');
    const all = json(file);
    all.script.person.id = c.id;
    fs.writeFileSync(file, `${JSON.stringify(all, null, 1)}\n`);
  }
  const make = async (x) => {
    try {
      const t = await piecewise(() => door.peopleShot(o,
        { prompt: x.prompt, scene: x.still, character: c.id,
          piece: `${piece} shot-${x.n}` }));
      fs.writeFileSync(path.join(dir, `shot-${x.n}.png`), t.bytes);
      console.log(x.n, t.faceless ? 'faceless' : 'accepted');
    } catch (e) { console.log(x.n, 'ERR', e.message.slice(0, 300)); }
  };
  for (let i = 0; i < shots.length; i += 3) {
    await Promise.all(shots.slice(i, i + 3).map(make));
  }
  await fileAccepted(kept);
}

async function rewrite(still, why) {
  const { claudeAsk } = await import('./lib/claude-ask.mjs');
  const { loopConfig, loopModels } = await import(
    './lib/gen-loop-config.mjs');
  return (await metered('rescene', 'generation-specialist', () => claudeAsk({
    channel: 'film-seats',
    step: 'adjust',
    model: loopModels(loopConfig()).draft, system: '', files: [],
    task: `This first frame was refused: ${why}. Write it again without `
      + `that, the same moment. Answer with the prompt only.\n${still}` })))
    .text;
}

// the page the owner reads, from the filed frames only
async function page() {
  confirmed();
  const kept = await orderPictures(home);
  await fileAccepted(kept);
  const file = path.join(dir, 'script.json');
  const all = json(file);
  const script = citeFigures(all.script, facts());
  fs.writeFileSync(file, `${JSON.stringify(all, null, 1)}\n`);
  const brands = path.join(home, 'records', 'social-brand');
  const brand = json(path.join(brands, fs.readdirSync(brands)[0])).value;
  const out = path.join(root, 'lab/w-social-film', `${piece}-script.png`);
  await filmPage({ script, piece, kept, root, out, brand,
    pins: path.join(home, 'pictures', `pins-${piece}.json`) });
  console.log(out);
}

/** The verb asked for, after the makers' own packs are there (4ny). The
 * check runs under this order, so the judging hold is asked, not passed
 * by: it opens only for an order the owner lifted. */
export async function main() {
  await metered('draft', 'copywriter', () => ensureReferences({
    pack: ['copywriter', 'creative-director', 'generation-specialist'] }));
  if (verb === 'board') await board(rest.length && rest.map(Number));
  else if (verb === 'page') await page();
  else await writeScript(verb);
}

await main();
