// The send of one approved post (LEDGER 5di): what a queue worker does
// with a post unit, and how the order takes its result in. The send
// writes only the post's own record, never the order's, so a tick and a
// send cannot overwrite each other.
import { postOf } from "./schedule-post-words";
import { heldLine, heldPost } from "./schedule-post-holds";
import {
  postTimeFault, zernioPlatform,
} from "@payroll/marketing-connect-zernio";
import { marketingSchedulePrepublish } from "@payroll/marketing/marketing";
import type { PostPayload } from "@payroll/marketing-queue";
import {
  COLL, gateCtx, gateOf, POSTS, postKey, spent, tell,
  type PostResult, type Run, type ScheduleState, type SchedulePorts,
} from "./schedule-core";
import type { JobEnv } from "./jobs";
import {
  attach, filmsOf, tiktokReady, type Uploaded,
} from "./schedule-media";
import { postHolds } from "./schedule-post-release";
import { deliveryHold } from "./talk-hold";
import { choiceOf, choiceRefused } from "./schedule-post-tiktok";
import { fileMatter } from "./schedule-post-matter";
import { heldWhy } from "./schedule-post-holds";
import {
  alreadySent, externalIdOf, sendOnce, type Went,
} from "./schedule-post-once";
import { handOver } from "./schedule-post-handover";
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
    if (got.state === "posted" || got.state === "partial") {
      sent.postId = got.postId ?? id;
      if (got.state === "partial") r.s.held[id] = ["partial"];
    } else await notSent(r, id, got);
  }
}

async function notSent(r: Run, id: string, got: PostResult) {
  delete r.s.sent[id];
  r.s.attempts[id] = (r.s.attempts[id] ?? 0) + 1;
  const why = got.reasons ?? ["refused"];
  r.s.held[id] = why;
  // a hold is not a try, nor is a time that no longer fits
  const held = got.state === "held";
  if (held || why.every((w) => w.startsWith("scheduledFor "))) {
    (r.s.freed ??= {})[id] = (r.s.freed[id] ?? 0) + 1;
  }
  // only a send that failed is the client's to post; a piece our own
  // checks stopped is not
  if (spent(r.s, id) && why.some((w) => w === "send-failed"
    || w.startsWith("zernio-"))) return handOver(r, id);
  await heldLine(r, id, held ? why : [String(r.s.attempts[id])],
    heldPost(r, id, why));
}

/** A post that went out, whole or in part: its record, the store's, and
 * what the client and the team are told. */
export async function recorded(e: JobEnv, p: SchedulePorts, client: string,
  order: string, body: PostPayload, at: string, went: Went,
  uploads?: Uploaded[]): Promise<"posted"> {
  const { id, parts } = went;
  await e.records.put(POSTS, postKey({ client, order }, body.piece), {
    state: parts ? "partial" : "posted", at, attempt: body.attempt,
    ...(uploads ? { uploads } : {}),
    ...(id ? { postId: id } : {}) } satisfies PostResult);
  const s = await e.records.get<ScheduleState>(COLL, `${client}/${order}`);
  const x = (await p.content(client, order)).find((c) => c.id === body.piece);
  const when = s?.planned[body.piece]?.publishAt ?? body.publishAt;
  if (id) await p.posted?.({ client, order, piece: body.piece,
    platform: body.platform, accountId: body.accountId, postId: id,
    publishAt: when, caption: x?.caption ?? body.caption,
    files: (x?.media ?? []).map((f) => f.name), at });
  const r = { e, p, client, order, at, s } as unknown as Run;
  // accepted is not published: "posted" is said once it is read back
  if (!parts) return "posted";
  const named = (ok: boolean) => parts.filter((y) => y.went === ok)
    .map((y) => y.name).join(", ") || "-";
  await fileMatter(e, client, order, body.piece,
    `partial: not published: ${named(false)}`, at);
  await tell(r, `partly/${body.piece}`,
    say.partly(postOf(s, body.piece, { at: when, platform: body.platform }),
      named(true), named(false)));
  return "posted";
}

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
  const externalId = externalIdOf(client, order, body);
  const refuse = async (reasons: string[],
    state: "failed" | "held" = "failed"): Promise<never> => {
    await put({ state, at, reasons });
    if (state === "held") await fileMatter(e, client, order, body.piece,
      reasons.join(", "), at);
    throw new Error(`post refused: ${reasons.join(", ")}`);
  };
  // a send whose answer was lost is taken in first: what went out is
  // recorded as posted, whatever the checks would say of it now
  const had = await alreadySent(e, p, externalId);
  if (had) return recorded(e, p, client, order, body, at, had);
  const cfg = await p.config(client, order);
  if (cfg.closed) return refuse(["order-closed"]);
  // a hold, not a try: the order queues it again once the talk is over
  if (await deliveryHold(e, client, order) !== null) {
    return refuse(["talk-not-confirmed"], "held");
  }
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
    how: s.approvals[body.piece]!.how, at, films: filmsOf(x.media, x.theirs) });
  if (holds.length) return refuse(holds, "held");
  const m = await attach(e.records, p.zernio, client, x.media ?? []);
  // the key names the order too: two orders may number a piece alike.
  // A later try has its own, or the failed post would be replayed
  const base = { content: x.caption, idempotencyKey: body.attempt
    ? `${externalId}:${body.attempt}` : externalId,
    platforms: [{ platform: zernioPlatform(body.platform),
      accountId: body.accountId }],
  scheduledFor: s.planned[body.piece]!.publishAt, aiGenerated: x.aiMade,
  alsoStory: true,
  // the calendar's slot while it is ahead; a missed one was given anew
  ...(x.publishAt && Date.parse(x.publishAt) > Date.parse(at)
    ? { calendarAt: x.publishAt } : {}),
  mediaItems: m.items, approval: { at: s.approvals[body.piece]!.at } };
  // said here so the client is told why; the post door refuses it too
  const late = postTimeFault(base, at);
  if (late) return refuse([late]);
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
      await choiceOf(e.records, client, order, body.piece, x.fingerprint),
      dry);
    if (t && "refused" in t) {
      if (t.refused === "tiktok-dry-run") return refuse([t.refused]);
      if (t.refused === "tiktok-settings") await choiceRefused(e, p,
        { client, order, piece: body.piece, hash: x.fingerprint,
          accountId: body.accountId });
      return refuse([t.refused], "held");
    }
    settings = t.settings;
  }
  const sent = await sendOnce(e, p, { ...base,
    ...(settings ? { tiktokSettings: settings } : {}),
    externalId }, at);
  if ("refused" in sent) return refuse([`zernio-${sent.refused}`]);
  return recorded(e, p, client, order, body, at, sent, m.uploads);
}
