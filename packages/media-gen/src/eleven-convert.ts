// Two calls that take a recording in: voice isolation (clean dialogue)
// and the voice changer (speech to speech). Each its own call. Read on
// 2026-12-10 from https://elevenlabs.io/docs/api-reference/
// audio-isolation/convert.md (POST /v1/audio-isolation, multipart:
// `audio`, `file_format` "pcm_s16le_16" or "other") and
// /speech-to-speech/convert.md (POST /v1/speech-to-speech/{voice_id},
// multipart: `audio`, `model_id`, `voice_settings` as a JSON string,
// `seed`, `remove_background_noise`, `file_format`; query
// `output_format`). The pages name no default model for the voice
// changer and say it must be one that can do voice conversion, so the
// model is always asked for by name. The recording's length in
// seconds is asked for: the price is by the minute and no answer
// states a billed figure.
import { charged, refuse } from "./answer";
import { asAudio, elevenSend, type Part } from "./eleven-call";
import { readFormat, type Chosen } from "./eleven-formats";
import { ELEVEN_MORE_PRICES } from "./eleven-prices";
import { voiceSettingsBody, type VoiceSettings } from "./eleven-settings";
import { priceOf } from "./prices";
import type { CallContext, Failure } from "./types";

export type Recording = { bytes: Uint8Array; filename: string;
  mime: string; seconds: number;
  /** "pcm_s16le_16" only for 16 kHz mono 16-bit little-endian pcm. */
  fileFormat?: "pcm_s16le_16" | "other" };
export type Converted = { ok: true; bytes: Uint8Array; cost: number;
  requestId?: string };

const minutes = (s: number) => Math.ceil(s / 60);

function checkRecording(r: Recording): Failure | null {
  if (r.bytes.length === 0) return refuse("the recording is empty");
  if (!(r.seconds > 0) || r.seconds > 3600) return refuse(
    "the recording is up to 1 hour long, as the pricing page says");
  if (r.bytes.length > 500 * 1024 * 1024) return refuse(
    "the recording is up to 500MB, as the pricing page says");
  return null;
}

function parts(r: Recording): Part[] {
  return [{ name: "audio", bytes: r.bytes, filename: r.filename,
    mime: r.mime },
  ...(r.fileFormat ? [{ name: "file_format", value: r.fileFormat }] : [])];
}

async function run(c: CallContext, path: string, form: Part[],
  row: string, seconds: number): Promise<Converted | Failure> {
  const got = await elevenSend(c, { method: "POST", path, form });
  if (!got.ok) return got;
  const cost = priceOf(ELEVEN_MORE_PRICES, row, minutes(seconds));
  const bad = asAudio(got.res);
  if (bad) return bad;
  if (got.res.body.length === 0) return charged(
    "elevenlabs: the answer held no audio", cost, "by table");
  const id = got.res.headers["request-id"];
  return { ok: true, bytes: got.res.body, cost,
    ...(id ? { requestId: id } : {}) };
}

/** Clean dialogue: noise, ambience and reverb taken off. */
export async function isolateVoice(c: CallContext, r: Recording):
Promise<Converted | Failure> {
  return checkRecording(r)
    ?? run(c, "/v1/audio-isolation", parts(r), "voice_isolation",
      r.seconds);
}

export type ChangeArgs = { voiceId: string; model: string;
  format: Chosen; settings?: VoiceSettings; seed?: number;
  removeBackgroundNoise?: boolean };

/** The recording said again in another voice, timing kept. */
export async function changeVoice(c: CallContext, r: Recording,
  a: ChangeArgs): Promise<Converted | Failure> {
  const bad = checkRecording(r);
  if (bad) return bad;
  if (!a.voiceId || !a.model) return refuse("the voice changer names its "
    + "voice and its model");
  if (!readFormat(a.format.format)) return refuse("unknown output format");
  if (a.seed !== undefined && !(Number.isInteger(a.seed) && a.seed >= 0
    && a.seed <= 4_294_967_295)) return refuse(
    "a seed is a whole number from 0 to 4294967295");
  const vs = voiceSettingsBody(a.settings ?? {});
  if (!vs.ok) return vs;
  const form: Part[] = [...parts(r), { name: "model_id", value: a.model },
    ...(Object.keys(vs.body).length ? [{ name: "voice_settings",
      value: JSON.stringify(vs.body) }] : []),
    ...(a.seed === undefined ? [] : [{ name: "seed",
      value: String(a.seed) }]),
    ...(a.removeBackgroundNoise === undefined ? [] : [{
      name: "remove_background_noise",
      value: String(a.removeBackgroundNoise) }])];
  return run(c, `/v1/speech-to-speech/${encodeURIComponent(a.voiceId)}`
    + `?output_format=${a.format.format}`, form, "voice_changer",
  r.seconds);
}
