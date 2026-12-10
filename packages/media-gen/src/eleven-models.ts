// The ElevenLabs models the adapters name outright, as data, each with
// the page it was read from and the day. Read again on 2026-12-06 from
// https://elevenlabs.io/docs/overview/models.md, /docs/api-reference/
// music/compose.md, /docs/api-reference/text-to-sound-effects/
// convert.md, /docs/overview/capabilities/{music,sound-effects}.md and
// https://elevenlabs.io/pricing/api. No adapter relies on a default
// model: the pages name defaults that are to be removed (`music_v1`,
// `eleven_text_to_sound_v2`), so a request names its model and the
// body always carries `model_id`.
export const ELEVEN_READ_ON = "2026-12-06";
const D = "https://elevenlabs.io/docs/";

/** What a speech model takes. `limit` is the most characters a request
 * may hold where the pages give it (null: not found, so refused);
 * `languages` are the codes the sheet may ask for, each with the
 * words the models page uses for it. A Gulf form is named on no page. */
export const VOICE_MODELS: Record<string, { limit: number | null;
  languages: Record<string, string>; page: string }> = {
  eleven_v4: { limit: 10_000, page: `${D}overview/models`,
    languages: { en: "English (en)", ar: "Arabic (ar)",
      hi: "Hindi (hi)", ur: "Urdu (ur)" } },
  eleven_v4_turbo: { limit: null, page: `${D}overview/models`,
    languages: { en: "English (en)", ar: "Arabic (ar)" } },
};

/** Speech models the pages name that the adapter does not offer, with
 * why. The models page lists "Arabic (Saudi Arabia, UAE)" for the
 * multilingual v2 models, and the speech page says `language_code` is
 * not supported on them: a language could not be enforced. */
export const VOICE_REFUSED: Record<string, string> = {
  eleven_multilingual_v2: "its page lists Arabic (Saudi Arabia, UAE) "
    + "and says language_code is not supported on it, so a request "
    + "could not name a language",
};

/** Music models offered, and the ones the pages say are to go. */
export const MUSIC_MODELS = ["music_v2_5", "music_v2"];
export const MUSIC_GONE: Record<string, string> = {
  music_v1: "ElevenLabs says it is deprecated and will be removed on "
    + "2027-01-31 (https://elevenlabs.io/docs/overview/capabilities/"
    + "music.md)",
};

/** Sound effect models offered, and the ones the pages say are to go. */
export const SOUND_MODELS = ["eleven_text_to_sound_v3"];
export const SOUND_GONE: Record<string, string> = {
  eleven_text_to_sound_v2: "ElevenLabs says it is the default, is "
    + "deprecated and will be removed on 2027-03-01 (https://"
    + "elevenlabs.io/docs/overview/capabilities/sound-effects.md)",
};
