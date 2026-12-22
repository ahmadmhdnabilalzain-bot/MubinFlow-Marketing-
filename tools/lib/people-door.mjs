// The real door of a people picture: every take through the five-step
// loop (LEDGER 4ty) with the craft pages of the work, rendered by the
// typed fal path (planned, priced and metered first), judged by crops
// (4zi) and kept with its prompt. Finals are 2K; drafts stay small.
import fs from 'node:fs';
import path from 'node:path';
import { changeTask, FACELESS, momentTask, unbanned, writeTask } from
  './people-brief.mjs';
import { acceptView, bibleOf, bibleText, filePerson, personOnFile,
  requirePerson, ROLES, VIEWS, viewPrompt } from './people-cast.mjs';
import { craftMap } from './craft-handover.mjs';
import { adultsOnly } from './people-age.mjs';
import { judgePeople, QUESTION } from './people-judge.mjs';
import { keepTake, shootJudged } from './people-shoot.mjs';

const here = new URL('../../', import.meta.url);
/** The model for a kind of picture, from the one table (4zm). */
/** `need` is the final's largest use, { width, height } in pixels: a
 * picture is never enlarged to fill it. */
export function pictureModel(kind, need) {
  const row = craftMap().pictureModels[kind];
  const pixels = need ? need.width * need.height : 0;
  if (!row.coversPixels || pixels <= row.coversPixels) return row.model;
  if (pixels > row.largerUpToPixels) throw new Error(
    `no picture model makes ${need.width}x${need.height} without enlarging`);
  return row.larger;
}
export const SIZES = { draft: '1K', final: '2K' };
export const MODELS = {
  nano_banana_3: { make: 'google/nano-banana-3',
    edit: 'google/nano-banana-3/edit',
    body: (size) => ({ resolution: size, num_images: 1 }) },
  flux_3_1: { make: 'blackforestlabs/flux-3.1/text-to-image',
    edit: 'blackforestlabs/flux-3.1/edit-image',
    body: (size) => ({ resolution: size.toLowerCase() }) },
  // one size only, about 2.4 megapixels
  muse_image_2: { make: 'meta/muse-image-2', edit: 'meta/muse-image-2/edit',
    body: () => ({ num_images: 1 }) },
};

/** One render on fal of an endpoint, metered under the job. */
export async function renderPeople({ model, size, prompt, ratio, uploads,
  step, planId, job, d }) {
  const u = await import('./usage.mjs');
  const m = d.media ?? await import(new URL(
    'packages/media-gen/src/index.ts', here).href);
  const check = d.check ?? await (await import(new URL(
    'packages/host-prod/src/note-source.ts', here).href))
    .motionNoteCheck()('agency');
  if (!check) throw new Error('the reference notes are not on disk');
  const ups = uploads.map((r) => m.makeUpload('image_urls', r.label,
    r.bytes));
  const badUp = ups.find((x) => x.ok === false);
  if (badUp) throw new Error(`reference refused: ${badUp.message}`);
  const maker = MODELS[model];
  const op = m.planFalEndpoint(ups.length ? maker.edit : maker.make, {
    prompt, aspect_ratio: ratio, ...maker.body(size),
    output_format: 'png' }, { check, uploads: ups,
    facts: { inputPictures: ups.length } });
  if (op.ok === false) throw new Error(`plan refused: ${op.message}`);
  const files = d.checklist ?? (await import('./plan-guidelines.mjs'))
    .guidelinesOf(d.premake).files;
  const ctx = { client: 'agency', key: 'x', http: d.http ?? u.gatedHttp,
    timeoutMs: 600_000, filmDelivery: 'inline', ceilings: {},
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
    references: [], planId, checklist: files };
  const got = await u.withUsage({ job, step, role: 'media-generation',
    service: 'social-content', planId, checklist: files },
  () => (d.run ?? m.runFalOp)(ctx, op));
  if (got.ok === false) throw new Error(got.message);
  if (!got.files?.[0]) throw new Error('no picture came back');
  return { bytes: Buffer.from(got.files[0]), costUsd: got.cost / 1e6 };
}

/** The seat's call, metered under the job. */
export function seatOf(job, d) {
  if (d.ask) return d.ask;
  return async (c) => {
    const { withUsage } = await import('./usage.mjs');
    const { claudeAsk } = await import('./claude-ask.mjs');
    return withUsage({ job, step: `social-people-${c.step}`,
      role: 'media-generation', service: 'social-content' },
    () => claudeAsk(c));
  };
}

// our own screens are laid on afterwards (4zd)
const BLANK = 'The plain white computer screens are asked for and are no '
  + 'tell: judge everything else.';

/** One take through the loop: draft (small), review, adjust, final. */
async function takeOf(o, { task, uploads, people = true, role = ROLES }) {
  const { generateWith } = await import('./gen-loop-ports.mjs');
  const { job, ratio, d, model } = o;
  let sent;
  const r = await generateWith({ id: `${job}:people`, kind: 'picture',
    service: 'social', madeBy: 'gateway', premakeConfig: d.premake, task,
    people, model, edit: uploads.length > 0, planCheck: d.planCheck },
  seatOf(job, d),
  { config: d.config, render: async ({ plan, stage, planId }) => {
    const words = unbanned(plan);
    // Meta tags references @Image1; the others count them in words
    const tagged = model === 'muse_image_2' && role
      ? role.replace('Image 1', '@Image1').replace('image 2', '@Image2')
      : role;
    const prompt = tagged && uploads.length ? `${tagged}${words}` : words;
    sent = { prompt, size: SIZES[stage], model, planId };
    const got = await renderPeople({ model, size: SIZES[stage], prompt,
      ratio, uploads, step: `social-people-${stage}`,
      planId: planId ?? o.planId, job, d });
    return { content: got.bytes, files: [{ name: 'picture.png',
      bytes: got.bytes }], note: 'the picture', costUsd: got.costUsd,
    model, route: 'fal' };
  } });
  if (r.held) throw new Error('review held (4ts): the frame is a stand-in');
  return { ...sent, bytes: r.content, costUsd: r.costUsd,
    loop: r.record };
}

async function judgeOf(o, bytes, more = {}) {
  if (o.d.judge) return o.d.judge(bytes);
  const { loopConfig, loopModels } = await import('./gen-loop-config.mjs');
  const m = loopModels(o.d.config ?? loopConfig());
  const blank = o.d.blankScreens && !more.question
    ? { question: `${QUESTION} ${BLANK}` } : {};
  return judgePeople({ bytes, ask: seatOf(o.job, o.d),
    models: { find: m.draft, judge: m.review }, ...more, ...blank });
}

/** One believed scene with the accepted person, or an error: never
 * one that looks made, never a person who is not on file. */
export function peopleShot(o, { prompt, uploads = [], character }) {
  adultsOnly(prompt);
  const person = requirePerson(o.dir, character ?? o.character);
  const refs = [...person.refs, ...uploads.filter((u) =>
    u.label !== 'character-sheet')];
  const task = writeTask(`${prompt}\n\nThe main person, unchanged: ${
    bibleText(person.bible)}`, prompt, o.model);
  const take = (more) => takeOf(o, { task, uploads: refs, ...more });
  return shootJudged({
    first: () => take({}),
    change: (t, words) => take({ task: changeTask(task, t.prompt, words) }),
    fresh: (t) => take({ task: momentTask(task, t.prompt) }),
    faceless: () => take({ task: `${task}\n\n${FACELESS}`, uploads: [],
      people: false }),
    judge: (bytes) => judgeOf(o, bytes, { reference: person.refs[0],
      age: person.bible.age, scene: prompt }),
    keep: (t, verdict, turn) => o.dir
      && keepTake(o.dir, t, verdict, turn) });
}

/** One take of a scene with the accepted person, judged and kept: the
 * blind side-by-side of the models uses it. */
export async function oneTake(o, { prompt, character, label = 'one' }) {
  adultsOnly(prompt);
  const person = requirePerson(o.dir, character);
  const task = writeTask(`${prompt}\n\nThe main person, unchanged: ${
    bibleText(person.bible)}`, prompt, o.model);
  const t = await takeOf(o, { task, uploads: person.refs });
  const verdict = await judgeOf(o, t.bytes, { reference: person.refs[0],
    age: person.bible.age, scene: prompt });
  return { ...t, verdict, record: o.dir
    && keepTake(o.dir, t, verdict, label) };
}

/** One plain reference view, taken again in the judge's words until it
 * is accepted (three takes), edited from the views before it. */
async function viewOf(o, bible, view, before, scene) {
  let task = `Write the full prompt of one casting picture. Answer with the `
    + `prompt only.\n\n${viewPrompt(bible, view, scene)}`;
  for (let n = 0; n < 3; n += 1) {
    const t = await takeOf({ ...o, ratio: view.ratio,
      model: pictureModel('cast') }, { task,
      uploads: before, role: 'The same person as image 1, unchanged: ' });
    const verdict = await judgeOf(o, t.bytes, { question: acceptView(bible) });
    if (o.dir) keepTake(o.dir, t, verdict, `cast-${view.id}-${n}`);
    if (verdict.believed) return { ...t, id: view.id, verdict };
    task = changeTask(task, t.prompt, verdict.change);
  }
  throw new Error(`the ${view.id} view of the person was not accepted`);
}

/** Steps 1 to 3: cast, make and accept, keep with the order. A person
 * already on file is reused as they are. */
export async function personOf(o, character, scene = '') {
  adultsOnly(scene);
  const had = personOnFile(o.dir, character.id);
  const bible = bibleOf(character, scene);
  // a person cast at another age than the piece now states is cast again
  const stale = had && character.age !== undefined
    && Math.abs(had.bible.age - character.age) > 5;
  if (had && !stale) return had;
  const views = [];
  for (const view of VIEWS) {
    views.push(await viewOf(o, bible, view, views.slice(0, 1).map((v) => ({
      label: 'person-face', bytes: v.bytes })), scene));
  }
  return filePerson(o.dir, character.id, bible, views);
}

/** `{ make, edit, person }` for `makePeopleSet`. `d` replaces the
 * network (`media`, `run`, `http`), the seat (`ask`) and the judge. */
export function falDoor({ job, dir, planId, need,
  model = pictureModel('people', need), character, ...d }) {
  // the same cast person in every picture of the order
  const o = { job, dir, planId, model, d, character };
  return {
    make: async ({ prompt, ratio }) => peopleShot({ ...o, ratio },
      { prompt }),
    edit: async ({ prompt, ratio, refs }) => peopleShot({ ...o, ratio },
      { prompt, uploads: refs }),
    person: (character, scene) => personOf(o, character, scene),
  };
}
