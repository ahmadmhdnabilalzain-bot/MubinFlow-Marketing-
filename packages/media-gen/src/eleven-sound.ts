// Sound effects from ElevenLabs (`eleven_text_to_sound_v3`). Written
// from https://elevenlabs.io/docs/api-reference/text-to-sound-effects/
// convert.md, /docs/overview/capabilities/sound-effects.md, /docs/
// overview/models.md and /pricing/api, read on 2026-12-06. The pages
// say: `text`, `loop` (a smooth loop), `duration_seconds` (the API
// page: 0.5 to 30; the capabilities page: 0.1 to 30: the stricter is
// kept), `model_id` with a default (`eleven_text_to_sound_v2`) that is
// to be removed on 2027-03-01, so the model is always named; USD 0.12
// a minute. They do not say: whether a part minute is billed whole
// (the estimate assumes it is), a billed figure in an answer, a mark
// in the audio, or whether `loop` works on every model.
import type { MarketingMediaRequest } from "@payroll/marketing/marketing";
import { charged, refuse } from "./answer";
import { postAudio } from "./eleven-common";
import { SOUND_GONE, SOUND_MODELS } from "./eleven-models";
import { priceOf } from "./prices";
import { ELEVEN_PRICES } from "./prices-eleven";
import type { Failure, MediaAdapter } from "./types";

function check(r: MarketingMediaRequest, sheet: import("./sheet").Sheet):
{ seconds: number } | Failure {
  const gone = SOUND_GONE[r.model];
  if (gone) return refuse(`${r.model}: ${gone}; name ${SOUND_MODELS[0]}`);
  const len = r.asked.lengthSeconds;
  if (r.asked.format !== "mp3") return refuse("elevenlabs sound effects "
    + "are asked as mp3 here");
  if (!len) return refuse("a sound effect is asked with its length in "
    + "seconds: left unset, the provider guesses and the cost is unknown");
  if (len < 0.5 || len > 30) return refuse("elevenlabs sound effects "
    + "are 0.5 to 30 seconds (its capabilities page says 0.1: the API "
    + "page's 0.5 is kept)");
  if (sheet.seed !== undefined) return refuse("the sound effect page "
    + "lists no seed");
  return { seconds: len };
}

const cost = () => priceOf(ELEVEN_PRICES, "eleven_text_to_sound_v3", 1);

export const elevenSound: MediaAdapter = {
  provider: "elevenlabs", table: ELEVEN_PRICES,
  makes: (r) => r.kind === "sound" && (SOUND_MODELS.includes(r.model)
    || r.model in SOUND_GONE),
  estimate(r, sheet) {
    const c = check(r, sheet);
    return "seconds" in c ? { ok: true, estimate: cost() } : c;
  },
  async generate(c, r, sheet) {
    const k = check(r, sheet);
    if (!("seconds" in k)) return k;
    const got = await postAudio(c,
      "/v1/sound-generation?output_format=mp3_44100_128",
      { text: sheet.prompt, duration_seconds: k.seconds,
        model_id: r.model, ...(sheet.loop ? { loop: true } : {}) });
    if (!got.ok) return got;
    if (got.bytes.length === 0) return charged(
      "elevenlabs: the answer held no audio", cost(), "by table");
    return { ok: true, made: { bytes: got.bytes, extension: "mp3",
      model: r.model, cost: cost(), costBasis: "by table" } };
  },
};
