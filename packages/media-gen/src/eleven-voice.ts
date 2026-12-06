// Spoken lines from ElevenLabs (`eleven_v4`; `eleven_v4_turbo` is
// offered and refused until its request limit is found). Written from
// https://elevenlabs.io/docs/api-reference/text-to-speech/convert,
// /docs/overview/models and /pricing/api, read on 2026-12-06. The
// pages say: 90+ languages, Arabic among them as `ar` with no form
// named; `language_code` is ISO 639-1; the request holds up to 10,000
// characters (the models page says 100,000: the lower is kept); mp3
// at 44.1 kHz comes by `output_format`. They do not say: a Gulf form
// of Arabic, a mark embedded in speech, or the billed figure.
import type { MarketingMediaRequest } from "@payroll/marketing/marketing";
import { charged, refuse } from "./answer";
import { postAudio } from "./eleven-common";
import { ELEVEN_PRICES } from "./prices-eleven";
import { priceOf } from "./prices";
import type { Failure, MediaAdapter } from "./types";

/** The models offered, with the most characters a request may hold
 * where the pages give it; null where they do not (then refused). */
const LIMITS: Record<string, number | null> = {
  eleven_v4: 10_000, eleven_v4_turbo: null };

function check(r: MarketingMediaRequest, sheet: import("./sheet").Sheet):
Failure | null {
  if (r.asked.format !== "mp3") return refuse(
    "elevenlabs speech is asked as mp3 here: its page lists mp3, pcm, "
    + "opus, ulaw and alaw");
  const v = sheet.voice;
  if (!v) return refuse("a voice request names its voice, language "
    + "and form");
  if ((v.form ?? "standard") === "gulf") return refuse(
    "elevenlabs' pages name Arabic (ar) and no Gulf form: not found");
  const limit = LIMITS[r.model];
  if (limit === null) return refuse(`the request limit of ${r.model} is `
    + "not found on elevenlabs' pages: refused");
  if (sheet.prompt.length > limit!) return refuse(
    `elevenlabs takes ${limit} characters a request`);
  return null;
}

export const elevenVoice: MediaAdapter = {
  provider: "elevenlabs", table: ELEVEN_PRICES,
  makes: (r) => r.kind === "voice" && r.model in LIMITS,
  estimate(r, sheet) {
    return check(r, sheet) ?? { ok: true,
      estimate: priceOf(ELEVEN_PRICES, r.model, sheet.prompt.length) };
  },
  async generate(c, r, sheet) {
    const bad = check(r, sheet);
    if (bad) return bad;
    const v = sheet.voice!;
    const body = { text: sheet.prompt, model_id: r.model,
      language_code: v.language,
      ...(sheet.seed === undefined ? {} : { seed: sheet.seed }) };
    const got = await postAudio(c,
      `/v1/text-to-speech/${encodeURIComponent(v.id)}`
      + "?output_format=mp3_44100_128", body);
    if (!got.ok) return got;
    const cost = priceOf(ELEVEN_PRICES, r.model, sheet.prompt.length);
    if (got.bytes.length === 0) return charged(
      "elevenlabs: the answer held no audio", cost, "by table");
    return { ok: true, made: { bytes: got.bytes, extension: "mp3",
      model: r.model, cost, costBasis: "by table" } };
  },
};
