// The send of one approved post (LEDGER 4rw): what a queue worker does
// with a post unit, and how the order takes its result in. The send
// writes only the post's own record, never the order's, so a tick and a
// send cannot overwrite each other.
import { zernioPlatform } from "@payroll/marketing-connect-zernio";
import { marketingSchedulePrepublish } from "@payroll/marketing/marketing";
import type { PostPayload } from "@payroll/marketing-queue";
import {
  COLL, gateCtx, gateOf, gulf, POSTS, postKey, tell,
  type PostResult, type Run, type ScheduleState, type SchedulePorts,
} from "./schedule-core";
import type { JobEnv } from "./jobs";
import { attach, tiktokReady } from "./schedule-media";
import { postHolds } from "./schedule-post-release";
import { choiceOf } from "./schedule-post-tiktok";
import * as say from "./schedule-order-texts";

/** What the queue's post handler found, taken into the order's state.
 * The handler writes only its own record, never the order's, so a tick
 * and a send cannot overwrite each other. */
export async function syncPosts(r: Run): Promise<void> {
  for (const [id, sent] of Object.entries(r.s.sent)) {
    if (sent.postId) continue;
    const got = await r.e.records.get<PostResult>(POSTS, postKey(r, id));
    // an earlier try's answer is not this one's
    if (!got || (got.attempt ?? 0) < (r.s.attempts[id] ?? 0)) continue;
    if (got.state === "posted") sent.postId = got.postId ?? id;
    else {
      delete r.s.sent[id];
      r.s.attempts[id] = (r.s.attempts[id] ?? 0) + 1;
      r.s.held[id] = got.reasons ?? ["refused"];
      await tell(r, `held/${id}/${r.s.attempts[id]}`, say.held(id,
        heldWhy(r.s.held[id]!)));
    }
  }
}

/** Kept before a send: from then on the post may be at Zernio. */
const SENDING = "schedule-post-sending";

/** One post under our id. A resend looks it up first (the answer may
 * have been lost, however long ago); else it is sent. Its id, or why it
 * was refused. */
async function sendOnce(e: JobEnv, p: SchedulePorts, post: Parameters<
  SchedulePorts["zernio"]["post"]>[0] & { externalId: string },
  at: string): Promise<string | { refused: string } | undefined> {
  const mark = (open: boolean) => e.records.put(SENDING, post.externalId,
    { open, at });
  if ((await e.records.get<{ open: boolean }>(SENDING,
    post.externalId))?.open) {
    const had = await p.zernio.findPost(post.externalId).catch(() => {
      throw new Error("busy: the posts cannot be read");
    });
    if (had) return had.id;
  } else await mark(true);
  const got = await p.zernio.post(post);
  if (got.outcome === "retry") throw new Error("busy: try again");
  // a plain refusal made no post
  if (got.outcome === "refused") await mark(false);
  if (got.outcome !== "posted") return { refused: got.outcome };
  return (got.body as { id?: string } | null)?.id;
}

const heldWhy = (why: string[]) => why.includes("send-failed")
  ? "we could not send it yet"
  : why.includes("tiktok-choices-missing")
    ? "your TikTok choices for it are missing"
    : "it did not pass our checks";

/** What a queue worker does with one post unit: the gate again, now,
 * on the order as it stands; then one send to the client's own account.
 * It writes only the post's own record. A busy answer is thrown, so the
 * queue tries again later; a refusal is recorded and thrown. */
export async function runPostUnit(e: JobEnv, p: SchedulePorts,
  client: string, order: string, body: PostPayload, at: string):
  Promise<"posted"> {
  const key = postKey({ client, order }, body.piece);
  const put = (v: PostResult) => e.records.put(POSTS, key,
    { ...v, attempt: body.attempt });
  const refuse = async (reasons: string[]): Promise<never> => {
    await put({ state: "failed", at, reasons });
    throw new Error(`post refused: ${reasons.join(", ")}`);
  };
  const cfg = await p.config(client, order);
  if (cfg.closed) return refuse(["order-closed"]);
  const s = await e.records.get<ScheduleState>(COLL, `${client}/${order}`);
  const x = (await p.content(client, order)).find((c) => c.id === body.piece);
  if (!s || !x || !s.planned[body.piece] || !s.approvals[body.piece]) {
    return refuse(["not-approved"]);
  }
  const r: Run = { e, p, client, order, at, cfg, s: { ...s, sent: {} } };
  const gate = marketingSchedulePrepublish([gateOf(r, x)],
    gateCtx({ ...r, s: { ...s, sent: Object.fromEntries(Object.entries(
      s.sent).filter(([id]) => id !== body.piece)) } }))[0]!;
  if (!gate.clear) return refuse(gate.findings.map((f) => f.code));
  const holds = await postHolds(e, { client, order, piece: body.piece,
    platform: body.platform, words: x.caption, fingerprint: x.fingerprint,
    how: s.approvals[body.piece]!.how, at });
  if (holds.length) return refuse(holds);
  const m = await attach(e.records, p.zernio, client, x.media ?? []);
  const base = { content: x.caption, idempotencyKey:
    `${client}:${body.piece}:${body.accountId}`, platforms: [{ platform:
      zernioPlatform(body.platform), accountId: body.accountId }],
  scheduledFor: s.planned[body.piece]!.publishAt, aiGenerated: x.aiMade,
  alsoStory: true,
  mediaItems: m.items, approval: { at: s.approvals[body.piece]!.at } };
  let settings: Record<string, unknown> | undefined;
  if (body.platform === "tiktok") {
    const dry = async (ts: Record<string, unknown>) => {
      const r = await p.zernio.post({ ...base, tiktokSettings: ts,
        dryRun: true, idempotencyKey: `${base.idempotencyKey}:dry` });
      // v2 `POST /v2/posts/validations`: `valid`, and for a TikTok
      // destination `tiktokDirectPost.canPublish` (docs.zernio.com/v2,
      // openapi-v2.yaml, read 2026-12-21)
      const v = r.body as { valid?: boolean; destinations?: { platform:
        string; tiktokDirectPost: { canPublish?: boolean } | null }[] }
        | null;
      return v?.valid === true && v.destinations?.some((d) =>
        d.platform === "tiktok" && d.tiktokDirectPost?.canPublish === true)
        === true;
    };
    const t = await tiktokReady(p.zernio, body.accountId,
      await choiceOf(e.records, client, order, body.piece), dry);
    if ("refused" in t) return refuse([t.refused]);
    settings = t.settings;
  }
  const sent = await sendOnce(e, p, { ...base,
    ...(settings ? { tiktokSettings: settings } : {}),
    externalId: `${client}:${order}:${body.piece}:${body.accountId}` }, at);
  if (typeof sent !== "string" && sent !== undefined) {
    return refuse([`zernio-${sent.refused}`]);
  }
  const id = sent;
  await put({ state: "posted", at, uploads: m.uploads,
    ...(id ? { postId: id } : {}) });
  if (id) await p.posted?.({ client, order, piece: body.piece,
    platform: body.platform, accountId: body.accountId, postId: id,
    publishAt: s.planned[body.piece]!.publishAt, caption: x.caption,
    files: (x.media ?? []).map((f) => f.name), at });
  await tell(r, `posted/${body.piece}`, say.posted(body.piece,
    gulf(s.planned[body.piece]!.publishAt)));
  return "posted";
}
