// What stands behind a file before its clean original may go (LEDGER
// 4kv): the client's OWN yes on record, and the payment on record. Our
// sign-off is never the client's yes. Anything not found counts as no.
import { kit } from "./host";
import { loadServer } from "./load";
import type * as SocialNode from "./social-view-node";

// loaded on use: it reaches database code a page's bundle cannot hold
const serviceRecords = async () => (await loadServer<typeof SocialNode>(
  "social-view-node.ts")).serviceRecords();

export type Facts = { approved: boolean; paid: boolean };
export const NOTHING: Facts = { approved: false, paid: false };
type Store = Awaited<ReturnType<typeof kit>>["ports"]["store"];

/** The order is paid: by its sign-up order, or by the social order's
 * own record, which only the verified payment event writes. */
export async function orderPaid(s: Store, client: string,
  order: string): Promise<boolean> {
  const g = await s.get(client, "signup-order", order);
  if (g.ok && g.record.state === "paid") return true;
  const f = await (await serviceRecords())
    ?.get<{ paid?: boolean }>("social-facts",
    `${client}/${order}`);
  return f?.paid === true;
}

/** A website job: the client approved its final version (the one asked
 * for, when one is), and paid. */
export async function jobFacts(s: Store, client: string, job: string,
  order: string | null, version?: number): Promise<Facts> {
  const a = await s.list(client, "job-approval", (x) =>
    x.jobNumber === job
    && (version === undefined || x.version === version));
  return { approved: a.ok && a.records.length > 0,
    paid: order !== null && await orderPaid(s, client, order) };
}

/** Posts of a social order: each one approved by the client's own yes
 * (approval by silence is not one), and the order paid. */
export async function piecesFacts(s: Store, client: string, order: string,
  piece?: string): Promise<Facts> {
  const r = await (await serviceRecords())?.get<{ pieces: { id: string;
    status: string; approvedBy?: string }[] }>("social-order",
    `${client}/${order}`);
  const rows = (r?.pieces ?? []).filter((p) => !piece || p.id === piece);
  return { approved: rows.length > 0 && rows.every((p) =>
    p.status === "approved" && p.approvedBy === "client"),
    paid: await orderPaid(s, client, order) };
}

/** Whether the client released this post: their own release of its
 * action, not withdrawn. */
async function postReleased(s: Store, client: string, post: string) {
  const acts = await s.list(client, "action",
    (x) => x.payload.type === "post" && x.payload.ref === post);
  if (!acts.ok) return false;
  for (const { record } of acts.records) {
    const by = record.allowedBy;
    if (by.by !== "person") continue;
    const rel = await s.get(client, "release", by.release);
    if (rel.ok && rel.record.personKind === "client"
      && !rel.record.withdrawnAt) return true;
  }
  return false;
}

/** A kept file: "own" when it is the client's own upload (not our work),
 * else the facts of the post that carries it. */
export async function refFacts(client: string, ref: string):
Promise<Facts | "own"> {
  const s = (await kit()).ports.store;
  const intake = await s.get(client, "intake", client);
  if (intake.ok && intake.record.files.some((f) => f.ref === ref)) {
    return "own";
  }
  const posts = await s.list(client, "post", (p) => p.media.includes(ref));
  if (!posts.ok || posts.records.length === 0) return NOTHING;
  const l = await s.list(client, "signup-order", (o) => o.state === "paid");
  const paid = l.ok && l.records.length > 0;
  for (const p of posts.records) {
    if (await postReleased(s, client, p.record.id)) {
      return { approved: true, paid };
    }
  }
  return { approved: false, paid };
}

/** A logo package: the client's own pick is their yes; paid by the
 * order's record or its verified `paid` event. */
export async function logoFacts(s: Store, client: string,
  order: string): Promise<Facts> {
  const r = await serviceRecords();
  const rows: { kind: string }[] = [];
  for (const area of ["logo-order-events", "logo-events"]) {
    rows.push(...await r?.get<{ kind: string }[]>(area,
      `${client}/${order}`) ?? []);
  }
  return { approved: rows.some((e) => e.kind === "picked"),
    paid: rows.some((e) => e.kind === "paid")
      || await orderPaid(s, client, order) };
}

/** An order's package with no website job behind it. */
export async function packageFacts(s: Store, client: string,
  order: string): Promise<Facts> {
  const posts = await (await serviceRecords())?.get("social-order",
    `${client}/${order}`);
  return posts ? piecesFacts(s, client, order)
    : logoFacts(s, client, order);
}
