// A release withdrawn by the same kind of person, until the action is
// carried out.
import { marketingOk, type MarketingStoreOps } from "../ports";
import {
  marketingActRefuse, marketingPersonKind, type MarketingActAnswer,
} from "./queue-types";

const OPEN = ["stored", "held", "awaiting-holder"];

/** Marks the release withdrawn; refused for another kind of person, a
 * release of another client or one already withdrawn, and once the
 * action is leased, done or closed. Runs in the caller's transaction. */
export async function marketingWithdrawStep(
  s: MarketingStoreOps, a: { client: string; release: string;
    action: string; kind: "client" | "operator" | null; now: string },
): Promise<MarketingActAnswer<{ release: string }>> {
  const got = await s.get(a.client, "release", a.release);
  if (!got.ok) return marketingActRefuse("not-found", "no such release");
  const r = got.record;
  if (r.client !== a.client) {
    return marketingActRefuse("not-this-client", "another client's");
  }
  if (r.personKind !== a.kind) {
    return marketingActRefuse("wrong-person",
      "only the same kind of person withdraws it");
  }
  if (!r.actions.some((x) => x.action === a.action)) {
    return marketingActRefuse("not-found", "it names no such action");
  }
  if (r.withdrawnAt !== undefined) {
    return marketingActRefuse("withdrawn", "it is withdrawn already");
  }
  const act = await s.get(a.client, "action", a.action);
  if (!act.ok || !OPEN.includes(act.record.state)) {
    return marketingActRefuse("not-withdrawable",
      "the action is being carried out or is closed");
  }
  const w = await s.replace(a.client, "release",
    { ...r, withdrawnAt: a.now }, got.version);
  return w.ok ? marketingOk({ release: r.id })
    : marketingActRefuse("store-failed", w.message);
}

/** The kind of person of a signer, for withdrawing. */
export const marketingKindOf = marketingPersonKind;
