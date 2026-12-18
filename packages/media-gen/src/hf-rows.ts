// Higgsfield REST rows for the one video model served there: Happy
// Wan (LEDGER 4pa). Fields read on 2026-12-18 from the pages
// https://docs.higgsfield.ai/docs/models/happy-wan/*.md (text-to-
// video, image-to-video, reference-to-video). Muse Video 2.0 has no
// row: api.higgsfield.ai/models (118 rows) does not list it and the
// estimate endpoint answers model_not_found for every name tried; it
// is reached through the connector only (see hf-muse.ts).
// Editing and extending need a source film, which a request sheet
// cannot carry, so those two endpoints are not rows.
import type { HfModel } from "./hf-types";

const P = "https://docs.higgsfield.ai/docs/models/happy-wan/";
const RATIOS = ["auto", "21:9", "16:9", "4:3", "1:1", "3:4", "9:16"];
const RES = ["480p", "720p", "1080p"];

export const HF_MODELS: readonly HfModel[] = [
  { id: "alibaba/happy-wan/text-to-video",
    name: "Happy Wan: Text to video", kind: "film-words",
    page: P + "text-to-video.md", f: { prompt: "prompt", secs: "duration",
      res: "resolution", ratio: "aspect_ratio", sound: "generate_audio" },
    res: RES, ratios: RATIOS, secs: [2, 45], snd: "param", pics: 0,
    videos: 0, audios: 0 },
  { id: "alibaba/happy-wan/image-to-video",
    name: "Happy Wan: Image to video", kind: "film-frames",
    page: P + "image-to-video.md", f: { prompt: "prompt", secs: "duration",
      res: "resolution", ratio: "aspect_ratio", sound: "generate_audio",
      first: "image_url", last: "end_image_url" },
    res: RES, ratios: RATIOS, secs: [2, 45], snd: "param", pics: 0,
    videos: 0, audios: 0 },
  { id: "alibaba/happy-wan/reference-to-video",
    name: "Happy Wan: Reference to video", kind: "film-refs",
    page: P + "reference-to-video.md", f: { prompt: "prompt",
      secs: "duration", res: "resolution", ratio: "aspect_ratio",
      sound: "generate_audio", pics: "image_urls" },
    res: RES, ratios: RATIOS, secs: [2, 45], snd: "param", pics: 50,
    videos: 10, audios: 10 },
];

const BY_ID = new Map(HF_MODELS.map((m) => [m.id, m]));
export const hfModel = (id: string): HfModel | undefined => BY_ID.get(id);
export const isPicture = (m: HfModel) =>
  m.kind === "picture" || m.kind === "picture-edit";

/** The endpoint a Happy Wan sheet goes to, by its references: none is
 * text to video; a first or last frame is image to video; other
 * references are reference to video. Frames and references never mix
 * (the connector's description: "cannot be combined"). */
export function happyWanEndpoint(roles: readonly (string | undefined)[]):
{ ok: true; id: string } | { ok: false; message: string } {
  const frames = roles.filter((r) => r === "first-frame"
    || r === "last-frame").length;
  const refs = roles.length - frames;
  if (frames > 0 && refs > 0) return { ok: false, message: "happy wan: "
    + "a first or last frame cannot be combined with reference pictures" };
  const id = frames > 0 ? "alibaba/happy-wan/image-to-video"
    : refs > 0 ? "alibaba/happy-wan/reference-to-video"
      : "alibaba/happy-wan/text-to-video";
  return { ok: true, id };
}
