// Speech and dubbing through fal, for a host with no ElevenLabs key
// (the lead's ruling: voice runs through fal). Endpoints read on
// 2026-12-20 from fal's own model pages and their OpenAPI:
// https://fal.ai/models/fal-ai/elevenlabs/tts/eleven-v3/api (input
// `text`, `voice` a preset name or a voice id, `language_code` ISO
// 639-1, `output_format`; output `audio.url`; USD 0.1 per 1000
// characters) and https://fal.ai/models/fal-ai/elevenlabs/dubbing/api
// (input `video_url` or `audio_url`, `target_lang`, `source_lang`;
// output `audio` and `video`; billed by the minute at USD 0.6). The
// request limit of 5,000 characters is ElevenLabs' own for eleven_v3
// (https://elevenlabs.io/docs/overview/models.md): fal's page gives
// none. The page names no Gulf form, so none is claimed, and it takes
// no seed. A route plans (priced, nothing sent) then runs, as the
// film and picture operations do (fal-run.ts).
import { emiratiVoiceFault }
  from "../../../tools/lib/national-dress.mjs";
import type { MarketingMediaRequest } from "@payroll/marketing/marketing";
import { charged, noPlan, refuse } from "./answer";
import { falSpec } from "./adapter-fal";
import { FAL_PRICES } from "./prices-fal";
import { priceOf } from "./prices";
import { runQueued } from "./queue-film";
import type { CallContext, Failure, KeyConfig, MediaAdapter }
  from "./types";

export const FAL_VOICE_MODEL = "eleven_v3_on_fal";
export const FAL_SPEECH_ENDPOINT = "fal-ai/elevenlabs/tts/eleven-v3";
export const FAL_DUB_ENDPOINT = "fal-ai/elevenlabs/dubbing";
export const FAL_SPEECH_LIMIT = 5000;
/** The languages this route is asked for, with the page's words. */
export const FAL_SPEECH_LANGUAGES: Record<string, string> = {
  en: "English (en)", ar: "Arabic (ar)" };

export type SpeechArgs = { text: string; voice: string; language: string };
export type SpeechOp = { endpoint: string; model: string; fn: "speech";
  voice: string; language: string; body: Record<string, unknown>;
  cost: number };

/** The plan of one spoken line, or why not. Nothing is sent. */
export function planFalSpeech(a: SpeechArgs): SpeechOp | Failure {
  if (!(a.language in FAL_SPEECH_LANGUAGES)) return refuse(
    `speech through fal is asked for ${Object.values(
      FAL_SPEECH_LANGUAGES).join(" or ")} only; "${a.language}" is not `
    + "offered");
  if (!a.voice) return refuse("a spoken line names its voice");
  const dialect = emiratiVoiceFault(a.text);
  if (dialect) return refuse(`refused: ${dialect}`);
  if (a.text.length === 0 || a.text.length > FAL_SPEECH_LIMIT) return refuse(
    `speech takes 1 to ${FAL_SPEECH_LIMIT} characters a request`);
  const cost = priceOf(FAL_PRICES, FAL_SPEECH_ENDPOINT, a.text.length);
  return { endpoint: FAL_SPEECH_ENDPOINT, model: FAL_VOICE_MODEL,
    fn: "speech", voice: a.voice, language: a.language, cost,
    body: { text: a.text, voice: a.voice, language_code: a.language,
      output_format: "mp3_44100_128" } };
}

const audioOf = (j: Record<string, any>) =>
  typeof j.audio?.url === "string" ? j.audio.url : undefined;

/** The release of a job's record, passed on to whoever stores. */
const letGo = (x: { stored?: () => void }) =>
  x.stored ? { stored: x.stored } : {};

/** Sends a planned line; returns the audio bytes and the table cost. */
export async function runFalSpeech(c: CallContext, op: SpeechOp):
Promise<{ ok: true; bytes: Uint8Array; id: string; cost: number;
  stored?: () => void }
| Failure> {
  const unplanned = noPlan(c.planId);
  if (unplanned) return unplanned;
  const got = await runQueued(c, { ...falSpec(op.endpoint, op.body,
    "speech"), fileUrl: audioOf }, "fal");
  if (!got.ok) return got;
  if (got.got.bytes.length === 0) return charged(
    "fal: the answer held no audio", op.cost, "by table");
  return { ok: true, bytes: got.got.bytes, id: got.got.id, cost: op.cost,
    ...letGo(got.got) };
}

export type DubArgs = { film: Uint8Array; seconds: number;
  language: string; sourceLanguage?: string };
export type DubOp = { endpoint: string; model: string; fn: "dub";
  body: Record<string, unknown>; cost: number; seconds: number };

/** The plan of a dub of a film's sound, or why not. */
export function planFalDub(a: DubArgs): DubOp | Failure {
  if (!(a.language in FAL_SPEECH_LANGUAGES)) return refuse(
    `a dub through fal is asked for ${Object.values(
      FAL_SPEECH_LANGUAGES).join(" or ")} only; "${a.language}" is not `
    + "offered");
  if (!(a.seconds > 0)) return refuse("the film's length in seconds is "
    + "asked for");
  const cost = priceOf(FAL_PRICES, FAL_DUB_ENDPOINT, Math.ceil(a.seconds));
  const url = `data:video/mp4;base64,${Buffer.from(a.film)
    .toString("base64")}`;
  return { endpoint: FAL_DUB_ENDPOINT, model: FAL_VOICE_MODEL, fn: "dub",
    cost, seconds: a.seconds, body: { video_url: url, target_lang: a.language,
      ...(a.sourceLanguage ? { source_lang: a.sourceLanguage } : {}) } };
}

/** Sends a planned dub; returns the dubbed sound. */
export async function runFalDub(c: CallContext, op: DubOp):
Promise<{ ok: true; bytes: Uint8Array; id: string; cost: number;
  stored?: () => void }
| Failure> {
  const unplanned = noPlan(c.planId);
  if (unplanned) return unplanned;
  const got = await runQueued(c, { ...falSpec(op.endpoint, op.body,
    "dubbed sound"), fileUrl: audioOf, meter: { seconds: op.seconds } },
  "fal");
  if (!got.ok) return got;
  return { ok: true, bytes: got.got.bytes, id: got.got.id, cost: op.cost,
    ...letGo(got.got) };
}

/** Which provider speaks: ElevenLabs when its key is named in the
 * host's secrets, else fal when its key is. A host with neither is
 * told so, in words. */
export function voiceProvider(k: Pick<KeyConfig, "slots">):
{ ok: true; provider: "elevenlabs" | "fal" } | Failure {
  if (k.slots.elevenlabs?.ref) return { ok: true, provider: "elevenlabs" };
  if (k.slots.fal?.ref) return { ok: true, provider: "fal" };
  return { ok: false, code: "not-connected", message: "no voice provider "
    + "is connected: neither an ElevenLabs key nor a fal key is set" };
}

const check = (r: MarketingMediaRequest, s: import("./sheet").Sheet):
Failure | null => {
  const v = s.voice;
  if (!v) return refuse("a voice request names its voice, language and "
    + "form");
  if ((v.form ?? "standard") === "gulf") return refuse(
    "no Gulf form of Arabic is named on fal's pages: not found");
  if (r.asked.format !== "mp3") return refuse("speech through fal is "
    + "asked as mp3 here");
  const p = planFalSpeech({ text: s.prompt, voice: v.id,
    language: v.language });
  return "cost" in p ? null : p;
};

export const falVoice: MediaAdapter = {
  provider: "fal", table: FAL_PRICES,
  makes: (r) => r.kind === "voice" && r.model === FAL_VOICE_MODEL,
  estimate(r, s) {
    const bad = check(r, s);
    return bad ?? { ok: true, estimate: priceOf(FAL_PRICES,
      FAL_SPEECH_ENDPOINT, s.prompt.length) };
  },
  async generate(c, r, s) {
    const bad = check(r, s);
    if (bad) return bad;
    const p = planFalSpeech({ text: s.prompt, voice: s.voice!.id,
      language: s.voice!.language }) as SpeechOp;
    const got = await runFalSpeech(c, p);
    if (!got.ok) return got;
    return { ok: true, made: { bytes: got.bytes, extension: "mp3",
      model: r.model, cost: got.cost, costBasis: "by table",
      providerRequestId: got.id, ...letGo(got) } };
  },
};
