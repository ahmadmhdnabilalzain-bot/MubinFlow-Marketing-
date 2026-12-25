// The generated film of a reel or a story, made (LEDGER 4vy, soc-film):
// the order's step for `film`. In order: an animatic of the shots (free,
// before any film is paid for), the speaker's reference picture, the
// speaker's voice made once and fitted to its shot, each shot made (a
// silent shot starts from the last frame of the one before), the
// shots joined, its mouth and face measured, or it says it could not.
// Every call is a port of `d` (the real ones: ./social-genfilm-ports).
import { comparedWithBar } from './film-bar.mjs';
import { rated } from './film-cut-rate.mjs'; // nothing here judges a look
import fs from 'node:fs';
import path from 'node:path';
import { DUB_REFUSED, fitSeconds, handleOf, LIMITS, planShots, shotPrompt }
  from './social-genfilm-plan.mjs';
import { expandFilm, longRecord, shotsApproved, spendRefusal }
  from './social-genfilm-long.mjs';
import { shapeOf, shapeOfFilm } from './social-genfilm-shape.mjs';
import { laidTitle, readyTitle } from './social-genfilm-title.mjs';
import { faceGate, faceRef } from './social-genfilm-face.mjs';
import { retake } from './social-genfilm-takes.mjs';
import { isRestyle, restyleFilm } from './social-genfilm-restyle.mjs';
import { finishOf, matchLook } from './social-genfilm-finish.mjs';
import { bedOf, beatCut, beatRecord, trimmed }
  from './social-genfilm-assemble.mjs';
import { libraryBed } from './social-genfilm-bed.mjs';
import { handed } from './social-genfilm-deliver.mjs';
import { bannedOf, filmRecords } from './social-genfilm-record.mjs';
import { emiratiFault } from './national-dress.mjs';
import { paidOnce } from './social-genfilm-paid.mjs';
import { bindShots, castPicture, readied, speakerOf }
  from './social-genfilm-ready.mjs';
import { boundCall } from './social-genfilm-shotrefs.mjs';
import { paidCalls } from './social-genfilm-calls.mjs';
import { looksOf } from './social-genfilm-look.mjs';
import { soundPlan } from './social-genfilm-sound.mjs';
import { callOf, guestOf, personText } from './social-genfilm-refs.mjs';
import { lookedShots } from './social-genfilm-mend.mjs';
import { anchorsOf, extendCall, extensionRecord, settle }
  from './social-genfilm-extend.mjs';
import { promptTrace } from './plan-prompt.mjs';

export async function makeGenFilm(a) {
  const r = await genFilm(a), calls = paidCalls(a.dir, a.id);
  return calls.length ? { ...r, paidCalls: calls } : r;
}

async function genFilm({ w, plate, id, dir, d: doors, files,
  approved }) {
  if (w.film?.dub !== undefined) return { error: DUB_REFUSED };
  const d = paidOnce(doors, dir, id);
  if (isRestyle(w.film)) {
    const ruled = emiratiFault(String(w.film.scene ?? ''));
    if (ruled) return { unprepared: true, error: ruled };
    const r = await restyleFilm({ film: w.film, files, plate, id, dir, d,
      shape: shapeOf(w) });
    return r.error ? r : { ...r, prepared: 'not asked: a restyle of the '
      + 'client\'s own clip' };
  }
  const ex = await expandFilm(w.film);
  if (ex.faults.length) return { error: ex.faults.join('; ') };
  try {
    // the platform decides the shape, whatever the writer asked (5ax)
    ex.film = { ...ex.film, shape: shapeOf(w) };
    const gate = await readied({ film: ex.film, id, dir, d, files,
      approved });
    if (gate.refused) return gate.refused;
    if (gate.test) return gate.taken;
    return await run({ film: ex.film, cut: ex.cut, plate, id, dir, d,
      models: gate.models, list: gate.list });
  } catch (e) {
    // a held run ends here with its sentence, never with a result
    if (e?.held) throw e;
    // a spent door holds the film: no writer is asked to mend it
    return { ...(e?.unprepared ? { unprepared: true } : {}),
      error: String(e?.message ?? e) };
  }
}

const at = (dir, name) => path.join(dir, name);
const tried = async (fn) => {
  try { return await fn(); } catch (e) {
    return { verdict: 'not run', reason: String(e?.message ?? e) };
  }
};
const usd = (...xs) => Math.round(1e6 * xs.reduce((a, x) =>
  a + (x ?? 0), 0)) / 1e6;

async function previs({ plan, plate, id, dir, d, shape }) {
  const still = at(dir, `${id}-plate.png`);
  fs.writeFileSync(still, plate);
  const out = at(dir, `${id}-animatic.mp4`);
  const r = await d.animatic(plan.shots.map((s) => ({ id: s.id,
    seconds: s.seconds, frame: still })), out, shape);
  return { file: path.basename(out), seconds: r.seconds };
}

/** The speaker's voice, cast once for this film and held after. */
async function castOf({ film, list, id, dir, d }) {
  const file = at(dir, `${id}-voice-cast.json`);
  if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
  const got = await d.castVoice({ film, list });
  fs.writeFileSync(file, `${JSON.stringify(got, null, 1)}\n`);
  return got;
}

async function voiceOf({ film, list, id, dir, d }) {
  const lines = film.shots.filter((s) => s.line !== undefined);
  if (!lines.length) return undefined;
  const text = lines.map((s) => s.line).join(' ');
  const { language } = film.speaker.voice;
  const cast = await castOf({ film, list, id, dir, d });
  const voice = cast.voiceId;
  const v = await d.speech({ text, voice, language });
  fs.writeFileSync(at(dir, `${id}-voice.mp3`), v.bytes);
  const seconds = await d.seconds(at(dir, `${id}-voice.mp3`));
  const check = d.voiceCheck ? await tried(() => d.voiceCheck({
    bytes: v.bytes, text, language, seconds })) : undefined;
  return { bytes: v.bytes, seconds, voice, language, text, check,
    name: cast.name, reason: cast.reason,
    costUsd: v.costUsd ?? 0 };
}

/** One shot's call: the spoken shot from the speaker and the voice, a
 * silent one from its start frame. The prompt keeps the shot's id and is
 * checked against the writer's plan before the call is paid for. */
async function makeShot({ s, film, start, speaker, voice, guest, plate,
  prev, d }) {
  const prompt = shotPrompt(s, personText(film.speaker), film.shape);
  let call = s.extends ? { prompt, ...await extendCall({ prev, d }) }
    : callOf({ s, film, start, speaker, guest, plate, prompt });
  const t = promptTrace({ s, film, call, voiceText: voice?.text,
    planned: film.shots[Number(s.id.slice(1)) - 1] });
  if (t.faults.length) throw new Error(t.faults.join('; '));
  // the plan's own numbering of pictures does not fit the made files
  if (s.bound) call = boundCall({ s, call: { ...call,
    prompt: s.extends ? call.prompt : prompt }, plate, speaker });
  const seconds = s.seconds + handleOf(s);
  const got = await d.shot({ fn: s.fn, seconds, shot: s.id,
    ...(s.model ? { model: s.model } : {}), size: film.size,
    ratio: shapeOfFilm(film).made, ...call,
    ...(s.spoken ? { audio: voice.bytes } : {}) });
  return { ...got, trace: { shot: t.shot, prompt: call.prompt } };
}

async function shots({ plan, film, plate, speaker, voice, guest, id, dir,
  d, approved }) {
  const made = [];
  let start = plate;
  let prev;
  for (const s of plan.shots) {
    const secs = s.spoken ? fitSeconds(voice.seconds, s.seconds)
      : s.seconds;
    const one = { ...s, seconds: secs,
      scene: `${s.scene}${d.refusals.note(s.id, s.scene)}` };
    let got = await makeShot({ s: one, film, start, speaker, voice,
      guest, plate, prev, d });
    const file = at(dir, `${id}-${s.id}.mp4`);
    fs.writeFileSync(file, got.bytes);
    const make = (extra) => makeShot({ s: { ...one, scene: `${one.scene} `
      + extra }, film, start, speaker, voice, guest, plate, prev, d });
    const ladder = film.retry ? await retake({ s: one, got, file, id,
      speaker, d, make }) : undefined;
    if (ladder) got = ladder.got;
    const gated = await faceGate({ s, got, took: ladder, file, d, make,
      ref: faceRef({ s, speaker, dir }), approved,
      spent: made.reduce((a, m) => a + m.costUsd, 0) });
    got = gated.got;
    const took = gated.took;
    const ext = s.extends ? await settle({ prev, file, seconds: secs, d })
      : undefined;
    if (ext?.holdsSource) made.at(-1).absorbed = true;
    prev = file;
    const last = at(dir, `${id}-${s.id}-last.png`);
    // the next shot starts from the planned cut, not the handle's end
    await (handleOf(s) && d.frameAt ? d.frameAt(file, secs, last)
      : d.lastFrame(file, last));
    start = fs.readFileSync(last);
    made.push({ id: s.id, model: s.model, modelReason: s.modelReason,
      said: s.said,
      spoken: s.spoken, start: s.start, fn: s.fn,
      look: s.look, with: s.with, end: s.end, extends: s.extends,
      scene: s.scene,
      ...(ext ? { holdsSource: ext.holdsSource } : {}), seconds: secs,
      ...(handleOf(s) ? { handle: handleOf(s),
        ordered: secs + handleOf(s) } : {}),
      file, costUsd: got.costUsd ?? 0, prompt: got.trace?.prompt,
      ...(took ? { takes: took.takes, takeFiles: took.files } : {}) });
  }
  return made;
}

async function measures({ made, speaker, d }) {
  const spoken = made.find((m) => m.spoken);
  if (!spoken) return {};
  const sync = await tried(() => d.sync(spoken.file));
  const face = await tried(() => d.face(speaker.bytes,
    made.filter((m) => m.spoken).map((m) => m.file)));
  return { sync, face };
}

/** The music bed made before the join when the cuts are fitted to its
 * beat (`film.beat`), and the shots fitted: files to join and record. */
async function assembled({ film, made, id, dir, d }) {
  const secs = made.reduce((a, m) => a + m.seconds, 0);
  const want = { film, seconds: Math.ceil(secs) + 1, id, dir, d };
  // generated music where a film asks for it, else the licensed library
  const bed = film.score ? await bedOf(want) : await libraryBed(want);
  const cut = await beatCut({ made, bed, id, dir, d });
  // with no beat to cut on, the handles still come off
  const files = cut ? cut.files : await trimmed({ made, id, dir, d });
  return { bed, cut, files };
}

/** The film record: what was made, its files, its records and spend. */
async function recordOf({ r, film, cut, id, dir, out, d }) {
  const { made, speaker, guest, voice, fin, probe } = r;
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
    soundPlan: r.sound, deliver: handed({ fin, id, dir }),
    shots: made.map((m) => ({ id: m.id, spoken: m.spoken,
      ...(m.spoken && voice ? { voice: voice.voice } : {}),
      start: m.start, fn: m.fn, ...(m.model ? { model: m.model,
        modelReason: m.modelReason } : {}), look: m.look, with: m.with,
      end: m.end,
      extends: m.extends, holdsSource: m.holdsSource, seconds: m.seconds,
      ...(m.ordered ? { ordered: m.ordered } : {}),
      file: path.basename(m.file), costUsd: m.costUsd,
      ...(m.prompt ? { prompt: m.prompt } : {}),
      ...(m.takes ? { takes: m.takes } : {}),
      ...(m.replaced ? { replacedBy: m.replaced } : {}) })),
    ...(more.length ? { more } : {}),
    ...(recs.files.length || recs.error ? { records: { count:
      recs.files.length, ...(recs.error ? { error: recs.error } : {}) } }
      : {}),
    ...(voice ? { voice: { id: voice.voice, language: voice.language,
      name: voice.name, reason: voice.reason,
      seconds: voice.seconds, file: `${id}-voice.mp3`,
      ...(voice.check ? { check: voice.check } : {}) } } : {}),
    ...(guest ? { guest: { file: `${id}-guest.png` } } : {}),
    ...(extension ? { extension } : {}), ...r.rate,
    ...(r.title ? { title: r.title } : {}), bar: r.bar,
    ...await longRecord(film, cut),
    checks: r.checks, ...(fin ? { finish: fin } : {}), spendUsd: spend };
}

async function run({ film, cut, plate, id, dir, d, models = {}, list }) {
  // the film's length is checked before anything is made (4wi); its
  // price is recorded on the piece, never a stop (4ys)
  const over = spendRefusal(film);
  if (over.length) throw new Error(over.join('; '));
  await readyTitle({ film, d, dir, shots: planShots(film).shots });
  const looked = anchorsOf(await looksOf({ plan: planShots(film), d }));
  const plan = bindShots({ list, dir, plan: { ...looked, shots: looked
    .shots.map((s) => ({ ...s, ...models[s.id] })) } });
  const sound = soundPlan(film, planShots(film),
    { sector: film.sector });
  const animatic = await previs({ plan, plate, id, dir, d,
    shape: film.shape });
  // cast first: what stops the voice stops the film before anything paid
  if (film.shots.some((s) => s.line !== undefined)) {
    await castOf({ film, list, id, dir, d });
  }
  const speaker = await speakerOf({ film, id, dir, d, list });
  const guest = (film.guest && castPicture(list, dir, 1))
    ?? await guestOf({ film, id, dir, d });
  const voice = await voiceOf({ film, list, id, dir, d });
  // the voice as made may run longer than the words promised: check the
  // length again before any shot is paid for (4wi)
  const again = voice ? spendRefusal(film, voice.seconds) : [];
  if (again.length) throw new Error(again.join('; '));
  const approved = shotsApproved(film, { plan, list });
  const make = (p, f) => shots({ plan: p, film: f, plate, speaker, voice,
    guest, id, dir, d, approved });
  const made = await lookedShots({ plan, film, dir, d, make });
  const grade = await matchLook({ made, id, dir, d });
  const out = at(dir, `${id}.mp4`);
  const { bed, cut: fit, files } = await assembled({ film, made, id, dir,
    d });
  await d.join(files, out, film.shape);
  const title = await laidTitle({ film, out, made, cut: fit, dir, d }); // 5ax
  const beat = fit ? await beatRecord({ cut: fit, bed, out, d })
    : bed && film.score
      ? { verdict: 'not run', reason: bed.reason ?? bed.note } : undefined;
  const fin = await finishOf({ film, out, made, grade, bed, beat, cut: fit,
    dir, id, d, hitAt: title?.hitAt });
  const rate = await rated({ film, made, files, out, d });
  const bar = await comparedWithBar({ out, id, dir, d });
  const probe = await d.probe(out);
  const checks = await measures({ made, speaker, d });
  return recordOf({ r: { made, speaker, guest, voice, fin, probe,
    animatic, checks, sound, rate, title,
    bar }, film, cut, id, dir, out, d });
}
