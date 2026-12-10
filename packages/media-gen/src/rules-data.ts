// The rule table as data: per model and mode, the media, counts,
// lengths, ratios and field combinations the cookbook records. Read
// on 2026-12-10 from skills/generation-specialist/frameworks/
// higgsfield-cookbook-2.md (film models), -3.md (marketing) and -4.md
// (pre-flight list). The cookbook rests on repository files, not the
// live catalogue: where the live page differs, the live page wins.
import type { ModelRules } from "./rules-types";

const C2 = "higgsfield-cookbook-2.md";
const RATIOS_25 = ["auto", "21:9", "16:9", "4:3", "1:1", "3:4", "9:16"];
const RES_25 = ["480p", "720p", "1080p"];

export const RULES_TABLE: readonly ModelRules[] = [
  { id: "seedance_2_5", modes: {
    t2v: { images: 0, videos: 0, audios: 0, frames: "none",
      duration: { min: 4, max: 30 }, ratios: RATIOS_25,
      resolutions: RES_25, source: `${C2}: Seedance 2.5, t2v takes no media` },
    omni_reference: { imagesWithFrames: 30, frames: "both",
      duration: { min: 4, max: 30 }, ratios: RATIOS_25,
      resolutions: RES_25,
      source: `${C2}: Seedance 2.5, images plus frames at most 30` },
    video_edit: { videos: 1, images: 0, audios: 0, frames: "none",
      locked: ["duration", "ratio"], resolutions: RES_25,
      source: `${C2}: video_edit ignores duration and ratio` },
    video_extension: { videos: 1, frames: "none", locked: ["ratio"],
      needs: ["extensionMode"], duration: { min: 4, max: 30 },
      resolutions: RES_25,
      source: `${C2}: video_extension keeps the source ratio` },
  } },
  { id: "seedance_2_0", modes: {
    default: { frames: "both", duration: { min: 4, max: 15 },
      resolutions: [...RES_25, "4k"], never: [["audios", "audio-flag"]],
      source: `${C2}: Seedance 2.0, 4 to 15 seconds, audio by role` },
  } },
  { id: "kling3_0", modes: {
    default: { frames: "both", duration: { min: 3, max: 15 },
      ratios: ["16:9", "9:16", "1:1"],
      source: `${C2}: Kling 3.0, 3 to 15 s, three ratios` },
  } },
  { id: "kling3_0_turbo", modes: {
    default: { images: 1, videos: 0, audios: 0, frames: "start-only",
      resolutions: ["720p", "1080p"],
      source: `${C2}: Kling 3.0 Turbo, text or one start frame` },
  } },
  { id: "veo3_1", modes: {
    default: { images: 1, frames: "start-only",
      duration: { min: 4, max: 8, only: [4, 6, 8] },
      ratios: ["16:9", "9:16"],
      source: `${C2}: Veo 3.1, closed set of lengths and ratios` },
  } },
  { id: "wan_3_0", modes: {
    default: { frames: "both", duration: { min: 2, max: 30 },
      resolutions: RES_25, never: [["frames", "images"]],
      source: `${C2}: Wan 3.0, frames or references never both` },
  } },
  { id: "grok_video_v15", modes: {
    default: { frames: "start-only", duration: { min: 2, max: 15 },
      resolutions: RES_25, never: [["frames", "images"]],
      source: `${C2}: Grok Video 1.5, start image or references` },
  } },
  { id: "gemini_omni_flash_1_1", modes: {
    text: { images: 0, videos: 0, audios: 0, frames: "none",
      source: `${C2}: Gemini Omni Flash 1.1, text mode no media` },
    image: { frames: "both", never: [["frames", "images"]],
      source: `${C2}: Gemini Omni Flash 1.1, no frame and reference` },
    reference: { frames: "none",
      source: `${C2}: Gemini Omni Flash 1.1, reference slots only` },
    edit: { videos: 1, frames: "none", sourceMax: 30,
      source: `${C2}: Gemini Omni Flash 1.1, edit takes the source` },
  } },
];
