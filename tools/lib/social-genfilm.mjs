// The generated film of a reel or a story, made (LEDGER 4vy, soc-film):
// the order's step for `film`. In order: an animatic of the shots (free,
// before any film is paid for), the speaker's reference picture, the
// speaker's voice made once and fitted to its shot, each shot made (a
// silent shot starts from the last frame of the one before), the
// spoken shot dubbed and its mouth re-timed when `dub` is asked, the
// shots joined, and the film's mouth and face measured. A measure that
// fails is recorded, never hidden; a measure that cannot run says so.
// Every call is a port of `d` (tests replace them; ./social-genfilm-
// ports.mjs holds the real ones). Nothing here judges how a film looks.
import fs from 'node:fs';
import path from 'node:path';
import { DUB_MIN, fitSeconds, LIMITS, planShots, shotPrompt }
  from './social-genfilm-plan.mjs';
import { expandFilm, longRecord, spendRefusal }
  from './social-genfilm-long.mjs';
import { retake } from './social-genfilm-takes.mjs';
import { isRestyle, restyleFilm } from './social-genfilm-restyle.mjs';
import { laidScore, loudened, matchLook } from './social-genfilm-finish.mjs';
import { bedOf, beatCut, beatRecord, captioned }
  from './social-genfilm-assemble.mjs';
import { bannedOf, filmRecords } from './social-genfilm-record.mjs';
import { paidOnce } from './social-genfilm-paid.mjs';
import { madeFile, preparedGate, readMade }
  from './social-genfilm-prepared.mjs';
import { makeParts } from './social-genfilm-parts.mjs';
import { judgeTake, makeTestTake } from './social-genfilm-testtake.mjs';
import { looksOf } from './social-genfilm-look.mjs';
import { soundPlan } from './social-genfilm-sound.mjs';
import { callOf, guestOf, personText }
  from './social-genfilm-refs.mjs';
import { shotsLookMade } from './social-genfilm-people.mjs';
import { anchorsOf, extendCall, extensionRecord, settle }
  from './social-genfilm-extend.mjs';
import { promptTrace } from './plan-prompt.mjs';

/** The last test take's verdict filed, or the refusal that says why. */
async function judged({ id, dir, d }) {
  try { await judgeTake({ id, dir, d }); return undefined; } catch (e) {
    return { refused: { unprepared: true, error: 'the test take was not '
      + `judged: ${e.message}` } };
  }
}

/** What the film still lacks is made, then the gate: a test take that
 * was judged opens the gate again; an unjudged one waits. */
async function readied({ film: asked, id, dir, d, files, approved }) {
  // where the flow makes the parts, a list the writer sends is not one:
  // its pictures were never judged
  const film = d.parts ? { ...asked, prepared: undefined } : asked;
  const plan = planShots(film).shots;
  if (d.parts && approved) {
    const parts = await makeParts({ film, plan, id, dir, d, files });
    if (parts.held) return { refused: { unprepared: true, error:
      `the film is not prepared: ${parts.held}` } };
    // a take that was paid for and not yet judged is judged now
    const last = readMade(madeFile(dir, id)).testTake?.at(-1);
    if (last && last.pass === undefined) {
      const failed = await judged({ id, dir, d });
      if (failed) return failed;
    }
  }
  for (;;) {
    const gate = preparedGate({ film, id, dir, check: d.prepared, plan,
      approved, record: d.modelRecord });
    if (!gate.test) return gate;
    const taken = await makeTestTake({ film, id, dir, d, ...gate.test });
    if (!taken.testTake || !d.parts) return { ...gate, taken };
    const failed = await judged({ id, dir, d });
    if (failed) return failed;
  }
}

/** `{ error }` when the order cannot be made; the film record else. */
export async function makeGenFilm({ w, plate, id, dir, d: doors, files,
  approved }) {
  // what was paid for is taken up again, never bought twice
  const d = paidOnce(doors, dir, id);
  if (isRestyle(w.film)) {
    const r = await restyleFilm({ film: w.film, files, plate, id, dir, d });
    return r.error ? r : { ...r, prepared: 'not asked: a restyle of the '
      + 'client\'s own clip' };
  }
  const ex = await expandFilm(w.film);
  if (ex.faults.length) return { error: ex.faults.join('; ') };
  try {
    const gate = await readied({ film: ex.film, id, dir, d, files,
      approved });
    if (gate.refused) return gate.refused;
    if (gate.test) return gate.taken;
    return await run({ film: ex.film, cut: ex.cut, plate, id, dir, d,
      models: gate.models });
  } catch (e) {
    return { error: String(e?.message ?? e) };
  }
}

const at = (dir, name) => path.join(dir, name);
const tried = async (fn) => {
  try { return await fn(); } catch (e) {
    return { verdict: 'not run', reason: String(e?.message ?? e) };
  }
};
const usd = (...xs) => Math.round(xs.reduce((a, x) => a + (x ?? 0), 0)
  * 1e6) / 1e6;

async function previs({ plan, plate, id, dir, d }) {
  const still = at(dir, `${id}-plate.png`);
  fs.writeFileSync(still, plate);
  const out = at(dir, `${id}-animatic.mp4`);
  const r = await d.animatic(plan.shots.map((s) => ({ id: s.id,
    seconds: s.seconds, frame: still })), out);
  return { file: path.basename(out), seconds: r.seconds };
}

async function speakerOf({ film, id, dir, d }) {
  if (!film.speaker) return undefined;
  const p = await d.portrait({ look: film.speaker.look });
  const file = at(dir, `${id}-speaker.png`);
  fs.writeFileSync(file, p.bytes);
  // before the voice is made or bound: a picture that is not one face
  // cannot hold a face from shot to shot (the face measure refuses it)
  const faces = await d.faces(file);
  if (faces !== 1) throw new Error(`the speaker picture shows ${faces} `
    + `face${faces === 1 ? '' : 's'}; exactly one is needed, so no voice `
    + 'was made and no shot was paid for');
  return { bytes: p.bytes, costUsd: p.costUsd ?? 0 };
}

async function voiceOf({ film, id, dir, d }) {
  const lines = film.shots.filter((s) => s.line !== undefined);
  if (!lines.length) return undefined;
  const text = lines.map((s) => s.line).join(' ');
  const { id: voice, language } = film.speaker.voice;
  const v = await d.speech({ text, voice, language });
  fs.writeFileSync(at(dir, `${id}-voice.mp3`), v.bytes);
  const seconds = await d.seconds(at(dir, `${id}-voice.mp3`));
  const check = d.voiceCheck ? await tried(() => d.voiceCheck({
    bytes: v.bytes, text, language, seconds })) : undefined;
  return { bytes: v.bytes, seconds, voice, language, text, check,
    costUsd: v.costUsd ?? 0 };
}

/** One shot's call: the spoken shot from the speaker and the voice, a
 * silent one from its start frame. The prompt keeps the shot's id and is
 * checked against the writer's plan before the call is paid for. */
async function makeShot({ s, film, start, speaker, voice, guest, plate,
  prev, d }) {
  const prompt = shotPrompt(s, personText(film.speaker));
  const call = s.extends ? { prompt, ...await extendCall({ prev, d }) }
    : callOf({ s, film, start, speaker, guest, plate, prompt });
  const t = promptTrace({ s, film, call, voiceText: voice?.text,
    planned: film.shots[Number(s.id.slice(1)) - 1] });
  if (t.faults.length) throw new Error(t.faults.join('; '));
  const got = await d.shot({ fn: s.fn, seconds: s.seconds, shot: s.id,
    ...(s.model ? { model: s.model } : {}), size: film.size, ...call,
    ...(s.spoken ? { audio: voice.bytes } : {}) });
  return { ...got, trace: { shot: t.shot, prompt: t.prompt } };
}

async function shots({ plan, film, plate, speaker, voice, guest, id, dir,
  d }) {
  const made = [];
  let start = plate;
  let prev;
  for (const s of plan.shots) {
    const secs = s.spoken ? fitSeconds(voice.seconds, film.dub
      ? Math.max(s.seconds, DUB_MIN) : s.seconds) : s.seconds;
    // the judge's reason goes with the next ask for a refused shot
    const one = { ...s, seconds: secs,
      scene: `${s.scene}${d.refusals.note(s.id, s.scene)}` };
    let got = await makeShot({ s: one, film, start, speaker, voice,
      guest, plate, prev, d });
    const file = at(dir, `${id}-${s.id}.mp4`);
    fs.writeFileSync(file, got.bytes);
    const took = film.retry ? await retake({ s: one, got, file, id,
      speaker, d, make: (extra) => makeShot({ s: { ...one, scene:
        `${one.scene} ${extra}` }, film, start, speaker, voice, guest,
      plate, prev, d }) }) : undefined;
    if (took) got = took.got;
    const ext = s.extends ? await settle({ prev, file, seconds: secs, d })
      : undefined;
    if (ext?.holdsSource) made.at(-1).absorbed = true;
    prev = file;
    const last = at(dir, `${id}-${s.id}-last.png`);
    await d.lastFrame(file, last);
    start = fs.readFileSync(last);
    made.push({ id: s.id, model: s.model, modelReason: s.modelReason,
      said: s.said,
      spoken: s.spoken, start: s.start, fn: s.fn,
      look: s.look, with: s.with, end: s.end, extends: s.extends,
      scene: s.scene,
      ...(ext ? { holdsSource: ext.holdsSource } : {}), seconds: secs,
      file, costUsd: got.costUsd ?? 0, prompt: got.trace?.prompt,
      ...(took ? { takes: took.takes, takeFiles: took.files } : {}) });
  }
  return made;
}

/** The spoken shot dubbed and its mouth re-timed, in place. */
async function dubbed({ made, film, id, dir, d }) {
  if (!film.dub) return undefined;
  const s = made.find((m) => m.spoken);
  const r = await d.dubRelip({ film: fs.readFileSync(s.file),
    seconds: s.seconds, language: film.dub,
    sourceLanguage: film.speaker.voice.language });
  const file = at(dir, `${id}-${s.id}-${film.dub}.mp4`);
  fs.writeFileSync(file, r.bytes);
  s.original = s.file;
  s.file = file;
  s.costUsd = usd(s.costUsd, r.costUsd);
  s.retimed = r.retimed !== false;
  // `retimed: false`: the paid dub was kept and laid under the shot,
  // but the mouth was not re-timed to it (the re-timing call failed);
  // nothing here says the mouth follows the new sound
  return { language: film.dub, shot: s.id, costUsd: r.costUsd ?? 0,
    retimed: r.retimed !== false,
    ...(r.reason ? { reason: r.reason } : {}),
    file: path.basename(file) };
}

async function measures({ made, speaker, d }) {
  const spoken = made.find((m) => m.spoken);
  if (!spoken) return {};
  const sync = await tried(() => d.sync(spoken.file));
  const face = await tried(() => d.face(speaker.bytes,
    made.filter((m) => m.spoken).map((m) => m.file)));
  return { sync, face };
}

/** The film's score laid and its loudness set (social-genfilm-finish):
 * what each step did, or nothing when no step has a door. */
async function finishOf({ film, out, made, grade, bed, beat, cut, dir,
  id, d }) {
  const secs = made.reduce((a, m) => a + m.seconds, 0);
  const score = await laidScore({ film, out, seconds: secs, d,
    bed: bed?.file ? bed : undefined });
  const loudness = await loudened({ out, d });
  // the captions are burned last: the film's own sound is copied
  const captions = await captioned({ film, made, cut, out, id, dir, d });
  const fin = { ...(grade.length ? { grade } : {}),
    ...(score ? { score } : {}), ...(beat ? { beat } : {}),
    ...(loudness ? { loudness } : {}), ...(captions ? { captions } : {}) };
  return Object.keys(fin).length ? fin : undefined;
}

/** The music bed made before the join when the cuts are fitted to its
 * beat (`film.beat`), and the shots fitted: files to join and record. */
async function assembled({ film, made, id, dir, d }) {
  const secs = made.reduce((a, m) => a + m.seconds, 0);
  const bed = await bedOf({ film, seconds: Math.ceil(secs) + 1, id, dir,
    d });
  const cut = await beatCut({ made, bed, id, dir, d });
  return { bed, cut };
}

/** The film record: what was made, its files, its records and spend. */
async function recordOf({ r, film, cut, budget, id, dir, out, d }) {
  const { made, speaker, guest, voice, dub, fin, probe } = r;
  const spend = usd(speaker?.costUsd, guest?.costUsd, voice?.costUsd,
    fin?.score?.costUsd, ...made.map((m) => m.costUsd));
  const recs = filmRecords({ made, film, id, dir, out, fin, d, spend,
    at: (d.now?.() ?? new Date()).toISOString(),
    banned: bannedOf(film, d.secrets?.()) });
  const more = [...made.flatMap((m) => m.takeFiles ?? []), ...recs.files];
  const extension = extensionRecord({ made, lengthMs: probe.lengthMs,
    capSeconds: LIMITS.totalSeconds });
  return { file: path.basename(out), route: 'generated',
    lengthMs: probe.lengthMs, frames: probe.frames, width: probe.width,
    height: probe.height, animatic: r.animatic.file,
    soundPlan: r.sound,
    shots: made.map((m) => ({ id: m.id, spoken: m.spoken,
      ...(m.spoken && voice ? { voice: voice.voice } : {}),
      start: m.start, fn: m.fn, ...(m.model ? { model: m.model,
        modelReason: m.modelReason } : {}), look: m.look, with: m.with,
      end: m.end,
      extends: m.extends, holdsSource: m.holdsSource, seconds: m.seconds,
      file: path.basename(m.file), costUsd: m.costUsd,
      ...(m.prompt ? { prompt: m.prompt } : {}),
      ...(m.takes ? { takes: m.takes } : {}) })),
    ...(more.length ? { more } : {}),
    ...(recs.files.length || recs.error ? { records: { count:
      recs.files.length, ...(recs.error ? { error: recs.error } : {}) } }
      : {}),
    ...(voice ? { voice: { id: voice.voice, language: voice.language,
      seconds: voice.seconds, file: `${id}-voice.mp3`,
      ...(voice.check ? { check: voice.check } : {}) } } : {}),
    ...(guest ? { guest: { file: `${id}-guest.png` } } : {}),
    ...(extension ? { extension } : {}),
    ...(dub ? { dub } : {}), ...await longRecord(film, cut, budget),
    checks: r.checks, ...(fin ? { finish: fin } : {}), spendUsd: spend };
}

async function run({ film, cut, plate, id, dir, d, models = {} }) {
  // the film's length is checked before anything is made (4wi); its
  // price is recorded on the piece, never a stop (4ys)
  const budget = await d.budget?.();
  const over = spendRefusal(film, budget);
  if (over.length) throw new Error(over.join('; '));
  const looked = anchorsOf(await looksOf({ plan: planShots(film), d }));
  const plan = { ...looked, shots: looked.shots.map((s) => ({ ...s,
    ...models[s.id] })) };
  const sound = soundPlan(film, planShots(film),
    { sector: film.sector });
  const animatic = await previs({ plan, plate, id, dir, d });
  const speaker = await speakerOf({ film, id, dir, d });
  const guest = await guestOf({ film, id, dir, d });
  const voice = await voiceOf({ film, id, dir, d });
  // the voice as made may run longer than the words promised: check the
  // length again before any shot is paid for (4wi)
  const again = voice ? spendRefusal(film, budget, voice.seconds) : [];
  if (again.length) throw new Error(again.join('; '));
  const made = await shots({ plan, film, plate, speaker, voice, guest, id,
    dir, d });
  const dub = await dubbed({ made, film, id, dir, d });
  const unreal = await shotsLookMade(made, d);
  if (unreal) throw new Error(unreal);
  const grade = await matchLook({ made, id, dir, d });
  const out = at(dir, `${id}.mp4`);
  const { bed, cut: fit } = await assembled({ film, made, id, dir, d });
  await d.join(fit?.files ?? made.filter((m) => !m.absorbed)
    .map((m) => m.file), out);
  const beat = fit ? await beatRecord({ cut: fit, bed, out, d })
    : bed ? { verdict: 'not run', reason: bed.reason ?? bed.note } : undefined;
  const fin = await finishOf({ film, out, made, grade, bed, beat, cut: fit,
    dir, id, d });
  const probe = await d.probe(out);
  const checks = await measures({ made, speaker, d });
  return recordOf({ r: { made, speaker, guest, voice, dub, fin, probe,
    animatic, checks, sound }, film, cut, budget, id, dir, out, d });
}
