// Genjutsu on the public API: motion transfer, object swap, restyle.
// Fields from https://docs.higgsfield.ai/docs/models/genjutsu/
// (motion-transfer.md, object-swap.md, restyle.md), read on
// 2026-12-11. Each takes a public https video and public https
// pictures (upload a file first with `hfUpload`); output follows the
// source video, trimmed to 30 s. The pages give a price only as an
// approximate rate per source second, so the quote is what we plan on.
// Only the person who agreed to appear in a video may be swapped in.
import { z } from "zod";
import { errorWords, keyRefused, providerWords } from "./answer";
import { HF_API, type HfTool } from "./hf-tool-common";
import type { CallContext, Failure } from "./types";

const url = z.string().min(1).max(2083).refine((s) => {
  try { return new URL(s).protocol === "https:"; } catch { return false; }
}, "must be a public https address");
const prompt = z.string().max(10000).optional();
const resolution = z.enum(["480p", "720p", "1080p"]).default("720p");
const pics = (max: number, min: number) =>
  z.array(url).min(min).max(max);

const P = "https://docs.higgsfield.ai/docs/models/genjutsu/";
const READ = "2026-12-11";

const motion = z.object({ video_url: url, image_urls: pics(8, 1),
  prompt, resolution }).strict();
const swap = motion;
const restyle = z.object({ video_url: url, preset_id: z.uuid(),
  image_urls: pics(5, 0).default([]), prompt, resolution }).strict();

type Motion = z.infer<typeof motion>;
type Restyle = z.infer<typeof restyle>;

/** A motion from one video drives the subjects of 1 to 8 pictures. */
export const GENJUTSU_MOTION: HfTool<Motion> = {
  id: "higgsfield/genjutsu/motion-transfer/v1.0",
  name: "Genjutsu motion transfer", page: P + "motion-transfer.md",
  readAt: READ, schema: motion as unknown as HfTool<Motion>["schema"],
  body: (i) => i, noun: "film", pollMs: 5000,
};

/** One or more pictures replace an object in a source video. */
export const GENJUTSU_SWAP: HfTool<Motion> = {
  id: "higgsfield/genjutsu/object-swap/v1.0",
  name: "Genjutsu object swap", page: P + "object-swap.md",
  readAt: READ, schema: swap as unknown as HfTool<Motion>["schema"],
  body: (i) => i, noun: "film", pollMs: 5000,
};

/** A source video in one of the host's current styles (`preset_id`). */
export const GENJUTSU_RESTYLE: HfTool<Restyle> = {
  id: "higgsfield/genjutsu/restyle/v1.0",
  name: "Genjutsu restyle", page: P + "restyle.md", readAt: READ,
  schema: restyle as unknown as HfTool<Restyle>["schema"],
  body: (i) => i, noun: "film", pollMs: 5000,
};

export type RestylePreset = { id: string; name: string };

/** The styles selectable now. A read, not a paid call; a saved id that
 * is missing from this list must be picked again. */
export async function listRestylePresets(c: CallContext):
Promise<{ ok: true; presets: RestylePreset[] } | Failure> {
  let res;
  try {
    res = await c.http({ method: "GET", headers: {
      authorization: `Key ${c.key}` },
    url: `${HF_API}/models/${GENJUTSU_RESTYLE.id}/presets` });
  } catch { return providerWords("higgsfield: the style list was not "
    + "answered"); }
  if (res.status === 401) return keyRefused("higgsfield", "");
  let items: unknown;
  try { items = JSON.parse(new TextDecoder().decode(res.body)).items;
  } catch { /* not JSON */ }
  if (res.status !== 200 || !Array.isArray(items)) return providerWords(
    `higgsfield ${errorWords(res, c.key)}: no style list`);
  return { ok: true, presets: items.filter((x) => typeof x?.id === "string"
    && typeof x?.name === "string").map((x) => ({ id: x.id,
    name: x.name })) };
}
