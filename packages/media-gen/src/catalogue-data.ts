// What each film model can do, as data. Source: the Higgsfield
// cookbook part 2 (skills/generation-specialist/frameworks/
// higgsfield-cookbook-2.md, verified 2026-12-10 from repository files,
// not the live catalogue) and its part 4. Read 2026-12-10.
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
};

const C2 = "cookbook part 2 (read 2026-12-10)";
const ST = "higgsfield study (read 2026-12-10)";
const CP = "candidate, proof pending" as const;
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
    rank: 7, source: ST },
  { id: "happy_wan_prime", name: "Happy Wan Prime", status: CP,
    can: ["text-to-video", "image-to-video", "first-last-frame",
      "references", "native-audio", "video-edit", "extend"],
    secs: { min: 2, max: 45 }, ratios: ["auto", ...R6],
    bestFor: "the higher tier of Happy Wan; prove on one shot first",
    rank: 8, source: ST },
  { id: "wan_3_0_prime", name: "Wan 3.0 Prime", status: CP,
    can: ["text-to-video", "image-to-video", "first-last-frame",
      "references", "native-audio"],
    secs: { min: 2, max: 30 },
    ratios: ["16:9", "4:3", "1:1", "3:4", "9:16", "adaptive"],
    bestFor: "text to film where no still can exist",
    rank: 9, source: ST },
  { id: "kling4_0", name: "Kling 4.0", status: CP,
    can: ["text-to-video", "image-to-video", "first-last-frame",
      "references", "video-edit"],
    secs: { min: 3, max: 30 }, ratios: [],
    bestFor: "ordered keyframes or a stored character; ratios: not found",
    rank: 10, source: ST },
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
    ratios: ["auto", "adaptive", "21:9", "16:9", "4:3", "1:1", "3:4",
      "9:16"],
    bestFor: "2K output with up to 9 references",
    rank: 12, source: ST },
];

/** Models never offered, and why (4db: no cheap models). */
export const CATALOGUE_EXCLUDED: Readonly<Record<string, string>> = {
  kling3_0_turbo: "the quick cheap pass; owner rule 4db",
  veo3_1_lite: "batch and volume tier; owner rule 4db",
  kling2_6: "older tier, one start frame only; owner rule 4db",
  wan_2_6: "stylised and cheap; owner rule 4db",
};

export const catalogueRow = (id: string) =>
  CATALOGUE.find((r) => r.id === id);
