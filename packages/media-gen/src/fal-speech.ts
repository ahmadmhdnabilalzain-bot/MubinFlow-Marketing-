// Dubbing through fal. Speech through fal is closed (ruling of
// 24 December): a spoken line goes straight to ElevenLabs
// (eleven-voice.ts). Endpoints read on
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
import { charged, noPlan, refuse } from "./answer";
import { falSpec } from "./adapter-fal";
import { FAL_PRICES } from "./prices-fal";
import { priceOf } from "./prices";
import { runQueued } from "./queue-film";
import type { CallContext, Failure, KeyConfig, MediaAdapter }
  from "./types";

export const FAL_VOICE_MODEL = "eleven_v3_on_fal";
export const FAL_DUB_ENDPOINT = "fal-ai/elevenlabs/dubbing";
/** The languages this route is asked for, with the page's words. */
export const FAL_SPEECH_LANGUAGES: Record<string, string> = {
  en: "English (en)", ar: "Arabic (ar)" };

export type SpeechArgs = { text: string; voice: string; language: string };

const CLOSED = "speech through fal is closed: a spoken line goes "
  + "straight to ElevenLabs";

/** Always refused: fal's road is closed for speech. Nothing is sent. */
export function planFalSpeech(a: SpeechArgs): Failure {
  const dialect = emiratiVoiceFault(a.text);
  return refuse(dialect ? `refused: ${dialect}` : CLOSED);
}

const audioOf = (j: Record<string, any>) =>
  typeof j.audio?.url === "string" ? j.audio.url : undefined;

/** The release of a job's record, passed on to whoever stores. */
const letGo = (x: { stored?: () => void }) =>
  x.stored ? { stored: x.stored } : {};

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

/** Which provider speaks: ElevenLabs, when its key is named in the
 * host's secrets. A host without it is told so, in words. */
export function voiceProvider(k: Pick<KeyConfig, "slots">):
{ ok: true; provider: "elevenlabs" } | Failure {
  if (k.slots.elevenlabs?.ref) return { ok: true, provider: "elevenlabs" };
  return { ok: false, code: "not-connected", message: "no voice provider "
    + "is connected: the ElevenLabs key is not set" };
}

/** A request that names fal for speech is refused, in words. */
export const falVoice: MediaAdapter = {
  provider: "fal", table: FAL_PRICES,
  makes: (r) => r.kind === "voice" && r.model === FAL_VOICE_MODEL,
  estimate: () => refuse(CLOSED),
  generate: async () => refuse(CLOSED),
};
