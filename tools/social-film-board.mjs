#!/usr/bin/env node
// The script and storyboard of our order's cinematic reel (p3), free of
// any film clip: the owner approves the script before the film is made.
//   node --import tsx tools/social-film-board.mjs script|mend|board|sheet
import './lib/ts-load.mjs';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { mendScript, writeFilmScript } from './lib/social-film-script.mjs';

const root = path.resolve(import.meta.dirname, '..');
const order = 'mubinflow-social-1', piece = 'p3';
const home = path.join(root, 'jobs', order);
const dir = path.join(home, 'work', piece);
const job = `INT-social-${order}`;
process.env.MF_JOBS_ROOT ??= path.join(home, 'work', 'jobs');
fs.mkdirSync(path.join(process.env.MF_JOBS_ROOT, 'internal', job),
  { recursive: true });
const json = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const facts = () => { const d = path.join(home, 'records', 'social-facts');
  return json(path.join(d, fs.readdirSync(d)[0])).value.brief; };
const SCREEN = path.join(root, 'docs/briefs/site-v3-client/screens/'
  + 'insurance-brokers/social/broker-renewals.png');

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
  const got = mend
    ? await mendScript({ ask, write, brief: facts(), got: json(file) })
    : await writeFilmScript({ ask, write, brief: facts(),
      onFile: json(path.join(home, 'ideas-on-file.json'))[0].line });
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(got, null, 1)}\n`);
  console.log(JSON.stringify(got.script, null, 1), got.reading,
    got.mendRefused ?? '');
}

async function board(only) {
  const door = await import('./lib/people-door.mjs');
  const sp = await import('./lib/social-people.mjs');
  const { script } = json(path.join(dir, 'script.json'));
  const base = sp.characterOf({ business: 'brokerage', order: `${order}-p3` })
    .character;
  const c = { ...base, age: 34 };
  const o = { job, dir, ratio: '9:16', d: {},
    model: door.pictureModel('people', { width: 1080, height: 1920 }) };
  const shots = script.shots.map((x, i) => ({ ...x, n: i + 1 }))
    .filter((x) => !x.screen && (!only || only.includes(x.n)));
  const scene = (x) => sp.peoplePrompt({ character: c, scene: `${x.still} A `
    + 'woman in her thirties. A still from a live-action film.' }).prompt;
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
  const files = script.shots.map((x, i) => (x.screen ? SCREEN
    : path.join(dir, `shot-${i + 1}.png`)));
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
    path.join(out, 'p3-board.jpg')]);
  if (r.status !== 0) throw new Error(String(r.stderr));
  console.log(`${have.length}/${files.length} frames`);
}

const [verb, ...rest] = process.argv.slice(2);
if (verb === 'script') await writeScript();
else if (verb === 'mend') await writeScript(true);
else if (verb === 'board') await board(rest.length && rest.map(Number));
else if (verb === 'sheet') sheet();
else { console.error('script | mend | board [n...] | sheet'); process.exit(2); }
