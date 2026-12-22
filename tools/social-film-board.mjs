#!/usr/bin/env node
// The script and storyboard of our order's cinematic reel (p3), free of
// any film clip: the owner approves the script before the film is made.
//   node --import tsx tools/social-film-board.mjs <verb> <order> <piece>
//   verbs: script | mend | board [n...] | sheet
import './lib/ts-load.mjs';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { mendScript, writeFilmScript } from './lib/social-film-script.mjs';
import { allowedScenes } from './lib/social-storyboard.mjs';

const root = path.resolve(import.meta.dirname, '..');
const [verb, order, piece, ...rest] = process.argv.slice(2);
if (!['script', 'mend', 'board', 'sheet'].includes(verb) || !order || !piece) {
  console.error('script | mend | board [n...] | sheet <order> <piece>');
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
const metered = (step, fn) => withUsage({ job, step: `p3-${step}`, order,
  role: 'media-generation', service: 'social-content' }, fn);

async function writeScript(mend) {
  const { claudeAsk } = await import('./lib/claude-ask.mjs');
  const { generateWith } = await import('./lib/gen-loop-ports.mjs');
  const ask = (c) => metered(c.step ?? 'ask', () => claudeAsk(c));
  const write = (task) => piecewise(async () => {
    const r = await generateWith({ id: `${job}:p3-script`, kind: 'text',
      service: 'social', madeBy: 'gateway', task }, ask);
    if (r.held) throw new Error('review held: the script is not final');
    return String(r.content);
  });
  const file = path.join(dir, 'script.json');
  const onFile = path.join(home, 'ideas-on-file.json');
  const got = mend
    ? await mendScript({ ask, write, brief: facts(), got: json(file) })
    : await writeFilmScript({ ask, write, brief: facts(),
      onFile: fs.existsSync(onFile) ? json(onFile)[0]?.line : '' });
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(got, null, 1)}\n`);
  console.log(JSON.stringify(got.script, null, 1), got.reading,
    got.mendRefused ?? '');
}

async function board(only) {
  const door = await import('./lib/people-door.mjs');
  const sp = await import('./lib/social-people.mjs');
  const { script } = json(path.join(dir, 'script.json'));
  const base = sp.characterOf({ business: facts().business,
    order: `${order}-${piece}` }).character;
  const who = script.person.who;
  const c = { ...base, age: script.person.age, sheet: who };
  const o = { job, dir, ratio: '9:16', d: {},
    model: door.pictureModel('people', { width: 1080, height: 1920 }) };
  const wanted = script.shots.map((x, i) => ({ ...x, n: i + 1 }))
    .filter((x) => !x.screen && (!only || only.includes(x.n)));
  const shots = await allowedScenes({ shots: wanted, say: console.log,
    check: (still) => sp.peoplePrompt({ character: c,
      scene: `${still} ${who}. A still from a live-action film.` }),
    rewrite: async (still, why) => {
      const { claudeAsk } = await import('./lib/claude-ask.mjs');
      const { loopConfig, loopModels } = await import(
        './lib/gen-loop-config.mjs');
      return (await metered('rescene', () => claudeAsk({ step: 'adjust',
        model: loopModels(loopConfig()).draft, system: '', files: [],
        task: `This first frame was refused: ${why}. Write it again without `
          + `that, the same moment. Answer with the prompt only.\n${still}` })))
        .text;
    } });
  const scene = (x) => x.prompt;
  await piecewise(() => door.personOf(o, c, scene(shots[0])));
  const make = async (x) => {
    try {
      const t = await piecewise(() => door.oneTake(o, { prompt: scene(x),
        character: c.id, label: `shot-${x.n}` }));
      fs.writeFileSync(path.join(dir, `shot-${x.n}.png`), t.bytes);
      console.log(x.n, t.verdict.believed, t.verdict.change?.slice(0, 200));
    } catch (e) { console.log(x.n, 'ERR', e.message.slice(0, 300)); }
  };
  for (let i = 0; i < shots.length; i += 3) {
    await Promise.all(shots.slice(i, i + 3).map(make));
  }
}

function sheet() {
  const { script } = json(path.join(dir, 'script.json'));
  const files = script.shots.map((x, i) => (x.screen
    ? path.join(root, x.screen) : path.join(dir, `shot-${i + 1}.png`)));
  const have = files.filter((f) => fs.existsSync(f));
  const cell = (i) => `[${i}]scale=360:640:force_original_aspect_ratio=`
    + `decrease,pad=366:646:-1:-1:white[c${i}]`;
  const lay = have.map((_, i) => `${(i % 4) * 366}_${
    Math.floor(i / 4) * 646}`).join('|');
  const out = path.join(root, 'lab/w-social-film');
  fs.mkdirSync(out, { recursive: true });
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error',
    ...have.flatMap((f) => ['-i', f]), '-filter_complex',
    `${have.map((_, i) => cell(i)).join(';')};${have.map((_, i) =>
      `[c${i}]`).join('')}xstack=inputs=${have.length}:layout=${lay}:`
    + 'fill=gray', '-frames:v', '1', '-q:v', '4',
    path.join(out, `${piece}-board.jpg`)]);
  if (r.status !== 0) throw new Error(String(r.stderr));
  console.log(`${have.length}/${files.length} frames`);
}

if (verb === 'script') await writeScript();
else if (verb === 'mend') await writeScript(true);
else if (verb === 'board') await board(rest.length && rest.map(Number));
else sheet();
