// Reads a finished-job callback body into one small record. The
// status words are those of the Higgsfield polling page (completed,
// failed, nsfw, canceled), read 2026-12-06 and cited in
// higgsfield.ts; the body fields are the same as a status answer
// (`request_id`, `status`, `video.url`, `images[].url`). A body that
// does not fit is refused, never guessed at.
import { z } from "zod";

const Body = z.object({
  request_id: z.string().min(1).max(200),
  status: z.enum(["completed", "failed", "nsfw", "canceled"]),
  error: z.string().max(100_000).optional(),
  video: z.object({ url: z.string() }).optional(),
  images: z.array(z.object({ url: z.string().optional() })).optional(),
});

export type Finished = {
  requestId: string;
  outcome: "done" | "failed";
  /** The provider's status word, kept for the record. */
  status: string;
  fileUrl?: string;
  error?: string;
};

const https = (u: string | undefined): string | undefined => {
  try { return u && new URL(u).protocol === "https:" ? u : undefined; }
  catch { return undefined; }
};

/** Parses a raw body; null when it is not a finished-job callback. */
export function parseHook(raw: string): Finished | null {
  let j: unknown;
  try { j = JSON.parse(raw); } catch { return null; }
  const p = Body.safeParse(j);
  if (!p.success) return null;
  const b = p.data;
  const url = https(b.video?.url)
    ?? https(b.images?.find((i) => https(i.url))?.url);
  if (b.status === "completed") {
    return url ? { requestId: b.request_id, outcome: "done",
      status: b.status, fileUrl: url } : null;
  }
  return { requestId: b.request_id, outcome: "failed", status: b.status,
    ...(b.error ? { error: b.error } : {}) };
}
