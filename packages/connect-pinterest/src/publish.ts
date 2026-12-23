// Publishing a Pin, from the create-Pin page and the guide (read
// 2026-12-10). A picture goes in the call as base64; a video is
// uploaded first and named by its media id, with the cover image's
// address. Pinterest's pages show no field to schedule a Pin, so the
// connector holds the post until its `dueAt`: before then nothing is
// sent and nothing is recorded, and the answer says when to return.
import type { MarketingPost } from "@payroll/contract";
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import { send, isId, nowMs, type Ans } from "./call";
import type { PinCtx } from "./ctx";
import { sendOnce, type Steps } from "./ledger";
import { bytesOf, uploadVideo } from "./media";
import type { Plan } from "./plan";
import type { Session } from "./session";

type Done = { platformPostId: string; status: "published" };

/** What opens the answer of a post that is held, so a caller can tell
 * "not yet" from a refusal. The code is `rate-limited`: come back. */
export const HELD = "Held until the post's dueAt";

/** Says whether the post's time has not come. */
export async function heldFor(ctx: PinCtx, p: MarketingPost):
  Promise<{ ok: true } | { ok: false; message: string }> {
  const now = await nowMs(ctx);
  if (now === undefined) return { ok: false, message: "the clock gave no "
    + "time, so nothing was sent" };
  const due = Date.parse(p.dueAt);
  return now >= due ? { ok: true } : { ok: false,
    message: `${HELD}: come back after ${new Date(due).toISOString()}.` };
}

const mime = () => "image/jpeg";

async function mediaSource(ctx: PinCtx, client: string, s: Session,
  x: Plan, steps: Steps): Ans<{ source: Record<string, unknown> }> {
  const b = await bytesOf(ctx, client, x.kind, x.file);
  if (!b.ok) return b;
  if (x.kind === "image") {
    return marketingOk({ source: { source_type: "image_base64",
      content_type: mime(), data: Buffer.from(b.bytes)
        .toString("base64") } });
  }
  const u = await uploadVideo(ctx, { client }, s.user, b.bytes, steps);
  if (!u.ok) return u;
  return marketingOk({ source: { source_type: "video_id",
    cover_image_url: x.cover, media_id: u.id } });
}

/** Publishes one post. */
export async function pinPublish(ctx: PinCtx, client: string, s: Session,
  x: Plan, steps: Steps): Ans<Done> {
  const have = steps.get("pin");
  if (have) return marketingOk({ platformPostId: have,
    status: "published" as const });
  const m = await mediaSource(ctx, client, s, x, steps);
  if (!m.ok) return m;
  const body = { board_id: x.board, media_source: m.source,
    ...(x.section ? { board_section_id: x.section } : {}),
    ...(x.title ? { title: x.title } : {}),
    ...(x.description ? { description: x.description } : {}),
    ...(x.link ? { link: x.link } : {}),
    ...(x.alt ? { alt_text: x.alt } : {}),
    // the page shows one value, AI_MODIFIED; others were not read
    ...(x.ai ? { ai_disclosures: { values: ["AI_MODIFIED"] } } : {}) };
  const r = await sendOnce(steps, "pin", "Pinterest said:", () => send(ctx,
    { client }, s.user, { method: "POST", path: "pins", json: body }));
  if (!r.ok) return r;
  const id = r.json.id;
  if (!isId(id)) return marketingRefuse("platform-error", "Pinterest's "
    + "answer carried an identifier that is not safe to use");
  await steps.set("pin", id);
  return marketingOk({ platformPostId: id,
    status: "published" as const });
}
