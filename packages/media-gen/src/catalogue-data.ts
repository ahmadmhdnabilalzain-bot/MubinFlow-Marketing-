// What each film model can do, as data. Source: the Higgsfield
// cookbook part 2 (skills/generation-specialist/frameworks/
// higgsfield-cookbook-2.md, verified 2026-12-10 from repository files,
// not the live catalogue) and its part 4. Read 2026-12-10.
// Round 11 (CD1) corrections come from the maker studies in
// `docs/benchmarks/makers/video-*.md` and `higgsfield/happy-wan-api.md`
// (read 2026-12-11): Kling 4.0 limits, MiniMax H3 limits, Veo 3.1's
// route, and FLUX video sizes. No row lists 2.39:1: no maker page offers it.
// Rows marked "candidate, proof pending" (round 8) come from the study
// files `docs/benchmarks/higgsfield/video-*.md`, read 2026-12-10; they
// rank after every proven row. Owner rule
// 4db: only the best model for each job; cheap tiers are listed in
// CATALOGUE_EXCLUDED with the reason and never offered.
export type Capability =
  | "text-to-video" | "image-to-video" | "first-last-frame"
  | "references" | "native-audio" | "video-edit" | "extend"
  | "motion-transfer" | "multi-shot" | "lip-sync";

export type CatalogueRow = {
  id: string;
  name: string;
  can: readonly Capability[];
  /** Allowed lengths in seconds: a range, or a closed list. */
  secs: { min: number; max: number } | { list: readonly number[] };
  ratios: readonly string[];
  /** Best at, in the cookbook's words, and the job it is picked for. */
  bestFor: string;
  /** Standing order for the job it leads: lower is tried first. */
  rank: number;
  source: string;
  /** Set on a row nobody has proved: it is never a default (4di). */
  status?: "candidate, proof pending";
  /** Most reference inputs the maker page allows, where it states one. */
  refs?: { pics?: number; videos?: number; audios?: number;
    voices?: number };
  /** Prompt length caps in characters, as the maker states them. */
  promptChars?: { english: number; other?: number };
  /** A fact the row's reader needs and no field holds. */
  note?: string;
};

const C2 = "cookbook part 2 (read 2026-12-10)";
const ST = "higgsfield study (read 2026-12-10)";
const CP = "candidate, proof pending" as const;
const MK = "maker studies (read 2026-12-11)";
const R6 = ["21:9", "16:9", "4:3", "1:1", "3:4", "9:16"];

export const CATALOGUE: readonly CatalogueRow[] = [
  { id: "seedance_2_5", name: "Seedance 2.5",
    can: ["text-to-video", "image-to-video", "first-last-frame",
      "references", "native-audio", "video-edit", "extend",
      "multi-shot", "lip-sync"],
    secs: { min: 4, max: 30 },
    ratios: ["21:9", "16:9", "4:3", "1:1", "3:4", "9:16"],
    bestFor: "the default film model: held identity, edits, extension",
    rank: 1, source: C2 },
  { id: "seedance_2_0", name: "Seedance 2.0",
    can: ["text-to-video", "image-to-video", "references",
      "native-audio", "lip-sync"],
    secs: { min: 4, max: 15 },
    ratios: ["21:9", "16:9", "4:3", "1:1", "3:4", "9:16"],
    bestFor: "native 4K in standard mode when the brief asks for it",
    rank: 2, source: C2 },
  { id: "kling3_0", name: "Kling 3.0",
    can: ["text-to-video", "image-to-video", "first-last-frame",
      "native-audio", "multi-shot"],
    secs: { min: 3, max: 15 }, ratios: ["16:9", "9:16", "1:1"],
    bestFor: "a person in focus and held identity",
    rank: 3, source: C2 },
  { id: "kling3_0_motion_control", name: "Kling 3.0 Motion Control",
    can: ["motion-transfer"], secs: { min: 3, max: 30 },
    ratios: ["16:9", "9:16", "1:1"],
    bestFor: "moving a reference performance onto a character",
    rank: 1, source: C2 },
  { id: "veo3_1", name: "Veo 3.1",
    can: ["text-to-video", "image-to-video", "native-audio"],
    secs: { list: [4, 6, 8] }, ratios: ["16:9", "9:16"],
    bestFor: "natural environments and stable realism",
    note: "Google shut Veo 3.1 on the Gemini API on 2026-10-22; it is "
      + "reached through Higgsfield here, or Google Cloud (not built)",
    rank: 2, source: C2 },
  { id: "wan_3_0", name: "Wan 3.0",
    can: ["text-to-video", "image-to-video", "first-last-frame",
      "references", "native-audio"],
    secs: { min: 2, max: 30 }, ratios: ["16:9", "9:16", "1:1"],
    bestFor: "text to film leader; frames or references, never both",
    rank: 4, source: C2 },
  { id: "grok_video_v15", name: "Grok Video 1.5",
    can: ["image-to-video"], secs: { min: 2, max: 15 },
    ratios: ["16:9", "9:16", "1:1"],
    bestFor: "bold stylised motion from one start image",
    rank: 5, source: C2 },
  { id: "cinematic_studio_video_4_0", name: "Cinema Studio 4.0",
    can: ["text-to-video", "image-to-video", "first-last-frame",
      "references", "native-audio", "video-edit", "extend"],
    secs: { min: 4, max: 30 }, ratios: ["16:9", "9:16", "1:1"],
    bestFor: "only when the client or Director names it",
    rank: 6, source: C2 },
  { id: "happy_wan", name: "Happy Wan", status: CP,
    can: ["text-to-video", "image-to-video", "first-last-frame",
      "references", "native-audio", "video-edit", "extend"],
    secs: { min: 2, max: 45 }, ratios: ["auto", ...R6],
    bestFor: "no held real product, or a sequence over 30 s in one pass",
    refs: { pics: 50, videos: 10, audios: 10 },
    note: "maker rate USD a second: 480P 0.05, 720P 0.10, 1080P 0.20; "
      + "the Higgsfield rate for a size: not found; REST body names "
      + "unconfirmed, so the adapter still refuses it",
    rank: 7, source: ST },
  { id: "happy_wan_prime", name: "Happy Wan Prime", status: CP,
    can: ["text-to-video", "image-to-video", "first-last-frame",
      "references", "native-audio", "video-edit", "extend"],
    secs: { min: 2, max: 45 }, ratios: ["auto", ...R6],
    bestFor: "the higher tier of Happy Wan; prove on one shot first",
    refs: { pics: 50, videos: 10, audios: 10 },
    note: "maker rate USD a second: 480P 0.068, 720P 0.14, 1080P 0.28; "
      + "the Higgsfield rate for a size: not found; REST body names "
      + "unconfirmed, so the adapter still refuses it",
    rank: 8, source: ST },
  { id: "wan_3_0_prime", name: "Wan 3.0 Prime", status: CP,
    can: ["text-to-video", "image-to-video", "first-last-frame",
      "references", "native-audio"],
    secs: { min: 2, max: 30 },
    ratios: ["adaptive", ...R6],
    bestFor: "text to film where no still can exist",
    rank: 9, source: ST },
  { id: "kling4_0", name: "Kling 4.0", status: CP,
    can: ["text-to-video", "image-to-video", "first-last-frame",
      "references", "video-edit"],
    secs: { min: 3, max: 30 },
    ratios: ["21:9", "16:9", "9:16", "1:1", "4:3", "3:4", "adaptive"],
    bestFor: "ordered keyframes or a stored character, up to 4K",
    refs: { pics: 10, videos: 5, voices: 3 },
    promptChars: { english: 26_000, other: 11_000 },
    note: "maker page (Kling, read 2026-12-11); a ratio or length set in "
      + "the field beats one written in the prompt",
    rank: 10, source: MK },
  { id: "magi_2", name: "MAGI-2", status: CP,
    can: ["text-to-video", "first-last-frame", "references",
      "native-audio"],
    secs: { min: 4, max: 30 }, ratios: R6,
    bestFor: "a repeatable 1080p result (seed); contact sales to use",
    rank: 11, source: ST },
  { id: "minimax_h3", name: "MiniMax H3", status: CP,
    can: ["text-to-video", "image-to-video", "first-last-frame",
      "references"],
    secs: { min: 5, max: 15 },
    ratios: ["adaptive", ...R6],
    bestFor: "2K output with up to 9 reference images",
    refs: { pics: 9, videos: 3, audios: 3 },
    note: "Higgsfield's page gives 5 to 15 s; MiniMax gives 4 to 15 s "
      + "(Max tiers 5 to 15). Text to video needs a real ratio, not "
      + "adaptive. Maker prices by tier: prices-hf-new.ts",
    rank: 12, source: MK },
];

/** Models never offered, and why (4db: no cheap models). */
export const CATALOGUE_EXCLUDED: Readonly<Record<string, string>> = {
  kling3_0_turbo: "the quick cheap pass; owner rule 4db",
  veo3_1_lite: "batch and volume tier; owner rule 4db",
  kling2_6: "older tier, one start frame only; owner rule 4db",
  wan_2_6: "stylised and cheap; owner rule 4db",
  minimax_h3_lite: "the cheap tier of H3; owner rule 4db",
  minimax_h3_highspeed: "the quick tier of H3; owner rule 4db",
  minimax_h3_max_turbo: "the quick tier of H3 Max; owner rule 4db",
  minimax_h3_nc: "the cheapest tier of H3; owner rule 4db",
};

/** FLUX 3 Video sizes (docs.bfl.ml, read 2026-12-11). Sizes are set by
 * pixel count and are multiples of 32, so the 16:9 frames are 1088 high
 * and 2176 high: crop for an exact 1080 or 2160. Not served by
 * Higgsfield (its page says 720p to 4k: not BFL's words), so it is not
 * a catalogue row. */
export const FLUX_VIDEO_SIZES = {
  tiers: ["hd", "fhd", "qhd", "uhd"],
  default: "hd",
  frame16x9: { fhd: "1920x1088", uhd: "3840x2176" },
  secs: { min: 5, max: 20, continuation: { min: 5, max: 15 } },
  ratios: ["21:9", "2:1", "16:9", "4:3", "1:1", "3:4", "9:16", "9:21"],
  draftTier: "hd",
} as const;

export const catalogueRow = (id: string) =>
  CATALOGUE.find((r) => r.id === id);
