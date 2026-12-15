// The route table of `media_make`: for a kind of asset and a need, the
// adapter and the model, with the day and the reason of each row. It
// is data the host reads, never the agent. Pictures go to the two
// direct picture adapters; film, voice, music and effects as
// `LEDGER.md` 4bg decides. Operator-only: no client sees a row.
import type { MarketingMediaKind } from "@payroll/contract";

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
  /** Used only when the adapter above is not connected (LEDGER 4jk). */
  fallback?: { provider: string; model: string };
};

const D = "2026-12-07";
const FILM = "LEDGER 4bg: film goes through Higgsfield's interface";

/** The table as set; the host may give its own in the options. */
export const MARKETING_MAKE_ROUTES: readonly MakeRoute[] = [
  { kind: "picture", need: "any", provider: "openai",
    model: "gpt-image-2.6-sunburst", makes: "image", dated: D,
    reason: "LEDGER 4bg: pictures go to the makers' own interfaces" },
  { kind: "picture", need: "people", provider: "google",
    model: "gemini-nano-banana-3", makes: "image", dated: "2026-12-15",
    reason: "LEDGER 4bg, 4jj: the latest Nano Banana, for people" },
  // Site pictures (LEDGER 4jk): GPT Image 2.6, as the `any` row; the
  // studio's own worker (engines/gpu-studio) only as the fallback,
  // when the adapter above is not connected. With people, a plan uses
  // need "people".
  { kind: "picture", need: "site-imagery", provider: "openai",
    model: "gpt-image-2.6-sunburst", makes: "image", dated: "2026-12-15",
    reason: "LEDGER 4jk: site pictures on the best current model",
    fallback: { provider: "runpod", model: "z-image-turbo" } },
  { kind: "film-from-still", need: "any", provider: "higgsfield",
    model: "bytedance/seedance-2.5/image-to-video", makes: "video",
    dated: D, reason: `${FILM}; first on the image-to-film board` },
  { kind: "film-from-words", need: "any", provider: "higgsfield",
    model: "bytedance/seedance-2.5/text-to-video", makes: "video",
    dated: D, reason: `${FILM}; a text-to-film model it serves` },
  { kind: "film-from-still", need: "character-across-shots",
    provider: "higgsfield",
    model: "bytedance/seedance-2.5/reference-to-video", makes: "video",
    dated: D, reason: `${FILM}; takes reference pictures` },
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
