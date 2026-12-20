// What each film model can do, as data. Only the two models of
// org/gen-models.json (LEDGER 4pa): Muse Video 2.0 and Happy Wan. Facts
// from the Higgsfield connector's models_get, read 2026-12-18. Rank is
// the cheaper per second first, so a shot that needs a start or end
// frame, 1080p or more than 30 s falls to Happy Wan by capability.

export type Capability =
  | "text-to-video" | "image-to-video" | "first-last-frame"
  | "references" | "native-audio" | "video-edit" | "extend"
  | "motion-transfer" | "multi-shot" | "lip-sync" | "1080p";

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
  /** Where each gated flag in `can` comes from and what proves it. */
  proofs?: Partial<Record<Capability, FlagProof>>;
};

/** A claim about a model's skill: the maker's page and a repo file. */
export type FlagProof = { source: string; proof: string };

/** Flags that need a source and a proof file before a row may claim
 * them. lip-sync waits for a passing mouth-sync check (va-sync-check). */
export const GATED_FLAGS: readonly Capability[] =
  ["multi-shot", "motion-transfer", "lip-sync"];

/** Reasons a row may not claim its gated flags; empty when sound. */
export const flagProblems = (r: CatalogueRow): string[] =>
  GATED_FLAGS.filter((f) => r.can.includes(f)).flatMap((f) => {
    const p = r.proofs?.[f];
    if (!p?.source?.startsWith("https://"))
      return [`${r.id}: ${f} has no source page`];
    return p.proof ? [] : [`${r.id}: ${f} has no proof file`];
  });

const CON = "Higgsfield connector models_get (read 2026-12-18)";
const FAL = "https://fal.ai/models/alibaba/happy-wan/";
const R6 = ["21:9", "16:9", "4:3", "1:1", "3:4", "9:16"];

export const CATALOGUE: readonly CatalogueRow[] = [
  { id: "muse_video_2_0", name: "Muse Video 2.0",
    can: ["text-to-video", "references", "native-audio", "video-edit",
      "extend"],
    secs: { min: 4, max: 30 }, ratios: R6,
    bestFor: "live action, UGC and cinematic work at 720p; the cheaper "
      + "per second",
    refs: { pics: 20, videos: 5, audios: 5 },
    note: "720p only; no start or end frame; served by the connector, "
      + "not by the REST catalogue (read 2026-12-18)",
    rank: 1, source: CON },
  { id: "happy_wan", name: "Happy Wan",
    can: ["text-to-video", "image-to-video", "first-last-frame",
      "references", "native-audio", "video-edit", "extend", "1080p",
      "multi-shot", "motion-transfer"],
    proofs: {
      "multi-shot": { source: FAL + "reference-to-video/examples"
        + " (read 2026-12-20)",
        proof: "docs/plan/cap-map/video-a.md" },
      "motion-transfer": { source: FAL + "edit-video"
        + " (reference_video_urls, read 2026-12-18)",
        proof: "lab/cap-map/video-a/plan-proof.out.json" },
    },
    secs: { min: 2, max: 45 }, ratios: ["auto", ...R6],
    bestFor: "start or end frames, 1080p, or a clip over 30 s",
    refs: { pics: 50, videos: 10, audios: 10 },
    note: "USD a second: 480p 0.05, 720p 0.10, 1080p 0.20 (estimate "
      + "endpoint, read 2026-12-18)",
    rank: 2, source: CON },
];

export const catalogueRow = (id: string) =>
  CATALOGUE.find((r) => r.id === id);
