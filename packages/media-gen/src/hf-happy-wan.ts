// A typed request for Happy Wan and Happy Wan Prime (maker: Falcon, as
// the connector names it). Fields read on 2026-12-11 from the
// read-only Higgsfield connector: models_get for `happy_wan` and
// `happy_wan_prime` (identical schemas). They are the connector's
// names. The REST page for developers (docs.higgsfield.ai) documents
// neither model, so the body field names for
// api.higgsfield.ai/alibaba/happy-wan/... are NOT confirmed to match:
// this file builds the connector-shaped request only and is not wired
// to a paid call. Price: a floor (prices-hf-new.ts); the quote is read
// before any call.
import { z } from "zod";
import { HF_NEW_PRICES } from "./prices-hf-new";

export const HAPPY_WAN_MODELS = ["happy_wan", "happy_wan_prime"] as const;
export const HAPPY_WAN_RATIOS = ["auto", "21:9", "16:9", "4:3", "1:1",
  "3:4", "9:16"] as const;
const FLOOR_ROW = { happy_wan: "alibaba/happy-wan/text-to-video",
  happy_wan_prime: "alibaba/happy-wan-prime/text-to-video" } as const;

const MAX_SECS = 45;
const url = z.string().url().startsWith("https://");

export const happyWanInput = z.object({
  model: z.enum(HAPPY_WAN_MODELS),
  prompt: z.string().min(1),
  mode: z.enum(["generate", "video_edit", "video_extend"])
    .default("generate"),
  /** Whole seconds, 2 to 45; editing uses the source's length. */
  duration: z.number().int().min(2).max(MAX_SECS).default(5),
  resolution: z.enum(["480p", "720p", "1080p"]).default("720p"),
  aspectRatio: z.enum(HAPPY_WAN_RATIOS).default("auto"),
  generateAudio: z.boolean().default(true),
  startImage: url.optional(),
  endImage: url.optional(),
  imageReferences: z.array(url).max(50).default([]),
  /** Up to 10 films, 45 seconds in all. */
  videoReferences: z.array(z.object({ url, seconds: z.number()
    .positive() })).max(10).default([]),
  /** Up to 10 clips, each 2 to 45 seconds. */
  audioReferences: z.array(z.object({ url, seconds: z.number()
    .min(2).max(MAX_SECS) })).max(10).default([]),
});
export type HappyWanInput = z.input<typeof happyWanInput>;

/** What goes to the connector: its parameter names and media roles. */
export type HappyWanRequest = {
  model: (typeof HAPPY_WAN_MODELS)[number];
  prompt: string;
  params: { mode: string; duration: number; resolution: string;
    aspect_ratio: string; generate_audio: boolean };
  medias: { role: string; url: string }[];
};

export type HappyWanResult =
  | { ok: true; request: HappyWanRequest; floorMicros: number }
  | { ok: false; message: string };

const no = (message: string): HappyWanResult => ({ ok: false, message });

/** The rules the connector's descriptions state, in plain refusals. */
function rules(i: z.output<typeof happyWanInput>): string | null {
  const refs = i.imageReferences.length + i.videoReferences.length
    + i.audioReferences.length > 0;
  if (refs && i.startImage) return "happy wan: a first frame cannot be "
    + "combined with reference media";
  if (refs && i.endImage) return "happy wan: a last frame cannot be "
    + "combined with reference media";
  const films = i.videoReferences.reduce((n, v) => n + v.seconds, 0);
  if (films > MAX_SECS) return "happy wan: reference films total "
    + `${films} seconds; the limit is ${MAX_SECS}`;
  if (i.mode === "video_edit" && i.videoReferences.length !== 1) {
    return "happy wan: editing needs exactly one reference film";
  }
  if (i.mode === "video_extend" && i.videoReferences.length < 1) {
    return "happy wan: extending needs a film to continue";
  }
  if (i.audioReferences.length > 0 && !i.generateAudio) return "happy wan:"
    + " audio references are given but sound is switched off";
  return null;
}

const MEDIA_ORDER = ["start_image", "end_image", "image_references",
  "video_references", "audio_references"] as const;

function medias(i: z.output<typeof happyWanInput>) {
  const out: { role: string; url: string }[] = [];
  if (i.startImage) out.push({ role: MEDIA_ORDER[0], url: i.startImage });
  if (i.endImage) out.push({ role: MEDIA_ORDER[1], url: i.endImage });
  for (const u of i.imageReferences) {
    out.push({ role: MEDIA_ORDER[2], url: u });
  }
  for (const v of i.videoReferences) {
    out.push({ role: MEDIA_ORDER[3], url: v.url });
  }
  for (const a of i.audioReferences) {
    out.push({ role: MEDIA_ORDER[4], url: a.url });
  }
  return out;
}

/** Check an input and build the request. Nothing is sent. The floor is
 * the lowest the console shows per second times the length; a mode
 * that edits takes its length from the source, so the floor there is
 * from the reference films' seconds. */
export function planHappyWan(raw: unknown): HappyWanResult {
  const p = happyWanInput.safeParse(raw);
  if (!p.success) return no(`happy wan: ${p.error.issues[0]?.message
    ?? "the request is not valid"}`);
  const i = p.data;
  const bad = rules(i);
  if (bad) return no(bad);
  const secs = i.mode === "video_edit"
    ? Math.ceil(i.videoReferences[0]!.seconds) : i.duration;
  const row = HF_NEW_PRICES[FLOOR_ROW[i.model]]!;
  return { ok: true, floorMicros: Math.ceil(row.micros * secs),
    request: { model: i.model, prompt: i.prompt,
      params: { mode: i.mode, duration: i.duration,
        resolution: i.resolution, aspect_ratio: i.aspectRatio,
        generate_audio: i.generateAudio }, medias: medias(i) } };
}
