// The real doors of the parts maker: the film producer's list (action
// film-prepare), pictures through the people picture road (people-take,
// judged by people-judge), the test take's verdict by the film viewer and
// judge seat, and Blender through packages/scene-kit. Every model call is
// metered under the order's job, whose cap the usage gate holds.
import { REEL } from './social-genfilm-shape.mjs';
import { forCall } from './actions.mjs';
import { withUsage } from './usage.mjs';
import { PRICE } from './social-genfilm-price.mjs';
import { filmJudges } from './social-genfilm-people.mjs';
import { CLASS, peopleTalks } from './people-talk.mjs';
import { judgeOf } from './people-verdict.mjs';
import { pictureModel } from './people-render.mjs';
import { seatOf, takeOf } from './people-take.mjs';
import { QUESTION } from './people-judge.mjs';
import { renderBlocking } from './social-genfilm-block.mjs';
import { aloneOf } from './strict-answer.mjs';

const SHEET_QUESTION = 'This is one casting picture of one person on '
  + 'plain grey, the reference for later shots. ';
const NONE = 'No national dress and no flag may be seen: answer no if one '
  + 'is. ';

/** A judge's object said alone, else empty: a quoted form is no verdict. */
export const partsSaid = (text) => aloneOf(String(text)) ?? {};

async function models() {
  const { loopConfig, loopModels } = await import('./gen-loop-config.mjs');
  return loopModels(loopConfig());
}

async function scene(seat, a) {
  const kit = await import(new URL(
    '../../packages/scene-kit/src/render/index.ts', import.meta.url).href);
  if (!kit.findBpyPython()) return { held: 'no render machine is on' };
  const r = await seat({ work: 'production-plan',
    step: 'film-blocking', model: (await models()).draft,
    files: [], task: 'Write the grey blocking of this shot as one JSON '
      + 'object only: {"scene": {"shapes": [{"id", "color": a grey, "boxes": '
      + '[[x, y, z, width, depth, height]]}]}, "from": '
      + '{"position", "lookAt"}, "to": {"position", "lookAt"}, "seconds"}. '
      + `Metres, z up. Shot: ${a.action}. Camera: ${a.camera}. It must `
      + `show: ${a.clip}.` });
  const got = await renderBlocking({ kit, move: partsSaid(r.text), dir: a.dir,
    name: `${a.id}-block-${a.shot}.mp4` });
  return { file: got.file };
}

const inShape = ({ aspect, width, height }) => ({ ratio: aspect,
  model: pictureModel('cast', { width, height }) });

/** Every door files its calls under the order's job and jobs root, as
 * the film's other doors do: the usage record is where they are counted. */
export function inOrderJob(o, ports) {
  const at = { job: o.job, root: o.jobsRoot, step: 'social-film-parts',
    role: 'generation-specialist', service: 'social-content' };
  return Object.fromEntries(Object.entries(ports).map(([name, door]) =>
    [name, typeof door === 'function'
      ? (a) => withUsage(at, () => door(a)) : door]));
}

/** The `parts` port of one order's film. `o`:
 * { job, jobsRoot, dir, ask?, doors? }: `doors` stand in for the network. */
export function partsPorts(o, judges = filmJudges(o)) {
  const own = { job: o.job, dir: o.dir, d: { ask: o.ask, ...o.doors },
    ...inShape(REEL) };
  const seat = seatOf(o.job, own.d);
  return inOrderJob(o, {
    price: PRICE.picture,
    talk: peopleTalks({ job: o.job, dir: o.dir, ask: o.ask }),
    async write(task) {
      const block = forCall({ declared: ['film-prepare'] }).block;
      const r = await seat({ work: 'production-plan',
        step: 'film-prepare', model: (await models())
        .draft, files: [], task: `${block}\n\nYou are the film producer. `
        + task });
      return r.text;
    },
    async picture({ kind, prompt, refs = [], shape = REEL,
      same = refs.length > 0, files, lines,
      piece, work }) {
      const got = await takeOf({ ...own, ...inShape(shape), piece, work }, {
        task: prompt, people: kind === 'cast', files, lines,
        role: same ? 'The reference picture shows the same person or room. '
          : '',
        uploads: refs.map((bytes, i) => ({ label: `reference-${i + 1}`,
          bytes })) });
      return { bytes: got.bytes, costUsd: got.costUsd, prompt: got.prompt,
        stored: got.stored };
    },
    async judge({ kind, bytes, name }) {
      return judgeOf(own, bytes, { question: `${kind === 'cast'
        ? SHEET_QUESTION : ''}${NONE}${QUESTION} ${CLASS}`, item: name });
    },
    async choose({ entry, look, pictures }) {
      const r = await seat({ work: 'production-plan',
        step: 'judge', model: (await models()).review,
        task: `Pick the sheet that best serves the part "${entry.role}" and `
          + `this look: ${JSON.stringify(look)}. Answer {"pick": n} only, n `
          + 'from 0 in the order of the pictures.',
        files: pictures.map((bytes, i) => ({ name: `sheet-${i}.png`,
          bytes })) });
      return partsSaid(r.text).pick;
    },
    async verdict({ takes, refs, shot }) {
      const seen = [];
      for (const t of takes) seen.push({ model: t.model,
        seen: await judges.watch(t.file) });
      const names = JSON.stringify(takes.map((t) => t.model));
      const r = await judges.ask({ channel: 'people-judge', step: 'judge',
        task: `${forCall({ declared: ['film-prepare'] }).block}\n\nJudge the `
          + 'test take against the cast sheet and place in the pictures: '
          + 'face, light and acting. A viewer wrote what each model\'s take '
          + `shows: ${JSON.stringify(seen)}. The shot: ${JSON.stringify(shot)}.`
          + ' Answer {"pass": true|false, "judged": why, "moreReal": one of '
          + `${names}} only.`,
        files: refs.map((bytes, i) => ({ name: `ref-${i}.png`, bytes })) });
      return partsSaid(r.text);
    },
    scene: (a) => scene(seat, a),
  });
}
