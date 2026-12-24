// Publishing to a client's channel is a delivery (LEDGER 4kv): it needs
// the client's own yes on record and that order's payment. The yes is
// their release of this post's action, their own standing release, or
// their 48 hour silence on a social post (4ry, counted from the sent
// e-mail by the release that records it). An agent acting alone is not a
// yes. Our own agency's posts go on the owner's own yes, unpaid.
import type {
  MarketingConnector, MarketingStore,
} from "@payroll/marketing/marketing";
import {
  marketingOrderPlanKey, marketingPeriodHas, type MarketingPost,
} from "@payroll/contract";
import { isOwnOrder } from "@payroll/marketing-worker-service/own-order";

const SILENCE_HOURS = 48;
type Post = Pick<MarketingPost, "id" | "builtFrom" | "dueAt">;

/** The orders that stand for one plan key. One replaced by a change of
 * dates can never be paid, and the study fee is not the month's payment;
 * once one of the others is paid the key is paid (as pay-period.ts reads
 * it). With none standing, all are kept, so the post is held. */
async function periodOrders(store: MarketingStore, client: string,
  period: string | undefined): Promise<string[]> {
  if (!period) return [];
  const got = await store.list(client, "signup-order",
    (o) => marketingOrderPlanKey(o) === period);
  if (!got.ok) return [];
  const all = got.records.map(({ record }) => record);
  const live = all.filter((o) => !o.replacedBy && o.tier !== "study");
  const paid = live.filter((o) => o.state === "paid");
  return (paid.length ? paid : live.length ? live : all).map((o) => o.id);
}

/** The orders behind a post: by the released documents it is built from
 * and the jobs those were made for. Every month files the same names and
 * versions, so a document of a period counts only when the post's day is
 * in it; one with no period counts where no period's document does. A
 * document of no job (the monthly calendar) belongs to the sign-up order
 * for its period. */
export async function ordersOfPost(store: MarketingStore, client: string,
  post: Post): Promise<string[]> {
  const docs = await store.list(client, "document", (d) =>
    d.envelope.status === "released" && post.builtFrom.some((r) =>
      r.artifact === d.envelope.artifact
      && r.version === d.envelope.version));
  if (!docs.ok) return [];
  const all = docs.records.map(({ record }) => record);
  const mine = post.builtFrom.flatMap((r) => {
    const of = all.filter((d) => d.envelope.artifact === r.artifact
      && d.envelope.version === r.version);
    const dated = of.filter((d) => d.period
      && marketingPeriodHas(d.period, post.dueAt));
    return dated.length ? dated : of.filter((d) => !d.period);
  });
  const orders = new Set<string>();
  for (const record of mine) {
    if (!record.jobNumber) {
      for (const id of await periodOrders(store, client, record.period)) {
        orders.add(id);
      }
      continue;
    }
    const job = await store.get(client, "job", record.jobNumber);
    if (job.ok && job.record.order) orders.add(job.record.order);
  }
  return [...orders];
}

async function released(store: MarketingStore, client: string,
  post: string, own: boolean): Promise<boolean> {
  const acts = await store.list(client, "action",
    (a) => a.payload.type === "post" && a.payload.ref === post);
  if (!acts.ok) return false;
  for (const { record } of acts.records) {
    const by = record.allowedBy;
    if (by.by === "standing") return true;
    if (by.by === "silence-rule" && by.hours >= SILENCE_HOURS) return true;
    if (by.by !== "person") continue;
    const rel = await store.get(client, "release", by.release);
    if (rel.ok && !rel.record.withdrawnAt
      && (rel.record.personKind === "client" || own)) return true;
  }
  return false;
}

/** The two facts behind one post. */
export async function postFacts(store: MarketingStore, client: string,
  post: Post): Promise<{ approved: boolean; paid: boolean }> {
  const orders = await ordersOfPost(store, client, post);
  const own = orders.length > 0 && orders.every(isOwnOrder);
  // every order behind it must be paid, not any one
  let paid = orders.length > 0;
  for (const o of orders) {
    if (isOwnOrder(o)) continue;
    const g = await store.get(client, "signup-order", o);
    if (!g.ok || g.record.state !== "paid") paid = false;
  }
  return { approved: await released(store, client, post.id, own), paid };
}

/** The connector the publishing worker gets. */
export function deliveryGate(inner: MarketingConnector,
  store: MarketingStore): MarketingConnector {
  const publish: MarketingConnector["publish"] = async (cap, client, i) => {
    const f = await postFacts(store, client, i.post);
    return f.approved && f.paid ? inner.publish(cap, client, i)
      : { ok: false, code: "not-permitted", message: "the post goes out "
        + "once it is approved and its order is paid" } as never;
  };
  return { ...inner, publish };
}
