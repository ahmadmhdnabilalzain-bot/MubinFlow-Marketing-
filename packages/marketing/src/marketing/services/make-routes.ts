// The route table of `media_make`: for a kind of asset and a need, the
// adapter and the model, with the day and the reason of each row. It
// is data the host reads, never the agent. Pictures go to the two
// direct picture adapters; film, voice, music and effects as
// `LEDGER.md` 4bg decides. Operator-only: no client sees a row.
import type { MarketingMediaKind } from "@payroll/contract";
import list from "../../../../../org/gen-models.json";

/** One row: what it makes, with which adapter and model, and why. */
export type MakeRoute = {
  kind: "picture" | "film-from-still" | "film-from-words" | "voice"
    | "effects" | "music";
  /** The need within the kind; `any` is the row for no particular one. */
  need: string;
  provider: string; model: string;
  /** The media kind the adapter is asked for. */
  makes: MarketingMediaKind;
  /** The day the row was set, and why. */
  dated: string; reason: string;
};

const D = "2026-12-07";
const N = "2026-12-18";
const PIC = "LEDGER 4zm: the plan names one of the three picture "
  + "models and why; layered site pictures stay Nano Banana 3 (4pc)";
const FILM = "LEDGER 4pa: film is Muse Video 2.0 or Happy Wan";

/** The table as set; the host may give its own in the options. Only
 * the models of org/gen-models.json: no fallback to another model. */
export const MARKETING_MAKE_ROUTES: readonly MakeRoute[] = [
  { kind: "picture", need: "any", provider: "fal",
    model: "nano_banana_3", makes: "image", dated: N,
    reason: PIC },
  { kind: "film-from-still", need: "any", provider: "fal",
    model: "happy_wan", makes: "video", dated: N,
    reason: `${FILM}; a still is a first frame, which only Happy Wan `
      + "takes (the rule of w-gen-models)" },
  { kind: "film-from-words", need: "any", provider: "fal",
    model: "muse_video_2_0", makes: "video", dated: N,
    reason: `${FILM}; Muse is the default for a clip of words, and `
      + "a kept result or test take may name the other (5at)" },
  { kind: "film-from-still", need: "character-across-shots",
    provider: "fal", model: "muse_video_2_0", makes: "video",
    dated: N, reason: `${FILM}; takes up to 20 reference pictures` },
  { kind: "voice", need: "any", provider: "elevenlabs",
    model: "eleven_v4", makes: "voice", dated: D,
    reason: "LEDGER 4bg: voice, music and effects stay with ElevenLabs" },
  { kind: "music", need: "any", provider: "elevenlabs",
    model: "music_v2_5", makes: "music", dated: D,
    reason: "LEDGER 4bg: voice, music and effects stay with ElevenLabs" },
  { kind: "effects", need: "any", provider: "elevenlabs",
    model: "eleven_text_to_sound_v3", makes: "sound", dated: D,
    reason: "LEDGER 4bg: voice, music and effects stay with ElevenLabs" },
];

/** The row for an asset kind and need: the need's own row, else the
 * kind's `any` row, else none. */
export function marketingMakeRoute(table: readonly MakeRoute[],
  kind: string, need: string): MakeRoute | null {
  const of = table.filter((r) => r.kind === kind);
  return of.find((r) => r.need === need)
    ?? of.find((r) => r.need === "any") ?? null;
}

/** A picture's row with the model its plan names, for the plan's own
 * reason (4zm), or why not. A layered site picture is lifted apart,
 * which only Nano Banana 3 does (4pc). */
export function marketingPictureRoute(row: MakeRoute, model: string,
  need: string, why: string): MakeRoute | string {
  const allowed = list.picture.map((m) => m.id);
  if (!allowed.includes(model)) {
    return `"${model}" is not an allowed picture model: `
      + allowed.join(", ");
  }
  if (need === "site-imagery" && model !== row.model) {
    return "a site picture is made in layers, with Nano Banana 3 only";
  }
  return { ...row, model, reason: why };
}
