// The real doors of the parts maker: the film producer's list (action
// film-prepare), pictures through the people picture road (people-take,
// judged by people-judge), the test take's verdict by the film viewer and
// judge seat, and Blender through packages/scene-kit. Every model call is
// metered under the order's job, whose cap the usage gate holds.
import fs from 'node:fs';
import path from 'node:path';
import { forCall } from './actions.mjs';
import { withUsage } from './usage.mjs';
import { PRICE } from './social-genfilm-price.mjs';
import { filmJudges } from './social-genfilm-people.mjs';
import { judgeOf } from './people-verdict.mjs';
import { pictureModel } from './people-render.mjs';
import { seatOf, takeOf } from './people-take.mjs';
import { QUESTION } from './people-judge.mjs';
import { ffmpeg } from './social-genfilm-ffmpeg.mjs';
import { FPS } from './social-genfilm-rules.mjs';

const SIZE = { width: 1080, height: 1920 };
const SHEET_QUESTION = 'This is a cast sheet: one person shown as a large '
  + 'face, full front, full back and expressions on plain grey. The '
  + 'repeats are asked for and are no tell. ';
const NONE = 'No national dress and no flag may be seen: answer no if one '
  + 'is. ';

const json = (text) => JSON.parse(/\{[\s\S]*\}/.exec(String(text))[0]);

async function models() {
  const { loopConfig, loopModels } = await import('./gen-loop-config.mjs');
  return loopModels(loopConfig());
}

async function scene(seat, a) {
  const kit = await import(new URL(
    '../../packages/scene-kit/src/render/index.ts', import.meta.url).href);
  if (!kit.findBpyPython()) return { held: 'no render machine is on' };
  const r = await seat({ step: 'scene', model: (await models()).draft,
    files: [], task: 'Write one scene-kit SceneSpec (version 1, canvas '
      + '1080x1920) as a JSON object only: a grey blocking scene of this '
      + 'shot, plain shapes, one pose view a step of the camera path. Shot: '
      + `${a.action}. Camera: ${a.camera}. It must show: ${a.clip}.` });
  const out = path.join(a.dir, `block-${a.shot}`);
  const got = await kit.renderScene(json(r.text), out);
  const file = `${a.id}-block-${a.shot}.mp4`;
  const list = path.join(out, 'frames.txt');
  fs.writeFileSync(list, got.manifest.frames.map((f) =>
    `file '${path.join(out, f.files.beauty)}'\nduration 0.25\n`).join(''));
  ffmpeg(['-f', 'concat', '-safe', '0', '-i', list, '-vf', `fps=${FPS}`,
    '-pix_fmt', 'yuv420p', path.join(a.dir, file)]);
  return { file };
}

/** Every door files its calls under the order's job and jobs root, as
 * the film's other doors do: the usage record is where they are counted. */
export function inOrderJob(o, ports) {
  const at = { job: o.job, root: o.jobsRoot, step: 'social-film-parts',
    role: 'media-generation', service: 'social-content' };
  return Object.fromEntries(Object.entries(ports).map(([name, door]) =>
    [name, typeof door === 'function'
      ? (a) => withUsage(at, () => door(a)) : door]));
}

/** The `parts` port of one order's film. `o`:
 * { job, jobsRoot, dir, ask? }. */
export function partsPorts(o) {
  const own = { job: o.job, dir: o.dir, ratio: '9:16', d: { ask: o.ask },
    model: pictureModel('cast', SIZE) };
  const seat = seatOf(o.job, own.d);
  const judges = filmJudges(o);
  return inOrderJob(o, {
    price: PRICE.picture,
    async write(task) {
      const block = forCall({ declared: ['film-prepare'] }).block;
      const r = await seat({ step: 'film-prepare', model: (await models())
        .draft, files: [], task: `${block}\n\nYou are the film producer. `
        + task });
      return r.text;
    },
    async picture({ kind, prompt }) {
      const got = await takeOf(own, { task: prompt, uploads: [],
        people: kind === 'cast' });
      return { bytes: got.bytes, costUsd: got.costUsd };
    },
    async judge({ kind, bytes }) {
      return judgeOf(own, bytes, { question: `${kind === 'cast'
        ? SHEET_QUESTION : ''}${NONE}${QUESTION}` });
    },
    async choose({ entry, look, pictures }) {
      const r = await seat({ step: 'judge', model: (await models()).review,
        task: `Pick the sheet that best serves the part "${entry.role}" and `
          + `this look: ${JSON.stringify(look)}. Answer {"pick": n} only, n `
          + 'from 0 in the order of the pictures.',
        files: pictures.map((bytes, i) => ({ name: `sheet-${i}.png`,
          bytes })) });
      return json(r.text).pick;
    },
    async verdict({ takes, refs, shot }) {
      const seen = [];
      for (const t of takes) seen.push({ model: t.model,
        seen: await judges.watch(t.file) });
      const r = await judges.ask({ step: 'judge',
        task: `${forCall({ declared: ['film-prepare'] }).block}\n\nJudge the `
          + 'test take against the cast sheet and place in the pictures: '
          + 'face, light and acting. A viewer wrote what each model\'s take '
          + `shows: ${JSON.stringify(seen)}. The shot: ${JSON.stringify(shot)}.`
          + ' Answer {"pass": true|false, "judged": why, "moreReal": one of '
          + `${JSON.stringify(takes.map((t) => t.model))}} only.`, files:
          refs.map((bytes, i) => ({ name: `ref-${i}.png`, bytes })) }); return
          json(r.text); }, scene: (a) => scene(seat, a), }); }
