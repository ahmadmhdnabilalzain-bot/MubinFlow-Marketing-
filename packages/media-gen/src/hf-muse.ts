// Muse Video 2.0 (Meta) as a typed request for the Higgsfield
// connector (LEDGER 4pa). Fields read on 2026-12-18 from the
// connector's models_get for `muse_video_2_0`. It is NOT on the REST
// catalogue (api.higgsfield.ai/models lists 118 rows, none Muse; the
// estimate endpoint answers `model_not_found` for the names tried), so
// this file builds the connector-shaped request and the quote the lead
// reads; the REST adapter refuses it in words.
import { z } from "zod";
import { HIGGSFIELD_PRICES } from "./prices-higgsfield";

export const MUSE_RATIOS = ["16:9", "9:16", "4:3", "3:4", "1:1",
  "21:9"] as const;
const url = z.string().url().startsWith("https://");

export const museInput = z.object({
  prompt: z.string().min(1),
  mode: z.enum(["generate", "video_edit", "video_extend"])
    .default("generate"),
  /** Whole seconds, 4 to 30, in every mode. */
  duration: z.number().int().min(4).max(30).default(5),
  aspectRatio: z.enum(MUSE_RATIOS).default("9:16"),
  imageReferences: z.array(url).max(20).default([]),
  /** Up to 5 films, each at least 4 s, 30 s in all. */
  videoReferences: z.array(z.object({ url, seconds: z.number()
    .min(4) })).max(5).default([]),
  audioReferences: z.array(url).max(5).default([]),
});
export type MuseInput = z.input<typeof museInput>;

export type MuseRequest = {
  model: "muse_video_2_0"; prompt: string;
  params: { mode: string; duration: number; aspect_ratio: string };
  medias: { role: string; url: string }[];
};
export type MuseResult =
  | { ok: true; request: MuseRequest; quoteMicros: number }
  | { ok: false; message: string };

const no = (message: string): MuseResult => ({ ok: false, message });

/** Check an input and build the request. Nothing is sent. The quote is
 * the lead's rate times the seconds (1 credit a second). */
export function planMuse(raw: unknown): MuseResult {
  const p = museInput.safeParse(raw);
  if (!p.success) return no(`muse: ${p.error.issues[0]?.message
    ?? "the request is not valid"}`);
  const i = p.data;
  const films = i.videoReferences.reduce((n, v) => n + v.seconds, 0);
  if (films > 30) return no(`muse: reference films total ${films} `
    + "seconds; the limit is 30");
  if (i.mode !== "generate" && i.videoReferences.length !== 1) return no(
    "muse: editing and extending take exactly one reference film");
  const medias = [
    ...i.imageReferences.map((u) => ({ role: "image_references", url: u })),
    ...i.videoReferences.map((v) => ({ role: "video_references",
      url: v.url })),
    ...i.audioReferences.map((u) => ({ role: "audio_references", url: u })),
  ];
  const rate = HIGGSFIELD_PRICES.rows["muse_video_2_0@720p"]!.micros;
  return { ok: true, quoteMicros: Math.ceil(rate * i.duration),
    request: { model: "muse_video_2_0", prompt: i.prompt,
      params: { mode: i.mode, duration: i.duration,
        aspect_ratio: i.aspectRatio }, medias } };
}
