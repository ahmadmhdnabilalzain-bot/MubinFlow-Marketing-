// Spoken lines from ElevenLabs (`eleven_v4`; `eleven_v4_turbo` is
// offered and refused until its request limit is found). Written from
// https://elevenlabs.io/docs/api-reference/text-to-speech/convert,
// /docs/overview/models and /pricing/api, read again on 2026-12-06.
// What a request may ask, for each model offered (`eleven-models.ts`):
// language `en`, `ar`, `hi` or `ur` (all listed for the Eleven v4
// family, which takes `language_code`), form `standard` only: no
// page names a Gulf form. The models page lists Arabic for the
// multilingual v2 models and the speech page says `language_code` is
// not supported on them, so they are refused. The pages also say:
// `language_code` is ISO 639-1; the request holds up to 10,000
// characters (the models page says 100,000: the lower is kept); mp3
// at 44.1 kHz comes by `output_format`. They do not say: a Gulf form
// of Arabic, a mark embedded in speech, or the billed figure.
import { emiratiVoiceFault }
  from "../../../tools/lib/national-dress.mjs";
import type { MarketingMediaRequest } from "@payroll/marketing/marketing";
import { charged, refuse } from "./answer";
import {
  postAudio, paidAt,
} from "./eleven-common";
import { VOICE_MODELS, VOICE_REFUSED } from "./eleven-models";
import { ELEVEN_PRICES } from "./prices-eleven";
import { priceOf } from "./prices";
import type { Failure, MediaAdapter } from "./types";

function check(r: MarketingMediaRequest, sheet: import("./sheet").Sheet):
Failure | null {
  const refused = VOICE_REFUSED[r.model];
  if (refused) return refuse(`${r.model} is not offered: ${refused}`);
  const model = VOICE_MODELS[r.model]!;
  if (r.asked.format !== "mp3") return refuse(
    "elevenlabs speech is asked as mp3 here: its page lists mp3, pcm, "
    + "opus, ulaw and alaw");
  const v = sheet.voice;
  if (!v) return refuse("a voice request names its voice, language "
    + "and form");
  const dialect = emiratiVoiceFault(sheet.prompt);
  if (dialect) return refuse(`refused: ${dialect}`);
  if (!(v.language in model.languages)) return refuse(`${r.model} is `
    + `asked for ${Object.values(model.languages).join(" or ")} only`);
  if ((v.form ?? "standard") === "gulf") return refuse(
    "elevenlabs' pages name Arabic (ar) and no Gulf form: not found");
  if (model.limit === null) return refuse(`the request limit of ${
    r.model} is not found on elevenlabs' pages: refused`);
  if (sheet.prompt.length > model.limit) return refuse(
    `elevenlabs takes ${model.limit} characters a request`);
  return null;
}

export const elevenVoice: MediaAdapter = {
  provider: "elevenlabs", table: ELEVEN_PRICES,
  makes: (r) => r.kind === "voice" && (r.model in VOICE_MODELS
    || r.model in VOICE_REFUSED),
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
      model: r.model, cost, costBasis: "by table", ...paidAt(got) } };
  },
};
