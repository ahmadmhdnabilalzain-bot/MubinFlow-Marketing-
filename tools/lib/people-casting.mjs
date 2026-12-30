// Steps 1 to 3 of a person in pictures: cast, make and accept, keep with
// the order. Each view is filed as soon as it is taken, and pieces made
// at once for one order share one casting.
import { heldError } from './held-row.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { changeTask, ruledTake } from './people-brief.mjs';
import { acceptView, bibleOf, bibleText, filePerson, personOnFile, VIEWS,
  viewPrompt } from './people-cast.mjs';
import { adultsOnly, AgeRefused } from './people-age.mjs';
import { castFor } from './cast-of.mjs';
import { peopleTalks } from './people-talk.mjs';
import { judgeOf } from './people-verdict.mjs';
import { pictureModel, VIEW_SIZES } from './people-render.mjs';
import { hearOnce, keepTake, takeFiles, turnTake } from
  './people-shoot.mjs';
import { takeOf } from './people-take.mjs';
import { TAKES } from './people-takes.mjs';
import { ORDER_CAST, pictureKey } from './picture-identity.mjs';

/** One plain reference view, taken again in the judge's words until it
 * is accepted (two takes), edited from the views before it. */
async function viewOf(o, { bible, id, view, before, scene }) {
  let task = `Write the full prompt of one casting picture. Answer with the `
    + `prompt only.\n\n${viewPrompt(bible, view, scene)}`;
  const own = { ...o, ratio: view.ratio, model: pictureModel('cast'),
    finalSize: undefined, enlarge: null };
  const talk = peopleTalks({ job: o.job, dir: o.dir, ask: o.d?.ask });
  // the scene only sets the backdrop: a view serves every piece's scene
  const key = pictureKey({ piece: ORDER_CAST, who: `${id} ${view.id}`,
    model: own.model, ratio: own.ratio, words: bibleText(bible),
    uploads: before });
  const files = takeFiles(o.dir, key);
  talk.formerly(key, `view ${id} ${view.id}`);
  // two paid takes a view over all runs; past them a person releases one
  const held = talk.gate(key);
  if (held.order && !held.releases && !files.filed?.(`cast-${view.id}-0`)) {
    throw heldError(talk.told({ key, why: `the ${view.id} view is held under `
      + `a ruling: ${held.order}` }), held.how);
  }
  let last;
  let order = held.order;
  for (let n = 0; n < TAKES + held.releases; n += 1) {
    const turn = `cast-${view.id}-${n}`;
    let work;
    if (n >= TAKES && !files.filed?.(turn)
      && !(work = talk.spend(key, turn))) break;
    order ??= talk.gate(key).order;
    const carried = files.filed?.(turn) ? undefined : order;
    const asked = carried ? ruledTake(task, before, carried,
      talk.gate(key).refused) : { task, uploads: before };
    last = await turnTake({ turn, files, carried,
      failed: (e) => talk.unanswered(key, turn, e),
      make: () => takeOf({ ...own, work, paidPiece: `cast ${id} ${view.id}` },
        { ...asked, sizes: VIEW_SIZES,
        role: before.length ? 'The same person as image 1, unchanged: '
          : '' }),
      judge: (bytes) => judgeOf(o, bytes, { question: acceptView(bible),
        item: `${id}-${view.id}` }),
      keep: o.dir && ((t, v, at) => keepTake(o.dir, t, v, at)) });
    order = await hearOnce(files, turn, last, () => talk.heard({ key,
      verdict: last.verdict, bytes: last.bytes ?? `${n}`,
      carried: last.carried ?? null, prompt: last.prompt }),
    () => talk.gate(key).order);
    if (last.verdict.believed) return { ...last, id: view.id };
    if (!order) task = changeTask(task, last.prompt, last.verdict.change);
  }
  const ruled = await talk.spent({ key });
  if (last.verdict.underage) throw new AgeRefused(
    'the casting may show someone under age');
  const why = `the ${view.id} view of the person was not accepted${
    ruled ? `; the manager ruled: ${ruled}` : ''}`;
  throw heldError(talk.told({ key, why }), held.how);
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

const alive = (pid) => {
  try { return process.kill(pid, 0); } catch { return false; }
};

// a claim with no id in it yet is being written; this old, it never was
const BLANK_MS = 60_000;

/** A claim nobody holds any more. `running` shares one casting inside
 * this process, so our own id on disk is from before a restart. */
function abandoned(file) {
  try {
    const pid = +fs.readFileSync(file, 'utf8');
    if (pid) return pid === process.pid || !alive(pid);
    return Date.now() - fs.statSync(file).mtimeMs > BLANK_MS;
  } catch { return false; }
}

/** The claim's full path: one casting a person, however spelt. */
export const claimKey = (dir, id) =>
  path.resolve(dir, 'cast', `${id}.claim`);

/** Runs `make` while holding the order's claim on this cast id, so two
 * runs never cast the same person side by side. */
export async function claimed(dir, id, make, wait = 2000) {
  const file = claimKey(dir, id);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  for (;;) {
    try {
      fs.writeFileSync(file, String(process.pid), { flag: 'wx' });
      break;
    } catch (e) {
      if (e.code !== 'EEXIST') throw e;
      if (abandoned(file)) fs.rmSync(file, { force: true });
      else await new Promise((r) => setTimeout(r, wait));
    }
  }
  try { return await make(); } finally { fs.rmSync(file, { force: true }); }
}

const running = new Map();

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
  const key = claimKey(o.dir, character.id);
  if (!running.has(key)) {
    running.set(key, claimed(o.dir, character.id,
      () => cast(o, character, scene)).finally(() => running.delete(key)));
  }
  return running.get(key);
}
