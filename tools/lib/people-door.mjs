// The real door of a people picture: every take through the five-step
// loop (LEDGER 4ty) with the craft pages of the work, rendered by the
// typed fal path, judged by crops (4zi) and kept with its prompt. A
// scene with nobody in it goes the place way. Finals are 2K.
import { heldError } from './held-row.mjs';
import { peopleTalks } from './people-talk.mjs';
import { changeTask, FACELESS, momentTask, ruledTake, writeTask } from
  './people-brief.mjs';
import { bibleText, requirePerson } from './people-cast.mjs';
import { adultsOnly, AgeRefused } from './people-age.mjs';
import { castFor } from './cast-of.mjs';
import { DRESS } from './social-people.mjs';
import { personOf } from './people-casting.mjs';
import { QUESTION } from './people-judge.mjs';
import { ageOf, judgeOf } from './people-verdict.mjs';
import { needOf } from './people-render.mjs';
import { pictureFor } from './people-size.mjs';
import { makeReader, makeRewriter } from './people-read.mjs';
import { hearOnce, keepTake, shootJudged, takeFiles, turnTake } from
  './people-shoot.mjs';
import { pictureKey, print } from './picture-identity.mjs';
import { takeOf } from './people-take.mjs';

export { MODELS, pictureModel, renderPeople, SIZES, VIEW_SIZES, needOf }
  from './people-render.mjs';
export { seatOf } from './people-take.mjs';
export { personOf } from './people-casting.mjs';

const mainTask = (prompt, scene, model, bible) => writeTask(`${prompt}\n\n`
  + `The main person, unchanged: ${bibleText(bible)} Anyone else is a `
  + 'different person, as the picture describes them, never with the main '
  + 'person\'s face.', scene, model);

const FACELESS_QUESTION = 'No face was to be shown. Answer no when any face '
  + 'can be seen, when the place or the trade is not the one asked for, when '
  + 'the dress on any arm, hand or back is not as asked, or when any hand or '
  + 'body could be a child\'s. ';

/** The words of the picture left without faces: no sheet, no bible. */
export function facelessTask(prompt, person, model) {
  const wears = DRESS[person.bible.dress];
  const place = prompt
    .replace(/The main person is one adult [^.]*?wearing [^.]*\./, '')
    .replace(/Keep the same person[^:]*: /, '').trim();
  return `${writeTask(place, place, model)}\n\n${FACELESS}${wears
    ? ` Any hands, sleeves or back are an adult's, dressed in ${wears}.`
    : ' Any hands, sleeves or back are an adult\'s, modestly dressed.'}`;
}

/** One believed scene with the accepted person, or an error: never
 * one that looks made, never a person who is not on file. */
export function peopleShot(o, { prompt, uploads = [], character, scene,
  piece }) {
  adultsOnly(prompt);
  const person = requirePerson(o.dir, character ?? o.character);
  const refs = [...person.refs, ...uploads.filter((u) =>
    u.label !== 'character-sheet')];
  const task = mainTask(prompt, prompt, o.model, person.bible);
  // the release a released take runs on
  let work;
  const take = (more) => takeOf({ ...o, piece, work }, { task, uploads: refs,
    ...more });
  const talk = peopleTalks({ job: o.job, dir: o.dir, ask: o.d?.ask });
  const what = pictureKey({ piece, who: person.id, model: o.model,
    ratio: o.ratio, words: task, uploads: refs });
  const key = `shot ${what}`;
  talk.formerly(key, `shot ${o.model} ${o.ratio} ${person.id} ${task} ${
    refs.map((u) => u.bytes?.length).join()}`);
  const ruledOne = (words) => take(ruledTake(task, refs, words,
    talk.gate(key).refused));
  return shootJudged({
    heard: (read) => talk.heard({ key, ...read }),
    gate: () => talk.gate(key),
    spend: (turn) => Boolean(work = talk.spend(key, turn)),
    unanswered: (turn, e) => talk.unanswered(key, turn, e),
    spent: () => talk.spent({ key }),
    held: (why) => talk.told({ key, why }),
    first: (words) => (words ? ruledOne(words) : take()),
    change: (t, words) => (words === talk.gate(key).order ? ruledOne(words)
      : take({ task: changeTask(task, t.prompt, words) })),
    fresh: (t) => take({ task: momentTask(task, t.prompt) }),
    faceless: () => take({ task: facelessTask(prompt, person, o.model),
      uploads: [], people: false }),
    judge: (bytes) => judgeOf(o, bytes, { reference: person.refs[0],
      age: person.bible.age, scene: scene ?? prompt }),
    judgeFaceless: (bytes) => judgeOf(o, bytes, { scene: scene ?? prompt,
      question: `${FACELESS_QUESTION}${QUESTION}` }),
    files: takeFiles(o.dir, what),
    keep: (t, verdict, turn) => o.dir
      && keepTake(o.dir, t, verdict, turn) });
}

const EMPTY_WORDS = ' No person and no part of a person is in the picture.';

/** A scene with nobody: the place or product way, looked at for age. */
export async function placeShot(o, { prompt, uploads = [], piece }) {
  adultsOnly(prompt);
  const at = pictureFor('place', o.need);
  const own = { ...o, piece, model: at.model, finalSize: at.size,
    enlarge: at.enlarge };
  const task = 'Write the full prompt of one picture for this art '
    + `direction. Answer with the prompt only.\n\n${prompt}`;
  const what = pictureKey({ piece, model: own.model, ratio: own.ratio,
    words: task, uploads });
  const files = takeFiles(o.dir, what);
  const talk = peopleTalks({ job: o.job, dir: o.dir, ask: o.d?.ask });
  const key = `place ${what}`;
  talk.formerly(key, `place ${task}`);
  let cost = 0;
  let t;
  const takes = [];
  const held = talk.gate(key);
  // one wording of one hold, on the run that made it and on every rerun
  const unmet = (words) => `the judge did not confirm the scene; ruled: ${
    words}`;
  if (held.order && !held.releases && !files.filed?.('place')) {
    const words = talk.ruledOn(key)?.words;
    // no release since: the standing hold is repeated, not reworded
    throw heldError(talk.standing(key) ?? talk.told({ key, why: words
      ? unmet(words) : `the scene is held: ${held.order}` }), held.how);
  }
  const turns = [['place', ''], ['place-again', EMPTY_WORDS],
    ...Array.from({ length: held.releases }, (_, n) =>
      [`released-${n + 1}`, EMPTY_WORDS])];
  for (const [turn, more] of turns) {
    let work;
    if (turn.startsWith('released') && !files.filed?.(turn)
      && !(work = talk.spend(key, turn))) break;
    const carried = files.filed?.(turn) ? undefined : talk.gate(key).order;
    const asked = `${task}${more}`;
    t = await turnTake({ turn, files, carried,
      failed: (e) => talk.unanswered(key, turn, e), judge: async (bytes) => {
      const seen = await ageOf(o, bytes);
      const passed = seen.ok && seen.youngest === 'nobody';
      // only a take that code passes is the judge's to read
      const look = passed ? await talk.looks(bytes) : { believed: false };
      return { underage: !seen.ok, ...seen, passed, ...look };
    }, make: () => takeOf({ ...own, work }, { people: false, role: '',
      ...(carried
        ? ruledTake(asked, uploads, carried, talk.gate(key).refused)
        : { task: asked, uploads }) }) });
    cost += t.paid;
    takes.push(t);
    if (t.verdict.passed) {
      await hearOnce(files, turn, t, () => talk.heard({ key,
        verdict: t.verdict, bytes: t.bytes, carried: t.carried ?? null,
        prompt: t.prompt }));
    }
    if (t.verdict.believed) break;
  }
  let ruled;
  if (!t.verdict.believed) {
    await talk.spent({ key });
    ruled = talk.ruledOn(key)?.words;
    // one named take, by the print of its bytes; code's own no is not it
    const took = talk.lifted(key);
    const stood = took && takes.findLast((x) => x.verdict.passed
      && print(x.bytes) === took.print);
    if (stood) return { ...stood, costUsd: cost };
  }
  // a person where none may be is a hard refusal: the take is out, and
  // the two takes stay on file so that no run buys them again
  if (t.verdict.underage) {
    throw new AgeRefused('the picture may show someone under age');
  }
  // people in it were judged for age only, never for looking made
  if (!t.verdict.believed) {
    const why = ruled ? unmet(ruled)
      : 'the scene asked with nobody in it still shows people';
    throw heldError(talk.told({ key, why }), held.how);
  }
  return { ...t, costUsd: cost };
}

/** One take of a scene with the accepted person, judged and kept: the
 * blind side-by-side of the models uses it. */
export async function oneTake(o, { prompt, character, label = 'one' }) {
  adultsOnly(prompt);
  const person = requirePerson(o.dir, character);
  const t = await takeOf(o, { task: mainTask(prompt, prompt, o.model,
    person.bible), uploads: person.refs });
  t.stored();
  const verdict = await judgeOf(o, t.bytes, { reference: person.refs[0],
    age: person.bible.age, scene: prompt });
  return { ...t, verdict, record: o.dir
    && keepTake(o.dir, t, verdict, label) };
}

/** The scene's own person, cast when not on file, or the door's id. */
async function idFor(o, cast, { character, scene, prompt }) {
  if (!character || typeof character === 'string') {
    return character ?? o.character;
  }
  const words = scene ?? prompt;
  return (await personOf(o, await cast(character, { scene: words }), words))
    .id;
}

/** `{ make, edit, person, cast, read, rewrite }`. Every `make` and
 * `edit` names its `piece`: the post, film or page, and the place. `d`
 * replaces the network (`media`, `run`, `http`), the seats (`ask`,
 * `small` for the age, cast and rewrite seat) and the judge. */
export function falDoor({ job, dir, planId, need = needOf('4:5'), model,
  character, ...d }) {
  const read = d.read ?? makeReader({ job, dir, ask: d.small });
  const p = pictureFor('people', need);
  const o = { job, dir, planId, character, need, model: model ?? p.model,
    finalSize: p.size, enlarge: p.enlarge, d: { ...d, read } };
  const cast = (who, more) => castFor({ character: who, job, dir,
    ask: d.small, ...more });
  const shot = async (a) => {
    // asked before anything is bought, the casting included
    if (!a.piece) throw new Error('a picture\'s key names its piece');
    const own = { ...o, ratio: a.ratio };
    const uploads = a.refs ?? [];
    if (a.people === false) return placeShot(own, { ...a, uploads });
    return peopleShot(own, { prompt: a.prompt, scene: a.scene, uploads,
      piece: a.piece,
      character: await idFor(own, cast, a) });
  };
  return { make: shot, edit: shot, cast, read,
    person: async (who, scene = '', fields) => personOf(o,
      await cast(who, { scene, fields }), scene),
    rewrite: d.rewrite ?? makeRewriter({ job, ask: d.small }) };
}
