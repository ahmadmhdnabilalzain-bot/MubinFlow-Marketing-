// The rule table as data: per model and mode, the media, counts,
// lengths, ratios and field combinations the connector records. Only
// the two video models of org/gen-models.json (LEDGER 4pa). Read on
// 2026-12-18 from the Higgsfield connector's models_get for
// `muse_video_2_0` and `happy_wan`, and from the Happy Wan REST pages
// (docs.higgsfield.ai/docs/models/happy-wan/*). Where the live page
// differs, the live page wins.
import type { ModelRules } from "./rules-types";

const MG = "connector models_get";
const R6 = ["16:9", "9:16", "4:3", "3:4", "1:1", "21:9"];
const HW_RATIOS = ["auto", ...R6];
const HW_RES = ["480p", "720p", "1080p"];

export const RULES_TABLE: readonly ModelRules[] = [
  { id: "muse_video_2_0", modes: {
    generate: { images: 20, videos: 5, audios: 5, frames: "none",
      duration: { min: 4, max: 30 }, ratios: R6, resolutions: ["720p"],
      source: `${MG}, muse_video_2_0: 4 to 30 s, 720p, 20 pictures, `
        + "no start or end frame" },
    video_edit: { videos: 1, frames: "none", duration: { min: 4, max: 30 },
      ratios: R6, resolutions: ["720p"],
      source: `${MG}, muse_video_2_0: editing takes exactly one film` },
    video_extend: { videos: 1, frames: "none",
      duration: { min: 4, max: 30 }, ratios: R6, resolutions: ["720p"],
      source: `${MG}, muse_video_2_0: extension takes exactly one film` },
  } },
  { id: "happy_wan", modes: {
    t2v: { images: 0, videos: 0, audios: 0, frames: "none",
      duration: { min: 2, max: 45 }, ratios: HW_RATIOS,
      resolutions: HW_RES,
      source: `${MG}, happy_wan: text to video takes no media` },
    i2v: { videos: 0, audios: 0, frames: "both",
      never: [["frames", "images"]],
      duration: { min: 2, max: 45 }, ratios: HW_RATIOS,
      resolutions: HW_RES,
      source: `${MG}, happy_wan: a first frame, a last frame or both, `
        + "never with reference media" },
    omni_reference: { images: 50, videos: 10, audios: 10, frames: "none",
      duration: { min: 2, max: 45 }, ratios: HW_RATIOS,
      resolutions: HW_RES,
      source: `${MG}, happy_wan: frames cannot be combined with `
        + "reference media" },
    video_edit: { videos: 1, frames: "none", locked: ["duration"],
      resolutions: HW_RES, sourceMax: 45,
      source: `${MG}, happy_wan: editing uses the source's duration` },
    video_extend: { videos: 10, frames: "none",
      duration: { min: 2, max: 45 }, resolutions: HW_RES, sourceMax: 45,
      source: `${MG}, happy_wan: extension continues the first film` },
  } },
];
