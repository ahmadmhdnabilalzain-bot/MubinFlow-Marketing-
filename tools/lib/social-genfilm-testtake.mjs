// The one short test take (LEDGER 5at): cast and place together, before
// the whole film, asked only when every other part is on file and the
// script approved. Where no kept result backs a shot's model, the same
// request goes to both models: the pair is the one test. The take waits
// for a verdict; nothing else is paid for until it is on file.
import fs from 'node:fs';
import path from 'node:path';
import { DEFAULT_MODEL, MODELS } from './social-genfilm-models.mjs';
import { madeFile, readMade } from './social-genfilm-prepared.mjs';

/** At most 5 s; Muse makes 4 s at least. */
export const TEST_SECONDS = 4;
/** USD a second by model at the take's resolution (fal table). */
const RATE = { muse_video_2_0: 0.08, happy_wan: 0.10 };

const tested = (list, plan) => list.shotList.find((e) => e.person)
  ?? list.shotList.find((e) => e.shot === plan[0].id);

export async function makeTestTake({ film, id, dir, d, list, takes, pair,
  name }) {
  const shot = tested(list, film.shots.map((_s, i) => ({ id: `s${i + 1}` })));
  const models = pair ? MODELS : [shot.model ?? DEFAULT_MODEL];
  const budget = await d.budget?.();
  const price = models.reduce((a, m) => a + RATE[m] * TEST_SECONDS, 0);
  if (budget?.capUsd !== undefined
    && (budget.spentUsd ?? 0) + price > budget.capUsd) {
    return { unprepared: true, prepared: name, error: 'the test take would '
      + `pass the order's cap of ${budget.capUsd} USD, so nothing was sent` };
  }
  const refs = [...(Array.isArray(list.cast) ? list.cast.map((c) => c.sheet)
    : []), list.places[0].picture].map((f) => fs.readFileSync(
    path.join(dir, f)));
  const scene = film.shots[Number(shot.shot.slice(1)) - 1].scene;
  const prompt = `${scene} The pictures are the people and the place; keep `
    + 'them exactly. No music. Vertical film, no text on screen.';
  const n = takes.length + 1;
  const files = [];
  let costUsd = 0;
  for (const model of models) {
    const got = await d.shot({ fn: 'reference-to-video', shot: `test${n}`,
      seconds: TEST_SECONDS, model, prompt, refs });
    const file = `${id}-test${n}-${model}.mp4`;
    fs.writeFileSync(path.join(dir, file), got.bytes);
    files.push({ model, file });
    costUsd += got.costUsd ?? 0;
  }
  const made = readMade(madeFile(dir, id));
  made.testTake = [...takes, { files, seconds: TEST_SECONDS, shot: {
    framing: shot.framing, light: list.look.light, motion: shot.camera,
    person: shot.person ? list.cast[0]?.role ?? 'a person' : null,
    place: list.places[0].name } }];
  fs.writeFileSync(madeFile(dir, id), `${JSON.stringify(made, null, 1)}\n`);
  return { unprepared: true, prepared: name, testTake: files, costUsd,
    error: `test take ${n} is made (${files.map((f) => f.file).join(', ')}); `
      + 'the rest waits for its verdict (pass, judged, and moreReal for a '
      + 'pair) in the made-parts file' };
}

/** The film judge sees the last take beside the cast sheet and place and
 * its verdict is filed with the take, where the gate reads it. */
export async function judgeTake({ id, dir, d }) {
  const made = readMade(madeFile(dir, id));
  const take = made.testTake.at(-1);
  const read = (f) => fs.readFileSync(path.join(dir, f));
  const v = await d.parts.verdict({
    takes: take.files.map((f) => ({ model: f.model,
      bytes: read(f.file), file: path.join(dir, f.file) })),
    refs: [...(Array.isArray(made.cast) ? made.cast.map((c) => c.sheet)
      : []), made.places?.[0]?.picture].filter(Boolean).map(read),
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
  fs.writeFileSync(madeFile(dir, id), `${JSON.stringify(made, null, 1)}\n`);
}
