// Veo 3.1 as Google's pages state it on 2026-12-11. Read from
// https://ai.google.dev/gemini-api/docs/video, which says the Veo 3.1
// Preview models (`veo-3.1-generate-preview`, `-fast-` and `-lite-`)
// in the Gemini API were shut down on 22 October 2026 and points to
// Gemini Omni Flash, and from https://docs.cloud.google.com/gemini/
// platform/models/veo/3-1-generate, which lists the GA models on the
// Gemini platform (Google Cloud), not on the Gemini API key route.
// So no Veo call can be made with the Google key this package holds:
// this file holds the facts, a check of a request against them, and a
// refusal in plain words. It makes no call. The platform page says:
// pay-as-you-go is "not supported" (provisioned throughput or fixed
// quota only), region us-central1, prompt language English only.
// Not found: the platform request fields and the unit of "1 count".
import { refuse } from "./answer";
import type { Failure } from "./types";

export type VeoId = "veo-3.1-generate-001" | "veo-3.1-fast-generate-001"
  | "veo-3.1-lite-generate-001";

/** One model's limits, from the platform page. */
export type VeoFacts = {
  seconds: readonly number[]; ratios: readonly string[];
  outputs: readonly string[]; references: boolean; stage: string;
};

export const VEO_FACTS: Record<VeoId, VeoFacts> = {
  "veo-3.1-generate-001": { seconds: [4, 6, 8],
    ratios: ["16:9", "9:16"], outputs: ["720p", "1080p", "4k"],
    references: true, stage: "GA, released 2025-11-17" },
  "veo-3.1-fast-generate-001": { seconds: [4, 6, 8],
    ratios: ["16:9", "9:16"], outputs: ["720p", "1080p"],
    references: true, stage: "GA, released 2025-11-17" },
  "veo-3.1-lite-generate-001": { seconds: [4, 6, 8],
    ratios: ["16:9", "9:16"], outputs: ["720p", "1080p"],
    references: false, stage: "Preview, released 2026-04-02" },
};

export type VeoAsk = {
  model: string; seconds: number; ratio: string; output: string;
  references?: number;
};

const OMNI = "gemini-omni-1.2-flash, which this package already makes";

/** Checks a Veo request against the page, then refuses it: the route
 * is not open to this package. The words say why, in order. */
export function veoRefusal(a: VeoAsk): Failure {
  if (a.model.endsWith("-preview")) return refuse(`${a.model} was shut `
    + `down in the Gemini API on 22 October 2026: use ${OMNI}`);
  const f = VEO_FACTS[a.model as VeoId];
  if (!f) return refuse(`google's page lists no model ${a.model}`);
  if (!f.seconds.includes(a.seconds)) return refuse(
    "veo 3.1 makes film of 4, 6 or 8 seconds");
  if (!f.ratios.includes(a.ratio)) return refuse(
    "veo 3.1 makes 16:9 and 9:16 film only");
  if (!f.outputs.includes(a.output)) return refuse(
    `${a.model} makes ${f.outputs.join(", ")} output only`);
  if (a.references && !f.references) return refuse(
    `${a.model} takes no reference pictures`);
  if (a.references && a.seconds !== 8) return refuse(
    "a film from reference pictures is 8 seconds");
  return refuse("veo 3.1 now runs on Google's cloud platform, which "
    + `needs a cloud account this package does not hold: use ${OMNI}`);
}
