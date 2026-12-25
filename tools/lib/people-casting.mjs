// Steps 1 to 3 of a person in pictures: cast, make and accept, keep with
// the order. Each view is filed as soon as it is taken, and pieces made
// at once for one order share one casting.
import fs from 'node:fs';
import path from 'node:path';
import { changeTask, ruledTask } from './people-brief.mjs';
import { acceptView, bibleOf, bibleText, filePerson, personOnFile, VIEWS,
  viewPrompt } from './people-cast.mjs';
import { adultsOnly, AgeRefused } from './people-age.mjs';
import { castFor } from './cast-of.mjs';
import { peopleTalks } from './people-talk.mjs';
import { judgeOf } from './people-verdict.mjs';
import { pictureModel, VIEW_SIZES } from './people-render.mjs';
import { keepTake, takeFiles, turnTake } from './people-shoot.mjs';
import { takeOf } from './people-take.mjs';
import { once, TAKES } from './people-takes.mjs';

/** One plain reference view, taken again in the judge's words until it
 * is accepted (two takes), edited from the views before it. */
async function viewOf(o, { bible, id, view, before, scene }) {
  let task = `Write the full prompt of one casting picture. Answer with the `
    + `prompt only.\n\n${viewPrompt(bible, view, scene)}`;
  const files = takeFiles(o.dir, `view ${id} ${view.id} ${bibleText(bible)}`);
  const own = { ...o, ratio: view.ratio, model: pictureModel('cast'),
    finalSize: undefined, enlarge: null };
  const talk = peopleTalks({ job: o.job, dir: o.dir, ask: o.d?.ask });
  const key = `view ${id} ${view.id}`;
  // two paid takes a view over all runs; past them a person releases one
  const held = talk.gate(key);
  if (held.order && !held.releases && !files.filed?.(`cast-${view.id}-0`)) {
    throw new Error(`the ${view.id} view is held under a ruling: ${
      held.order}; ${held.how}`);
  }
  let last;
  let order = held.order;
  for (let n = 0; n < TAKES + held.releases; n += 1) {
    const turn = `cast-${view.id}-${n}`;
    order ??= talk.gate(key).order;
    const carried = files.filed?.(turn) ? undefined : order;
    const asked = carried && !last ? ruledTask(task, carried)
      : carried ? changeTask(task, last.prompt, carried) : task;
    last = await turnTake({ turn, files, carried,
      make: () => takeOf(own, { task: asked, uploads: before,
        sizes: VIEW_SIZES,
        role: 'The same person as image 1, unchanged: ' }),
      judge: (bytes) => judgeOf(o, bytes, { question: acceptView(bible) }),
      keep: o.dir && ((t, v, at) => keepTake(o.dir, t, v, at)) });
    // a paid take with no result on file is one of the takes
    if (last.lost) continue;
    order = await talk.heard({ key, verdict: last.verdict,
      bytes: last.bytes ?? `${n}`, carried: last.carried ?? null });
    if (last.verdict.believed) return { ...last, id: view.id };
    if (!order) task = changeTask(task, last.prompt, last.verdict.change);
  }
  const ruled = await talk.spent({ key });
  if (last.verdict.underage) throw new AgeRefused(
    'the casting may show someone under age');
  const why = `the ${view.id} view of the person was not accepted${
    ruled ? `; the manager ruled: ${ruled}` : ''}`;
  talk.told({ key, why });
  throw new Error(`${why}; ${held.how}`);
}

async function cast(o, character, scene) {
  const had = personOnFile(o.dir, character.id);
  const bible = bibleOf(character, scene);
  // a person cast at another age than the piece now states is cast again
  const stale = had && character.age !== undefined
    && Math.abs(had.bible.age - character.age) > 5;
  if (had && !stale) return had;
  const views = [];
  for (const view of VIEWS) {
    views.push(await viewOf(o, { bible, id: character.id, view, scene,
      before: views.slice(0, 1).map((v) => ({ label: 'person-face',
        bytes: v.bytes })) }));
  }
  return filePerson(o.dir, character.id, bible, views);
}

/** A caller that names only a character (a film's speaker) has its
 * missing fields asked of the seat, under its own id. */
async function written(o, character, scene) {
  if (character.sex && character.age !== undefined) return character;
  const full = await castFor({ character, scene, job: o.job, dir: null,
    ask: o.d?.small });
  return { ...full, id: character.id };
}

/** The accepted person for this cast id, made once. A person already on
 * file is reused as they are. */
export async function personOf(o, given, scene = '') {
  adultsOnly(scene);
  if (!given?.id) throw new Error('no cast id was given: name the '
    + 'character to cast');
  const character = await written(o, given, scene);
  return once(o.dir, character.id, () => cast(o, character, scene));
}
