// What stands behind a file before its clean original may go (LEDGER
// 4kv): the client's OWN yes on record, and the payment on record. Our
// sign-off is never the client's yes. Anything not found counts as no.
import type { MarketingStore } from "@payroll/marketing/marketing";
import { postFacts } from "@payroll/marketing-host-prod/publish-gate";
import { loadServer } from "./load";

export type Facts = { approved: boolean; paid: boolean };
export const NOTHING: Facts = { approved: false, paid: false };
type Store = MarketingStore;

/** The worker service's records, loaded as Node loads them: a static
 * import pulls the service and its database into the page's bundle. */
const records = async () => (await loadServer<
  typeof import("./social-view-node")>("social-view-node.ts"))
  .serviceRecords();

/** The order is paid: by its sign-up order, or by the social order's
 * own record, which only the verified payment event writes. */
export async function orderPaid(s: Store, client: string,
  order: string): Promise<boolean> {
  const g = await s.get(client, "signup-order", order);
  if (g.ok && g.record.state === "paid") return true;
  const f = await (await records())?.get<{ paid?: boolean }>("social-facts",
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

/** Posts of a social order: each one approved by the client's yes, or by
 * their 48 hour silence (4ry: the order's job records that only once the
 * preview e-mail has really gone), and the order paid. */
export async function piecesFacts(s: Store, client: string, order: string,
  piece?: string): Promise<Facts> {
  const r = await (await records())?.get<{ pieces: { id: string;
    status: string; approvedBy?: string }[] }>("social-order",
    `${client}/${order}`);
  const rows = (r?.pieces ?? []).filter((p) => !piece || p.id === piece);
  return { approved: rows.length > 0 && rows.every((p) =>
    p.status === "approved"
    && (p.approvedBy === "client" || p.approvedBy === "silence")),
    paid: await orderPaid(s, client, order) };
}

/** An ad creative stands in the ad plan of an order: it needs the
 * client's signed-in approval of it (never silence) and the paid order. */
async function adFacts(client: string, ref: string):
Promise<Facts | null> {
  const r = serviceRecords();
  type Ads = { creatives?: Record<string, { status: string; how?: string;
    creative: { media?: { file?: string } } }> };
  for (const { key, value } of await r?.list<Ads>("ads-order") ?? []) {
    if (!key.startsWith(`${client}/`)) continue;
    const c = Object.values(value.creatives ?? {}).find((x) =>
      x.creative.media?.file === ref);
    if (!c) continue;
    const order = await r!.get<{ paid?: boolean }>("ads-order-config", key);
    return { approved: c.status === "approved"
      && c.how === "client-signed-in", paid: order?.paid === true };
  }
  return null;
}

/** A kept file: "own" when it is the client's own upload (not our work),
 * else the facts of the ad or the post that carries it. */
export async function refFacts(s: Store, client: string, ref: string):
Promise<Facts | "own"> {
  const intake = await s.get(client, "intake", client);
  if (intake.ok && intake.record.files.some((f) => f.ref === ref)) {
    return "own";
  }
  const ad = await adFacts(client, ref);
  if (ad) return ad;
  const posts = await s.list(client, "post", (p) => p.media.includes(ref));
  let best = NOTHING;
  for (const p of posts.ok ? posts.records : []) {
    const f = await postFacts(s, client, p.record);
    if (f.approved && f.paid) return f;
    best = f;
  }
  return best;
}

/** A logo package: the client's own pick is their yes; paid by the
 * order's record or its verified `paid` event. */
export async function logoFacts(s: Store, client: string,
  order: string): Promise<Facts> {
  const r = await records();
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
  const posts = await (await records())?.get("social-order",
    `${client}/${order}`);
  return posts ? piecesFacts(s, client, order)
    : logoFacts(s, client, order);
}
