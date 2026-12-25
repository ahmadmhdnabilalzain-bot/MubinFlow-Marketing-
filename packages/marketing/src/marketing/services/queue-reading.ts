// The door of the queue's list: whose queue, and which clients.
import { marketingDoor } from "./common";
import { marketingOk } from "../ports";
import { marketingStampShown } from "./queue-silence";
import { MarketingQueueIn } from "./queue-input";
import { marketingClientQueue } from "./queue-list";
import type { MarketingQueueEntry } from "./queue-view";
import {
  marketingActRefuse, type MarketingActAnswer,
  type MarketingActPorts,
} from "./queue-types";

const ROLES = ["client-owner", "client-member", "operator"] as const;

/** The queue of the signed-in person: a client's user reads that
 * client only; the operator reads one client or all. */
export async function marketingQueueList(
  p: MarketingActPorts, input: unknown,
): Promise<MarketingActAnswer<{ entries: MarketingQueueEntry[] }>> {
  const d = marketingDoor(MarketingQueueIn, input);
  if (!d.ok) return d;
  const me = await p.identity.current(d.value.session);
  if (me?.ok === false && me.code === "not-signed-in") {
    return marketingActRefuse("not-signed-in", "no such session");
  }
  if (me?.ok !== true || typeof me.signer?.role !== "string") {
    return marketingActRefuse("internal-error",
      "identity returned no signer for this session");
  }
  const day = await p.clock.localDate();
  if (!day.ok) return marketingActRefuse("no-clock", day.message);
  const clients = await clientsOf(p, me.signer.role === "operator",
    d.value.client ?? me.client);
  if (!clients.ok) return clients;
  const entries: MarketingQueueEntry[] = [];
  for (const c of clients.list) {
    const ok = await p.identity.require(d.value.session, c, ROLES);
    if (!ok.ok) return marketingActRefuse(ok.code, ok.message);
    const q = await marketingClientQueue(p.store, p.clock, c, ok.signer,
      day.date);
    if (!q.ok) return q;
    entries.push(...q.entries);
    // a client's seat is the screen: what it shows has been shown
    if (ok.signer.role !== "operator") {
      const now = await p.clock.now();
      if (now.ok) await marketingStampShown(p.store, c, q.entries.filter(
        (e) => e.kind === "action" && e.for === "client").map((e) => e.id),
      now.instant);
    }
  }
  return marketingOk({ entries });
}

async function clientsOf(p: MarketingActPorts, operator: boolean,
  named: string | null | undefined):
  Promise<MarketingActAnswer<{ list: string[] }>> {
  if (named) return marketingOk({ list: [named] });
  if (!operator) {
    return marketingActRefuse("not-this-client", "no client named");
  }
  const all = await p.store.operatorViewClientIds();
  return all.ok ? marketingOk({ list: all.clients })
    : marketingActRefuse("store-failed", all.message);
}
