// What `openai-image.ts` and `openai-edit.ts` lack against OpenAI's
// pages of 2026-12-11 (image-generation guide, generate and edit
// references). `openai-current-*.ts` covers the "built" rows; the
// rest are named so the lead can choose. Wording is ours.
export type Gap = { id: string; lacks: string; page: string;
  state: "built" | "not built" | "not found" };

const G = "image-generation guide";
const R = "images reference";

export const OPENAI_GAPS: readonly Gap[] = [
  { id: "quality", state: "built", page: G, lacks: "xhigh and max "
    + "quality (2.6 and 2.5); the old adapter sends only low or high" },
  { id: "complexity", state: "built", page: G, lacks: "`complexity` low, "
    + "medium or high; omitted, 2.6 plans at high, no extra fee" },
  { id: "background", state: "built", page: R, lacks: "transparent or "
    + "opaque background (png or webp only)" },
  { id: "n", state: "built", page: R, lacks: "1 to 10 pictures in a "
    + "call; the old adapter reads data[0] only" },
  { id: "formats", state: "built", page: R, lacks: "webp, gif and svg "
    + "output, and output_compression 0 to 100 for jpeg and webp" },
  { id: "gif", state: "built", page: G, lacks: "frame_count 2 to 16, "
    + "frame_duration_ms 20 to 2000; a preview needing access" },
  { id: "svg", state: "built", page: G, lacks: "svg output with svg."
    + "model and svg.reasoning.effort; n of 1; edits need raster input" },
  { id: "markup", state: "built", page: R, lacks: "a transparent png "
    + "overlay on the first picture to guide an edit; not with a mask" },
  { id: "moderation", state: "built", page: R, lacks: "`moderation` "
    + "low or auto" },
  { id: "safety", state: "built", page: G, lacks: "`safety_identifier`, "
    + "up to 128 characters, a hash and not a name or address" },
  { id: "size-url", state: "built", page: R, lacks: "an image_url is up "
    + "to 20,971,520 characters; the old check allows 50 MB of bytes" },
  { id: "gif-size", state: "built", page: G, lacks: "a gif size is auto "
    + "or WxH with edges of 16s; the pixel floor is not applied" },
  { id: "stream", state: "not built", page: R, lacks: "stream and "
    + "partial_images 0 to 3; each partial adds 100 output tokens; "
    + "needs an event-stream seam the HTTP port does not have" },
  { id: "responses", state: "not built", page: G, lacks: "the Responses "
    + "API: multi-turn edits, file ids, revised_prompt" },
  { id: "files", state: "not built", page: R, lacks: "a File API id in "
    + "place of a data URL for a picture" },
  { id: "svg-cost", state: "not found", page: G, lacks: "what an svg "
    + "costs: the reference image at the image rate plus the authoring "
    + "model's tokens, whose rate is not on these pages" },
  { id: "gif-cost", state: "not found", page: G, lacks: "what a gif "
    + "costs, and its size limits ('the model's GIF size limits')" },
  { id: "tokens", state: "not found", page: G, lacks: "output tokens "
    + "per size and quality; the page's calculator is a script, so "
    + "the host's ceiling stays" },
  { id: "arabic", state: "not found", page: G, lacks: "any statement "
    + "on Arabic or right-to-left lettering; the page says text "
    + "rendering can still struggle with placement and clarity" },
  { id: "mark", state: "not found", page: G, lacks: "any statement of "
    + "a mark (C2PA or other) in the picture" },
];
