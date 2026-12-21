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
import { filmRefusal, fitSeconds, LIMITS, planShots, shotPrompt }
  from './social-genfilm-plan.mjs';
import { looksOf } from './social-genfilm-look.mjs';
import { callOf, guestOf, personText }
  from './social-genfilm-refs.mjs';
import { anchorsOf, extendCall, extensionRecord, settle }
  from './social-genfilm-extend.mjs';

/** `{ error }` when the order cannot be made; the film record else. */
export async function makeGenFilm({ w, plate, id, dir, d }) {
  const bad = filmRefusal(w.film);
  if (bad.length) return { error: bad.join('; ') };
  try {
    fs.mkdirSync(dir, { recursive: true });
    return await run({ film: w.film, plate, id, dir, d });
  } catch (e) {
    return { error: String(e?.message ?? e).slice(0, 500) };
  }
}

const at = (dir, name) => path.join(dir, name);
const tried = async (fn) => {
  try { return await fn(); } catch (e) {
    return { verdict: 'not run', reason: String(e?.message ?? e)
      .slice(0, 200) };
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
 * silent one from its start frame. */
async function makeShot({ s, film, start, speaker, voice, guest, plate,
  prev, d }) {
  const prompt = shotPrompt(s, personText(film.speaker));
  return d.shot({ fn: s.fn, seconds: s.seconds,
    ...(s.extends ? { prompt, ...await extendCall({ prev, d }) }
      : callOf({ s, film, start, speaker, guest, plate, prompt })),
    ...(s.spoken ? { audio: voice.bytes } : {}) });
}

async function shots({ plan, film, plate, speaker, voice, guest, id, dir,
  d }) {
  const made = [];
  let start = plate;
  let prev;
  for (const s of plan.shots) {
    const secs = s.spoken ? fitSeconds(voice.seconds, s.seconds) : s.seconds;
    const one = { ...s, seconds: secs };
    const got = await makeShot({ s: one, film, start, speaker, voice,
      guest, plate, prev, d });
    const file = at(dir, `${id}-${s.id}.mp4`);
    fs.writeFileSync(file, got.bytes);
    const ext = s.extends ? await settle({ prev, file, seconds: secs, d })
      : undefined;
    if (ext?.holdsSource) made.at(-1).absorbed = true;
    prev = file;
    const last = at(dir, `${id}-${s.id}-last.png`);
    await d.lastFrame(file, last);
    start = fs.readFileSync(last);
    made.push({ id: s.id, spoken: s.spoken, start: s.start, fn: s.fn,
      look: s.look, with: s.with, end: s.end, extends: s.extends,
      ...(ext ? { holdsSource: ext.holdsSource } : {}), seconds: secs,
      file, costUsd: got.costUsd ?? 0 });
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

async function run({ film, plate, id, dir, d }) {
  const plan = anchorsOf(await looksOf({ plan: planShots(film), d }));
  const animatic = await previs({ plan, plate, id, dir, d });
  const speaker = await speakerOf({ film, id, dir, d });
  const guest = await guestOf({ film, id, dir, d });
  const voice = await voiceOf({ film, id, dir, d });
  const made = await shots({ plan, film, plate, speaker, voice, guest, id,
    dir, d });
  const dub = await dubbed({ made, film, id, dir, d });
  const out = at(dir, `${id}.mp4`);
  await d.join(made.filter((m) => !m.absorbed).map((m) => m.file), out);
  const probe = await d.probe(out);
  const extension = extensionRecord({ made, lengthMs: probe.lengthMs,
    capSeconds: LIMITS.totalSeconds });
  const checks = await measures({ made, speaker, d });
  return { file: path.basename(out), route: 'generated',
    lengthMs: probe.lengthMs, frames: probe.frames, width: probe.width,
    height: probe.height, animatic: animatic.file,
    shots: made.map((m) => ({ id: m.id, spoken: m.spoken,
      ...(m.spoken && voice ? { voice: voice.voice } : {}),
      start: m.start, fn: m.fn, look: m.look, with: m.with, end: m.end,
      extends: m.extends, holdsSource: m.holdsSource, seconds: m.seconds,
      file: path.basename(m.file), costUsd: m.costUsd })),
    ...(voice ? { voice: { id: voice.voice, language: voice.language,
      seconds: voice.seconds, file: `${id}-voice.mp3`,
      ...(voice.check ? { check: voice.check } : {}) } } : {}),
    ...(guest ? { guest: { file: `${id}-guest.png` } } : {}),
    ...(extension ? { extension } : {}),
    ...(dub ? { dub } : {}), checks,
    spendUsd: usd(speaker?.costUsd, guest?.costUsd, voice?.costUsd,
      ...made.map((m) => m.costUsd)) };
}
