// The request for one Sync lip-sync generation (POST https://api.sync.so
// /v2/generate), checked before anything is sent. Fields come from
// https://sync.so/docs/api-reference/api/generate-api/create, the
// sync-mode guide (/docs/developer-guides/sync-mode), /docs/models/
// lipsync and /docs/product/billing, read on 2026-12-11. Covered: one
// video, one audio, a model, `sync_mode`, `temperature`, `occlusion_
// detection_enabled`, `reasoning_enabled`, active speaker detection
// (auto only), an output name, a webhook, an idempotency key. Not
// covered: text (TTS) inputs, segments, `dubParams`, dialogue edits,
// image inputs (sync-3 only) and assets other than by id.
import { z } from "zod";
import { LIPSYNC_MODELS } from "./lipsync-models";

export const SYNC_MODELS = ["sync-3", "react-1", "lipsync-2-pro",
  "lipsync-2", "lipsync-1.9.0-beta"] as const;
export type SyncModel = typeof SYNC_MODELS[number];
export const SYNC_MODES = ["bounce", "loop", "cut_off", "silence",
  "remap"] as const;
/** The longest video a plan lipsyncs, in minutes (pricing page). */
export const PLAN_MINUTES = [1, 5, 10, 30] as const;

const media = z.object({ url: z.string().url().startsWith("https://")
  .optional(), assetId: z.string().min(1).optional() })
  .refine((m) => (m.url === undefined) !== (m.assetId === undefined),
    "send a url or an assetId, not both and not neither");

export const SyncRequest = z.object({
  model: z.enum(SYNC_MODELS),
  video: media, audio: media,
  /** Lengths the caller measured: the price and the plan limit need them. */
  videoSeconds: z.number().positive(),
  audioSeconds: z.number().positive(),
  /** Output frames a second; the cost endpoint assumes 30 if omitted. */
  fps: z.number().positive().max(120).default(30),
  syncMode: z.enum(SYNC_MODES).optional(),
  temperature: z.number().min(0).max(1).optional(),
  occlusionDetection: z.boolean().optional(),
  reasoning: z.boolean().optional(),
  autoDetectSpeaker: z.boolean().optional(),
  outputFileName: z.string().regex(/^[A-Za-z0-9_-]{1,255}$/).optional(),
  webhookUrl: z.string().url().startsWith("https://").optional(),
  idempotencyKey: z.string().regex(/^[A-Za-z0-9._~-]{1,128}$/),
  planMinutes: z.union([z.literal(1), z.literal(5), z.literal(10),
    z.literal(30)]).default(1),
});
export type SyncRequest = z.output<typeof SyncRequest>;

/** The model a Higgsfield-listed Sync id names in Sync's own API. */
export function syncModelOf(listedId: string): SyncModel | undefined {
  const known = LIPSYNC_MODELS.find((m) => m.id === listedId);
  return known?.id === "sync_so/lipsync-3" ? "sync-3" : undefined;
}

/** Seconds billed for the mix of lengths, from the sync-mode guide. */
export function billedSeconds(r: Pick<SyncRequest, "videoSeconds"
  | "audioSeconds" | "syncMode">): number {
  const { videoSeconds: v, audioSeconds: a } = r;
  if (r.syncMode === "cut_off") return Math.min(v, a);
  if (r.syncMode === "silence") return Math.max(v, a);
  return a; // bounce, loop and remap end with the audio
}

/** A plain-words reason the request cannot go, or null. */
export function refusal(r: SyncRequest): string | null {
  const own = r.temperature !== undefined
    || r.occlusionDetection !== undefined;
  if (r.model === "sync-3" && (own || r.reasoning !== undefined)) {
    return "sync-3 manages expressiveness, occlusion and reasoning "
      + "itself: leave temperature, occlusion and reasoning out "
      + "(reasoning on sync-3 returns HTTP 400)";
  }
  if (r.reasoning !== undefined && r.model !== "lipsync-2-pro") {
    return `reasoning is a lipsync-2-pro setting; ${r.model} is not `
      + "listed with it";
  }
  if (own && !["lipsync-2", "lipsync-2-pro"].includes(r.model)) {
    return `temperature and occlusion are listed for lipsync-2 and `
      + `lipsync-2-pro; ${r.model}: not found`;
  }
  if (!r.syncMode && Math.abs(r.videoSeconds - r.audioSeconds) > 0.1) {
    return "video and audio differ in length and the API's default "
      + "sync mode is not found: name one of " + SYNC_MODES.join(", ");
  }
  if (billedSeconds(r) > r.planMinutes * 60) {
    return `${billedSeconds(r)} s is over the ${r.planMinutes} minute(s)`
      + " the plan lipsyncs";
  }
  return null;
}
