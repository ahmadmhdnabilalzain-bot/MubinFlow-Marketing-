// Publishing to a client's channel is a delivery (LEDGER 4kv): it needs
// the client's own yes on record and the payment on record. The yes is
// their release of this post's action, or their own standing release;
// silence and an agent acting alone are not their yes.
import type {
  MarketingConnector, MarketingStore,
} from "@payroll/marketing/marketing";

/** Whether this post may go out for this client. */
export async function mayPublish(store: MarketingStore, client: string,
  post: string): Promise<boolean> {
  const paid = await store.list(client, "signup-order",
    (o) => o.state === "paid");
  if (!paid.ok || paid.records.length === 0) return false;
  const acts = await store.list(client, "action",
    (a) => a.payload.type === "post" && a.payload.ref === post);
  if (!acts.ok) return false;
  for (const { record } of acts.records) {
    const by = record.allowedBy;
    if (by.by === "standing") return true;
    if (by.by !== "person") continue;
    const rel = await store.get(client, "release", by.release);
    if (rel.ok && rel.record.personKind === "client"
      && !rel.record.withdrawnAt) return true;
  }
  return false;
}

/** The connector the publishing worker gets. */
export function deliveryGate(inner: MarketingConnector,
  store: MarketingStore): MarketingConnector {
  const publish: MarketingConnector["publish"] = async (cap, client, i) =>
    await mayPublish(store, client, i.post.id)
      ? inner.publish(cap, client, i)
      : { ok: false, code: "not-permitted", message: "the post goes out "
        + "once the client has approved it and the order is paid" } as never;
  return { ...inner, publish };
}
