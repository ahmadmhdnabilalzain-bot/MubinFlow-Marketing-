// Dub a film, then let the mouths follow the new sound (cap map
// video-a, T15). Two calls in a fixed order: the dub audio from
// `eleven-dub.ts`, then Muse video-to-video with that audio as
// `reference_audio_urls`. The prompt only asks to keep the picture and
// the motion; it states nothing about the result, and no text here
// claims one. The film's length is checked before the dub is bought.
import { noPlan, refuse } from "./answer";
import { addDubLanguage, createDub, dubEstimate, fetchDubFile, pollDub }
  from "./eleven-dub";
import { FAL_ENDPOINTS, falEndpoint } from "./fal-ops";
import { planFalOp, runFalOp, type FalOp } from "./fal-run";
import { planFalDub, runFalDub } from "./fal-speech";
import { makeUpload } from "./fal-upload";
import type { NoteCheck } from "./copy-guard";
import type { CallContext, Failure } from "./types";

/** The fixed prompt: keep the picture and the motion, change the mouths. */
export const RELIP_PROMPT = "Keep the picture, the people, the light and "
  + "every movement exactly as in the source film. Change only the "
  + "mouths, so that they follow the words of the new sound.";

const MODEL = "muse_video_2_0";
const FN = "video-to-video";

/** The seconds the model takes for a film, read from its schema. */
export function relipLimits(): { min: number; max: number } {
  const ep = FAL_ENDPOINTS[falEndpoint(MODEL, FN) ?? ""];
  return { min: ep?.params.duration?.min ?? 4,
    max: ep?.params.duration?.max ?? 30 };
}

/** Null when a film of `seconds` is inside the model's limits. */
export function relipFilmCheck(seconds: number): Failure | null {
  const { min, max } = relipLimits();
  if (!(seconds > 0)) return refuse("the film's length in seconds is "
    + "asked for");
  if (seconds > max) return refuse(`a film of ${seconds} seconds is over `
    + `the ${max} seconds ${MODEL} takes: cut it into parts of at most `
    + `${max} seconds and dub each`);
  if (seconds < min) return refuse(`a film of ${seconds} seconds is under `
    + `the ${min} seconds ${MODEL} takes`);
  return null;
}

export type RelipArgs = { film: Uint8Array; seconds: number;
  dub: Uint8Array; check: NoteCheck };

/** The plan of the second call: the film and the dub audio go in the
 * body as uploads; nothing is sent. */
export function planRelip(a: RelipArgs): FalOp | Failure {
  const bad = relipFilmCheck(a.seconds);
  if (bad) return bad;
  const film = makeUpload("video_urls", "film", a.film);
  if ("ok" in film) return film;
  const dub = makeUpload("reference_audio_urls", "dub", a.dub);
  if ("ok" in dub) return dub;
  return planFalOp(MODEL, FN, { prompt: RELIP_PROMPT, resolution: "720p",
    duration: Math.ceil(a.seconds - 1e-9) },
  { check: a.check, facts: { inputSeconds: a.seconds },
    uploads: [film, dub] });
}

export type DubAudioArgs = { film: Uint8Array; seconds: number;
  language: string; sourceLanguage?: string; cloningStrength?: number;
  polls?: number; everyMs?: number;
  /** "fal" dubs through fal's dubbing endpoint (no ElevenLabs key). */
  via?: "elevenlabs" | "fal" };

/** The first call: the dubbed sound of the film, as the provider's
 * lossless file, and the estimate of the dub in micros. */
export async function dubAudio(c: CallContext, a: DubAudioArgs):
Promise<{ ok: true; audio: Uint8Array; estimate: number;
  stored?: () => void } | Failure> {
  if (a.via === "fal") {
    const p = planFalDub({ film: a.film, seconds: a.seconds,
      language: a.language,
      ...(a.sourceLanguage ? { sourceLanguage: a.sourceLanguage } : {}) });
    if (!("cost" in p)) return p;
    const r = await runFalDub(c, p);
    return r.ok ? { ok: true, audio: r.bytes, estimate: r.cost,
      ...(r.stored ? { stored: r.stored } : {}) } : r;
  }
  const unplanned = noPlan(c.planId);
  if (unplanned) return unplanned;
  const made = await createDub(c, { seconds: a.seconds, source: {
    bytes: a.film, filename: "film.mp4", mime: "video/mp4" },
  ...(a.sourceLanguage ? { sourceLanguage: a.sourceLanguage } : {}) });
  if (!made.ok) return made;
  const estimate = dubEstimate("dubbing_v2", a.seconds, 1);
  // Creating the project is already charged for one language, so every
  // later failure carries that charge.
  const spent = (f: Failure): Failure => ({ ...f,
    charged: f.charged ?? { cost: estimate, costBasis: "by table" } });
  // the project's own charge covers this first language
  const lang = await addDubLanguage(c, made.projectId, a.language,
    a.cloningStrength, { seconds: a.seconds, languages: 0,
      model: "dubbing_v2" });
  if (!lang.ok) return spent(lang);
  const done = await pollDub(c, made.projectId, lang.languageId,
    a.polls, a.everyMs);
  if (!done.ok) return spent(done);
  if (!done.audioUrl) return spent(refuse("the dub finished with no "
    + "audio file"));
  const file = await fetchDubFile(c, done.audioUrl, estimate);
  return file.ok ? { ok: true, audio: file.bytes, estimate }
    : spent(file);
}

export type DubRelipArgs = DubAudioArgs & { check: NoteCheck };

/** Both calls: dub the film, then make the film follow the new sound.
 * A film outside the model's limits is refused before the dub. */
export async function dubThenRelip(c: CallContext, a: DubRelipArgs) {
  const bad = relipFilmCheck(a.seconds);
  if (bad) return bad;
  // The second call's film upload is checked before the dub is paid for.
  const film = makeUpload("video_urls", "film", a.film);
  if ("ok" in film) return film;
  const dub = await dubAudio(c, a);
  if (!dub.ok) return dub;
  const plan = planRelip({ film: a.film, seconds: a.seconds,
    dub: dub.audio, check: a.check });
  if ("ok" in plan) return plan;
  const ran = await runFalOp(c, plan);
  // The dub is paid for either way: a failed second call keeps it, so
  // the film can be tried again without buying the dub twice.
  return { ...ran, dub: { estimate: dub.estimate, audio: dub.audio,
    ...(dub.stored ? { stored: dub.stored } : {}) } };
}
