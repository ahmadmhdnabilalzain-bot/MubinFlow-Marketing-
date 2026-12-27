// The one short test take (LEDGER 5at): cast and place together, before
// the whole film, asked only when every other part is on file and the
// script approved. Where no kept result backs a shot's model, the same
// request goes to both models: the pair is the one test. The take waits
// for a verdict; nothing else is paid for until it is on file.
import { writeAtomic } from './atomic-write.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { DEFAULT_MODEL, MODELS, oneModel }
  from './social-genfilm-models.mjs';
import { madeFile, readMade } from './social-genfilm-prepared.mjs';
import { planShots } from './social-genfilm-plan.mjs';
import { bindShot } from './social-genfilm-shotrefs.mjs';
import { shapeOfFilm, wordOf } from './social-genfilm-shape.mjs';

/** At most 5 s; Muse makes 4 s at least. */
export const TEST_SECONDS = 4;
export async function makeTestTake({ film, id, dir, d, list, takes, tie, shot,
  pair, name, count }) {
  const plan = planShots(film).shots;
  const s = plan.find((p) => p.id === shot.shot);
  const models = pair ? MODELS : [shot.model ?? DEFAULT_MODEL];
  const n = (readMade(madeFile(dir, id)).testTake?.length ?? 0) + 1;
  // only this framing's own refusal goes back with the request
  const last = takes.filter((t) => t.shot?.framing === shot.framing).at(-1);
  const files = [];
  let costUsd = 0;
  for (const model of models) {
    // the same files as the real shot, so what is judged is what is made
    const b = bindShot({ list, entry: shot, dir, s: { ...s, extends: false },
      model });
    const prompt = `${b.words} ${s.scene} No music. ${wordOf(film.shape)} `
      + 'film, no text on screen.'
      + `${last?.pass === false ? ` The last take was refused: ${
        last.judged}. Mend that.` : ''}`;
    const got = await d.shot({ fn: b.fn, shot: `test${n}`,
      seconds: TEST_SECONDS, model, prompt, refs: b.refs, names: b.names,
      ratio: shapeOfFilm(film).made,
      ...(b.video ? { video: b.video } : {}) });
    const file = `${id}-test${n}-${model}.mp4`;
    writeAtomic(path.join(dir, file), got.bytes);
    files.push({ model, file });
    costUsd += got.costUsd ?? 0;
  }
  const made = readMade(madeFile(dir, id));
  made.testTake = [...(made.testTake ?? []), { files, tied: tie,
    seconds: TEST_SECONDS, shot: {
    framing: shot.framing, light: list.look.light, motion: shot.camera,
    person: shot.person ? list.cast[0]?.role ?? 'a person' : null,
    place: list.places[0].name } }];
  fs.writeFileSync(madeFile(dir, id), `${JSON.stringify(made, null, 1)}\n`);
  const framings = new Set(made.testTake.map((t) => t.shot.framing)).size;
  return { unprepared: true, prepared: name, testTake: files, costUsd,
    framings: { tested: framings, most: count.cap },
    error: `test take ${n} is made (`
      + `${files.map((f) => f.file).join(', ')}), `
      + `${framings} of ${count.cap} framings; the rest waits for its `
      + 'verdict (pass, judged, and moreReal for a pair) in the made-parts '
      + 'file' };
}

/** The shots of the judged framing are made with the model the judge
 * found more real: a shot left naming the other could never be backed. */
function follow(made, { shot, moreReal }, plan) {
  const shots = Array.isArray(made.shotList) ? made.shotList : [];
  const fixed = new Set(plan.filter(oneModel).map((p) => p.id));
  for (const e of shots) {
    if (e.framing !== shot.framing || e.model === moreReal) continue;
    if (fixed.has(e.shot)) continue;
    e.model = moreReal;
    e.reason = `the judged test take of this framing found ${moreReal} more `
      + 'real';
  }
}

/** The film judge sees the last take beside the cast sheet and place and
 * its verdict is filed with the take, where the gate reads it. */
export async function judgeTake({ id, dir, d, plan = [] }) {
  const made = readMade(madeFile(dir, id));
  const take = made.testTake.at(-1);
  const read = (f) => fs.readFileSync(path.join(dir, f));
  const v = await d.parts.verdict({
    takes: take.files.map((f) => ({ model: f.model,
      bytes: read(f.file), file: path.join(dir, f.file) })),
    refs: [...(Array.isArray(made.cast) ? made.cast.map((c) => c.sheet)
      : []), made.places?.[0]?.picture,
    ...(Array.isArray(made.props) ? made.props.filter((p) => p.client)
      .map((p) => p.pictures?.[0]) : [])].filter(Boolean).map(read),
    shot: take.shot });
  if (typeof v?.pass !== 'boolean' || !v.judged) throw new Error(
    'the test take\'s verdict says no pass or no reason');
  // a pair's winner is kept in the record: any other word would leave the
  // shot unbacked with no take left to ask
  if (take.files.length > 1 && !take.files.some((f) =>
    f.model === v.moreReal)) throw new Error(
    'the pair\'s verdict names no model of the two');
  Object.assign(take, { pass: v.pass, judged: v.judged,
    ...(take.files.length > 1 ? { moreReal: v.moreReal } : {}) });
  if (v.pass && take.files.length > 1) follow(made, take, plan);
  fs.writeFileSync(madeFile(dir, id), `${JSON.stringify(made, null, 1)}\n`);
}
