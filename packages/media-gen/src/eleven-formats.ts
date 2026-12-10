// Output formats beyond mp3, chosen by the deliverable. Read on
// 2026-12-10 from https://elevenlabs.io/docs/api-reference/
// text-to-speech/convert.md (`output_format`, "codec_sample_rate_
// bitrate"; "MP3 with 192kbps bitrate requires ... Creator tier or
// above. PCM and WAV formats with 44.1kHz sample rate requires ... Pro
// tier or above"). The pages state no tier for a lower rate: it is
// allowed on any plan.
import { refuse } from "./answer";
import type { Failure } from "./types";

export type Plan = "free" | "starter" | "creator" | "pro" | "above";
const RANK: Record<Plan, number> = { free: 0, starter: 1, creator: 2,
  pro: 3, above: 4 };

/** What a finished piece is for, and the format it needs. */
export type Deliverable = "social" | "master" | "video-edit"
  | "broadcast" | "phone";

const FORMATS: Record<Deliverable, string> = {
  social: "mp3_44100_128",
  // A picture editor takes a wav with its header; one rate with video.
  "video-edit": "wav_48000",
  master: "wav_44100",
  broadcast: "wav_48000",
  phone: "ulaw_8000",
};

export type Chosen = { format: string; codec: string; rate: number;
  extension: string; mime: string };

const MIME: Record<string, string> = { mp3: "audio/mpeg",
  wav: "audio/wav", pcm: "audio/pcm", opus: "audio/ogg",
  ulaw: "audio/basic", alaw: "audio/basic" };
const MP3 = ["22050_32", "24000_48", "44100_32", "44100_64",
  "44100_96", "44100_128", "44100_192"];
const OPUS = ["32", "64", "96", "128", "192"];
const RATES = ["8000", "16000", "22050", "24000", "32000", "44100",
  "48000"];

function listed(f: string): boolean {
  const [codec, ...rest] = f.split("_");
  const tail = rest.join("_");
  if (codec === "mp3") return MP3.includes(tail);
  if (codec === "opus") return rest[0] === "48000"
    && OPUS.includes(rest[1] ?? "");
  if (codec === "pcm" || codec === "wav") return RATES.includes(tail);
  return f === "ulaw_8000" || f === "alaw_8000";
}

/** Reads a format name the page lists; null if it is not one. */
export function readFormat(format: string): Chosen | null {
  if (!listed(format)) return null;
  const [codec, rate] = format.split("_") as [string, string];
  const r = codec === "ulaw" || codec === "alaw" ? 8000 : Number(rate);
  return { format, codec, rate: r, mime: MIME[codec]!,
    extension: codec === "opus" ? "ogg" : codec === "ulaw"
      || codec === "alaw" ? "wav" : codec };
}

/** The format for a deliverable, or a named one, checked against the
 * plan. `plan` unknown is refused for the tiered ones: no guessing. */
export function chooseFormat(want: Deliverable | string,
  plan: Plan | undefined): Chosen | Failure {
  const name = FORMATS[want as Deliverable] ?? want;
  const f = readFormat(name);
  if (!f) return refuse(`${want} is not a deliverable or an output `
    + "format the speech page lists");
  const tier = f.format === "mp3_44100_192" ? 2
    : (f.codec === "pcm" || f.codec === "wav") && f.rate === 44100 ? 3
      : 0;
  if (tier > 0 && (plan === undefined || RANK[plan] < tier)) return refuse(
    `${f.format} needs the ${tier === 2 ? "Creator" : "Pro"} plan or `
    + "above, as the page says; the plan is not known or is lower");
  return f;
}
