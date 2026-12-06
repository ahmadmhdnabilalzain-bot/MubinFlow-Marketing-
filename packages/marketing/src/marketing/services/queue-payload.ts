// What an action carries: its payload body and the hash of it. Where
// the contract keeps the body in the `payload` collection, the hash is
// taken from that stored record, and an action whose body is not there
// is not judged. A post, a campaign or an audience has its own record,
// and the hash is the action's own.
import {
  MarketingPayloadBody, type MarketingAction,
} from "@payroll/contract";
import { marketingOk, type MarketingStoreOps } from "../ports";
import {
  marketingActRefuse, type MarketingActAnswer,
} from "./queue-types";

const KEPT: readonly string[] = MarketingPayloadBody.options
  .map((o) => o.shape.type.value);
const OWN = { post: "post", campaign: "campaign-spec",
  audience: "audience-spec" } as Record<string, string>;

/** The body of a payload (data) and the hash a release is made against. */
export type MarketingCarried = { hash: string; body: unknown };

/** Reads what the action carries, inside the caller's reads. */
export async function marketingPayloadOf(
  r: Pick<MarketingStoreOps, "get">, a: MarketingAction,
): Promise<MarketingActAnswer<{ carried: MarketingCarried }>> {
  if (KEPT.includes(a.payload.type)) {
    const got = await r.get(a.client, "payload", a.payload.ref);
    if (!got.ok || got.record.client !== a.client
      || got.record.ref.type !== a.payload.type) {
      return marketingActRefuse("facts-missing",
        "the payload of the action is not stored");
    }
    if (got.record.ref.hash !== a.payload.hash) {
      return marketingActRefuse("hash-changed",
        "the action and its stored payload disagree");
    }
    return marketingOk({ carried: { hash: got.record.ref.hash,
      body: got.record.body } });
  }
  const from = OWN[a.payload.type];
  const own = from === undefined ? null : await (r.get as (c: string,
    k: string, i: string) => Promise<{ ok: boolean; record?: unknown }>)(
    a.client, from, a.payload.ref);
  return marketingOk({ carried: { hash: a.payload.hash,
    body: own?.ok ? own.record ?? null : null } });
}
