// Higgsfield's tools: which have an adapter, which are connector only.
// Public API, read on 2026-12-11: https://docs.higgsfield.ai/docs/
// models.md (its image and video pages list 84 entries) and the
// console's catalogue https://dash.higgsfield.ai/api/v2/catalog-models/
// (46 entries). Neither lists a background remover, an upscaler, FPS
// boost, lip-sync, dubbing, stem separation or an Editing Room action;
// the only tools there are the three Genjutsu workflows. The connector
// catalogue (read-only `models_list` and `models_get`) names the rest;
// where the entry says "study", the name is from the study files
// (`docs/benchmarks/higgsfield/`, dated 2026-12-10) and was not read
// again. A connector-only tool gets no adapter and is not called.
import {
  GENJUTSU_MOTION, GENJUTSU_RESTYLE, GENJUTSU_SWAP,
} from "./hf-tool-genjutsu";

/** The tools with a typed adapter, by what they do. */
export const HF_TOOLS = {
  "genjutsu-motion-transfer": GENJUTSU_MOTION,
  "genjutsu-object-swap": GENJUTSU_SWAP,
  "genjutsu-restyle": GENJUTSU_RESTYLE,
} as const;

/** The connector's name for each tool that has an adapter above. */
export const HF_ADAPTER_CONNECTOR_NAMES:
  Record<string, keyof typeof HF_TOOLS> = {
  hf_mult_motion_control: "genjutsu-motion-transfer",
  motion_control: "genjutsu-motion-transfer",
  hf_mult_replace_object: "genjutsu-object-swap",
};

export type HfConnectorOnly = {
  /** The tool's name in the connector catalogue. */
  name: string; does: string; readAt: string;
  /** Where the name was read: the catalogue now, or the study. */
  source: "connector catalogue" | "study";
};

const NOW = "2026-12-11";
const STUDY = "2026-12-10";
const c = (name: string, does: string): HfConnectorOnly =>
  ({ name, does, readAt: NOW, source: "connector catalogue" });
const s = (name: string, does: string): HfConnectorOnly =>
  ({ name, does, readAt: STUDY, source: "study" });

/** In the connector, not on the public API: no adapter, no call. */
export const HF_CONNECTOR_ONLY: readonly HfConnectorOnly[] = [
  c("video_background_remover", "removes the background of one video"),
  c("topaz_video", "upscales to 1080p or 2160p, optional frame rates"),
  c("sync_so", "re-syncs lips in a video to an audio track"),
  c("voice_change", "replaces the voice in a video"),
  c("dubbing", "re-voices a video in another language"),
  s("image_background_remover", "removes the background of one picture"),
  s("sam_3_video", "removes a background with a mask"),
  s("topaz_image", "enlarges a picture to a width and height"),
  s("topaz_image_generative", "enlarges a picture with added detail"),
  s("bytedance_video_upscale", "upscales a video to 1080p, 2k or 4k"),
  s("FPS Boost", "adds frames (no tool slug given) to a video"),
  s("separate_stems", "splits an audio file into stems"),
  s("videoshop_edit", "Editing Room: changes part of a clip by prompt"),
  s("videoshop_relight", "Editing Room: relights a clip"),
  s("videoshop_camera_move", "Editing Room: moves the camera"),
  s("upscale_image", "enlarges a picture (engine chosen by the app)"),
  s("upscale_video", "enlarges a video (engine chosen by the app)"),
  s("outpaint_image", "extends a picture beyond its edges"),
  s("reframe", "changes the ratio of a picture or video"),
  s("remove_background", "removes the background of a picture"),
  s("create_voice", "makes a voice from confirmed audio"),
  s("search_sound_effects", "searches Higgsfield's sound effects"),
  s("download_sound_effect", "downloads one sound effect"),
  s("generate_3d", "makes a 3D model from a picture"),
  s("editing_room_get_prices", "Editing Room: the prices of its modes"),
  s("export_editing_room", "Editing Room: exports the edited video"),
  s("videoshop_genjutsu", "Editing Room: swaps an object in a clip"),
];

/** Whether the tool is connector only (so nothing may call it). */
export const isConnectorOnly = (name: string) =>
  HF_CONNECTOR_ONLY.some((t) => t.name === name);
