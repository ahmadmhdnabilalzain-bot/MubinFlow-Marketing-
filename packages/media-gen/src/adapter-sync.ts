// Sync lip-sync as a router adapter. A lip-sync takes a video and an
// audio, not words, so the sheet's `prompt` holds a JSON document:
// {"video":{"url":"https://..."},"audio":{"url":"https://..."},
//  "videoSeconds":8,"audioSeconds":8,"syncMode":"bounce"} (see
// `SyncJob`). The request's model names the Sync model (`sync-3`,
// `react-1`, `lipsync-2-pro`, `lipsync-2`, `lipsync-1.9.0-beta`). The
// idempotency key is a hash of the step, so a repeat of one step
// returns the original generation. The price is the table's (output
// frames x rate); the host sets the cap through the request's
// estimate. A NO_OP, FAILED or REJECTED generation: billing not found.
import { createHash } from "node:crypto";
import { refuse } from "./answer";
import { SYNC_PRICES } from "./prices-sync";
import { syncEstimate } from "./sync-cost";
import { syncLipsync } from "./sync-call";
import { SYNC_MODELS, SyncRequest } from "./sync-request";
import type { Failure, MediaAdapter } from "./types";

/** What the sheet's prompt holds for a lip-sync. */
export const SyncJob = SyncRequest.omit({ model: true,
  idempotencyKey: true, planMinutes: true })
  .extend({ planMinutes: SyncRequest.shape.planMinutes.optional() });

const BIG = Number.MAX_SAFE_INTEGER;
const day = () => SYNC_PRICES.readAt; // prepare.ts checks the age

function jobOf(prompt: string, model: string, key: string):
{ ok: true; job: unknown } | Failure {
  let raw: unknown;
  try { raw = JSON.parse(prompt); } catch {
    return refuse("sync: the sheet's prompt is a JSON document naming "
      + "the video and audio addresses and their lengths");
  }
  const j = SyncJob.safeParse(raw);
  if (!j.success) return refuse("sync: " + j.error.issues.slice(0, 3)
    .map((i) => `${i.path.join(".") || "job"}: ${i.message}`).join("; "));
  return { ok: true, job: { ...j.data, model, idempotencyKey: key } };
}

const keyOf = (stepId: string) => createHash("sha256").update(stepId)
  .digest("hex").slice(0, 40);

export const syncLipsyncAdapter: MediaAdapter = {
  provider: "sync", table: SYNC_PRICES,
  makes: (r) => r.kind === "video"
    && (SYNC_MODELS as readonly string[]).includes(r.model),
  estimate(r, sheet) {
    const j = jobOf(sheet.prompt, r.model, keyOf(r.stepId));
    if (!j.ok) return j;
    const q = syncEstimate(j.job, { today: day(), maxMicros: BIG });
    return q.ok ? { ok: true, estimate: q.quote.micros } : q;
  },
  async generate(c, r, sheet) {
    const j = jobOf(sheet.prompt, r.model, keyOf(r.stepId));
    if (!j.ok) return j;
    const q = syncEstimate(j.job, { today: day(), maxMicros: BIG });
    if (!q.ok) return q;
    const d = await syncLipsync(c, j.job, { today: day(),
      maxMicros: q.quote.micros });
    if (!d.ok) return d;
    return { ok: true, made: { bytes: d.bytes, extension: "mp4",
      model: r.model, cost: d.cost, costBasis: "by table",
      providerRequestId: d.id, billableUnits:
      `${d.outputSeconds} output seconds` } };
  },
};

