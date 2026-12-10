// Plans a spoken script as clips a lip-sync model can hold, and
// refuses what it cannot. Speech longer than the clip limit is not
// stretched: it is planned as shots, the face speaking in some and a
// cut-away (product, place, hands, back of the head) under the voice
// in the others. Pure planning: no call is made.
import { lipsyncModel } from "./lipsync-models";

export type Language = "ar" | "en";

/** Words a second of calm speech; Arabic Gulf runs 2.5 to 3, so the
 * slower end is used (the playbook says 20 words fill 7 to 8 s). */
const WORDS_PER_SECOND: Record<Language, number> = { ar: 2.6, en: 2.8 };
const PAUSE_SECONDS = 0.5; // half a second of silence at each end

export function words(text: string): string[] {
  return text.split(/\s+/).filter((w) => w.length > 0);
}

export function speechSeconds(text: string, lang: Language): number {
  return words(text).length / WORDS_PER_SECOND[lang];
}

export type Shot = {
  index: number;
  kind: "face" | "cutaway";
  text: string;
  seconds: number;
};

export type Plan = { ok: true; shots: Shot[]; faceSeconds: number }
  | { ok: false; reason: string };

/** Split at sentence ends (full stop, question mark, Arabic marks)
 * so no clip cuts a word or a figure in half. */
export function sentences(text: string): string[] {
  return text.split(/(?<=[.!?؟۔…])\s+/).map((s) => s.trim())
    .filter((s) => s.length > 0);
}

export function planSpeech(script: string, lang: Language,
  modelId: string, opts: { cutawayEvery?: number } = {}): Plan {
  const model = lipsyncModel(modelId);
  if (!model) return { ok: false, reason: `${modelId} is not a known model` };
  if (model.holdsSeconds === null) return { ok: false, reason:
    `${model.name}: the longest clip it holds is not found, refused` };
  const room = model.holdsSeconds - 2 * PAUSE_SECONDS;
  const groups: string[] = [];
  for (const s of sentences(script)) {
    if (speechSeconds(s, lang) > room) return { ok: false, reason:
      `one sentence takes ${speechSeconds(s, lang).toFixed(1)} s but `
      + `${model.name} holds ${room} s of speech: cut the sentence` };
    const last = groups.length - 1;
    if (last >= 0 && speechSeconds(`${groups[last]} ${s}`, lang) <= room) {
      groups[last] = `${groups[last]} ${s}`;
    } else groups.push(s);
  }
  if (groups.length === 0) return { ok: false, reason: "the script is empty" };
  return build(groups, lang, opts.cutawayEvery ?? 2);
}

function build(groups: string[], lang: Language, every: number): Plan {
  const shots: Shot[] = groups.map((text, i) => ({ index: i,
    kind: every > 0 && i % every === every - 1 ? "cutaway" : "face",
    text, seconds: speechSeconds(text, lang) + 2 * PAUSE_SECONDS }));
  const faceSeconds = shots.filter((s) => s.kind === "face")
    .reduce((n, s) => n + s.seconds, 0);
  return { ok: true, shots, faceSeconds };
}

/** Refuse one clip longer than the model holds. */
export function checkClip(text: string, lang: Language, modelId: string):
{ ok: true } | { ok: false; reason: string } {
  const model = lipsyncModel(modelId);
  if (!model || model.holdsSeconds === null) return { ok: false, reason:
    `${modelId}: no known clip limit, refused` };
  const need = speechSeconds(text, lang) + 2 * PAUSE_SECONDS;
  return need > model.holdsSeconds ? { ok: false, reason:
    `${need.toFixed(1)} s is over the ${model.holdsSeconds} s ${model.name}`
    + " holds: plan cut-away shots" } : { ok: true };
}

/** Price of the lip-sync step for the face shots, USD, null if the
 * model has no quoted price. Voice is priced by its own adapter. */
export function lipsyncCost(plan: Extract<Plan, { ok: true }>,
  modelId: string, attempts = 2): number | null {
  const price = lipsyncModel(modelId)?.usdPerSecond;
  return price == null ? null
    : Math.round(price * plan.faceSeconds * attempts * 100) / 100;
}
