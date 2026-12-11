// The JSON body of one GPT Image 2.6 call, from a checked input. The
// field names are those of https://developers.openai.com/api/
// reference/resources/images/methods/generate and /methods/edit, read
// on 2026-12-11: a generation sends `prompt`; an edit sends the same
// plus `images` (each {image_url}), and optionally `mask` or `markup`.
// `input_fidelity` is never sent (the page says to omit it for
// gpt-image-2 and later), and `stream` and `partial_images` are not
// offered here. Unset fields are left out, so the provider's own
// default stands.
import type { CurrentInput } from "./openai-current-spec";
import type { Pic } from "./openai-edit";

export const GEN_URL = "https://api.openai.com/v1/images/generations";
export const EDIT_URL = "https://api.openai.com/v1/images/edits";

const url = (p: Pic) => ({ image_url: `data:${p.mime};base64,${p.data}` });

/** Whether this call goes to the edits endpoint. */
export const isEdit = (i: CurrentInput) => i.pictures.length > 0;

/** The body, as the string the HTTP seam sends. */
export function currentBody(i: CurrentInput): string {
  const o: Record<string, unknown> = { model: i.model, prompt: i.prompt,
    n: i.n, size: i.size, output_format: i.outputFormat };
  const set = (k: string, v: unknown) => { if (v !== undefined) o[k] = v; };
  set("quality", i.quality);
  set("background", i.background);
  set("complexity", i.complexity);
  set("moderation", i.moderation);
  set("output_compression", i.outputCompression);
  set("frame_count", i.frameCount);
  set("frame_duration_ms", i.frameDurationMs);
  set("safety_identifier", i.safetyIdentifier);
  if (i.svg) o.svg = { ...(i.svg.model ? { model: i.svg.model } : {}),
    ...(i.svg.effort ? { reasoning: { effort: i.svg.effort } } : {}) };
  if (isEdit(i)) o.images = i.pictures.map(url);
  if (i.mask) o.mask = url(i.mask);
  if (i.markup) o.markup = url(i.markup);
  return JSON.stringify(o);
}

/** The file extension of an output format. */
export const extensionOf = (f: CurrentInput["outputFormat"]) =>
  f === "jpeg" ? "jpg" : f;
