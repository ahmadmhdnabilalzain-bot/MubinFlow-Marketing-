// One spoken part from ElevenLabs, with every body field the speech
// page names that a long or branded line needs. Read on 2026-12-10
// from https://elevenlabs.io/docs/api-reference/text-to-speech/
// convert.md (`voice_settings`, `pronunciation_dictionary_locators`
// "up to 3", `previous_text`, `next_text`, `previous_request_ids` and
// `next_request_ids` "a maximum of 3", `seed` 0 to 4294967295,
// `output_format`) and /docs/cookbooks/text-to-speech/
// request-stitching.md (the `request-id` answer header names a part;
// `character-cost` is the figure billed). The models, languages and
// limits are `eleven-models.ts`; the price is by table.
import { emiratiVoiceFault }
  from "../../../tools/lib/national-dress.mjs";
import { charged, refuse } from "./answer";
import { asAudio, elevenSend } from "./eleven-call";
import type { Chosen } from "./eleven-formats";
import { VOICE_MODELS, VOICE_REFUSED } from "./eleven-models";
import { ELEVEN_PRICES } from "./prices-eleven";
import { priceOf } from "./prices";
import { voiceSettingsBody, type VoiceSettings } from "./eleven-settings";
import type { CallContext, Failure } from "./types";

export type Locator = { id: string; versionId?: string };
export type SpeakArgs = {
  voiceId: string; text: string; model: string; language: string;
  format: Chosen; settings?: VoiceSettings; seed?: number;
  dictionaries?: Locator[]; previousText?: string; nextText?: string;
  previousRequestIds?: string[]; nextRequestIds?: string[];
};
export type Spoken = { ok: true; bytes: Uint8Array; cost: number;
  requestId?: string; characters: number };

/** What would be refused before anything is sent. */
export function checkSpeak(a: SpeakArgs): Failure | null {
  const gone = VOICE_REFUSED[a.model];
  if (gone) return refuse(`${a.model} is not offered: ${gone}`);
  const m = VOICE_MODELS[a.model];
  if (!m) return refuse(`${a.model} is not a speech model offered`);
  if (m.limit === null) return refuse(`the request limit of ${a.model}`
    + " is not found on elevenlabs' pages: refused");
  if (!a.voiceId) return refuse("a spoken line names its voice");
  const dialect = emiratiVoiceFault(a.text);
  if (dialect) return refuse(`refused: ${dialect}`);
  if (!(a.language in m.languages)) return refuse(`${a.model} is asked `
    + `for ${Object.values(m.languages).join(" or ")} only`);
  if (a.text.length === 0 || a.text.length > m.limit) return refuse(
    `elevenlabs takes 1 to ${m.limit} characters a request`);
  if ((a.dictionaries?.length ?? 0) > 3) return refuse(
    "a request takes up to 3 pronunciation dictionaries");
  if ((a.previousRequestIds?.length ?? 0) > 3
    || (a.nextRequestIds?.length ?? 0) > 3) return refuse(
    "a request names at most 3 earlier or later request ids");
  if (a.seed !== undefined && !(Number.isInteger(a.seed)
    && a.seed >= 0 && a.seed <= 4_294_967_295)) return refuse(
    "a seed is a whole number from 0 to 4294967295");
  return null;
}

function body(a: SpeakArgs, vs: Record<string, number | boolean>) {
  const d = a.dictionaries?.map((l) => ({ pronunciation_dictionary_id:
    l.id, ...(l.versionId ? { version_id: l.versionId } : {}) }));
  return { text: a.text, model_id: a.model, language_code: a.language,
    ...(Object.keys(vs).length ? { voice_settings: vs } : {}),
    ...(d?.length ? { pronunciation_dictionary_locators: d } : {}),
    ...(a.seed === undefined ? {} : { seed: a.seed }),
    ...(a.previousText ? { previous_text: a.previousText } : {}),
    ...(a.nextText ? { next_text: a.nextText } : {}),
    ...(a.previousRequestIds?.length
      ? { previous_request_ids: a.previousRequestIds } : {}),
    ...(a.nextRequestIds?.length
      ? { next_request_ids: a.nextRequestIds } : {}) };
}

/** Makes one part. */
export async function speakPart(c: CallContext, a: SpeakArgs):
Promise<Spoken | Failure> {
  const bad = checkSpeak(a);
  if (bad) return bad;
  const vs = voiceSettingsBody(a.settings ?? {});
  if (!vs.ok) return vs;
  const got = await elevenSend(c, { method: "POST", json: body(a, vs.body),
    path: `/v1/text-to-speech/${encodeURIComponent(a.voiceId)}`
      + `?output_format=${a.format.format}` });
  if (!got.ok) return got;
  const cost = priceOf(ELEVEN_PRICES, a.model, a.text.length);
  const notAudio = asAudio(got.res);
  if (notAudio) return notAudio;
  if (got.res.body.length === 0) return charged(
    "elevenlabs: the answer held no audio", cost, "by table");
  const requestId = got.res.headers["request-id"];
  return { ok: true, bytes: got.res.body, cost,
    characters: a.text.length, ...(requestId ? { requestId } : {}) };
}
