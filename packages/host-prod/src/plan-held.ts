// Why a client's planned work cannot run now, or null. `talksWalk`: its
// open talks are walked all the same (no set-up, or not priced).
import { HELD_TO } from "../../../tools/lib/held-to.mjs";
import {
  marketingHeldAlarm, marketingHeldOver, marketingReadView,
} from "@payroll/marketing/marketing";
import type { ProdHost } from "./build";
import { opened } from "./open-client";
import { walkBlocked } from "./stopped";

export async function planHeld(h: ProdHost, client: string,
  period: string): Promise<{ why: string; talksWalk: boolean } | null> {
  const v = await marketingReadView(h.ports, h.ports.store, client, period);
  const open = await opened(h, client);
  if (v.ok && v.view.setupMissing) {
    return { why: open.ok ? "the set-up is missing" : open.message,
      talksWalk: true };
  }
  const priced = `unpriced ${client}`;
  if (!open.ok) {
    const sw = await h.ports.store.get(client, "switch", client);
    if (!sw.ok) return { why: open.message, talksWalk: false };
    await marketingHeldAlarm(h.ports.store, client, priced, "your work",
      "No planned work runs: the operator has set no cost table, so this "
      + "client is not priced.", h.time.iso(), "run", HELD_TO);
    return { why: open.message, talksWalk: true };
  }
  await marketingHeldOver(h.ports.store, client, priced,
    "the client is priced", h.time.iso());
  const stuck = await walkBlocked(h, client, period);
  if (!stuck) return null;
  // a paid order's talks wait for no scope (no month is planned for it)
  const paid = await h.ports.store.list(client, "signup-order",
    (o) => o.state === "paid");
  return { why: stuck, talksWalk: paid.ok && paid.records.length > 0 };
}
