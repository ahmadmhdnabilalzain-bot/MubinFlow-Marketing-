// Music from ElevenLabs Music (`music_v2_5`, `music_v2`). Written from
// https://elevenlabs.io/docs/api-reference/music/compose and
// /pricing/api, read on 2026-12-06. The pages say: 3 to 600 seconds a
// request (the pricing page says 5 minutes: the lower is kept);
// `sign_with_c2pa` signs an mp3 with C2PA; a seed cannot go with a
// prompt; USD 0.15 a minute. They do not say: whether a part minute
// is billed whole (the estimate assumes it is), the billed figure in
// an answer, or the quality of Gulf Arabic music.
import type { MarketingMediaRequest } from "@payroll/marketing/marketing";
import { charged, refuse } from "./answer";
import { postAudio } from "./eleven-common";
import { ELEVEN_PRICES } from "./prices-eleven";
import { priceOf } from "./prices";
import type { Failure, MediaAdapter } from "./types";

const MODELS = ["music_v2_5", "music_v2"];
const MARK = "C2PA signature requested with sign_with_c2pa; ElevenLabs "
  + "says it applies to mp3 files";

function check(r: MarketingMediaRequest, sheet: import("./sheet").Sheet):
{ ms: number } | Failure {
  const len = r.asked.lengthSeconds;
  if (r.asked.format !== "mp3") return refuse(
    "elevenlabs music is asked as mp3 here: C2PA signing is stated for mp3");
  if (!len) return refuse("music is asked with its length in seconds");
  if (len < 3 || len > 300) return refuse(
    "elevenlabs music is 3 to 300 seconds a request");
  if (sheet.seed !== undefined) return refuse(
    "elevenlabs says a seed cannot be used with a prompt");
  return { ms: Math.ceil(len * 1000 - 1e-9) };
}

const minutes = (ms: number) => Math.ceil(ms / 60_000);

export const elevenMusic: MediaAdapter = {
  provider: "elevenlabs", table: ELEVEN_PRICES,
  makes: (r) => r.kind === "music" && MODELS.includes(r.model),
  estimate(r, sheet) {
    const c = check(r, sheet);
    return "ms" in c ? { ok: true,
      estimate: priceOf(ELEVEN_PRICES, "music", minutes(c.ms)) } : c;
  },
  async generate(c, r, sheet) {
    const k = check(r, sheet);
    if (!("ms" in k)) return k;
    const got = await postAudio(c, "/v1/music?output_format=mp3_48000_192",
      { prompt: sheet.prompt, music_length_ms: k.ms, model_id: r.model,
        force_instrumental: sheet.instrumental ?? false,
        sign_with_c2pa: true });
    if (!got.ok) return got;
    const cost = priceOf(ELEVEN_PRICES, "music", minutes(k.ms));
    if (got.bytes.length === 0) return charged(
      "elevenlabs: the answer held no audio", cost, "by table");
    return { ok: true, made: { bytes: got.bytes, extension: "mp3",
      model: r.model, cost, costBasis: "by table", mark: MARK } };
  },
};
