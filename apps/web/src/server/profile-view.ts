// The client's own profile page (LEDGER 4zq): the seat's own client
// only, whatever the form says.
import type { MarketingDossier } from "@payroll/contract";
import { seatFor } from "./data/common";
import { kit } from "./host";
import type { Seat } from "./seat";
import { loadServer } from "./load";
import type { ProfileAct } from "./profile-node";
import { records } from "./chat";

const node = () => loadServer<typeof import("./profile-node")>(
  "profile-node.ts");

async function host() {
  const k = await kit();
  const m = await node();
  return { m, h: { ports: k.ports,
    records: await m.profileRecords(k.prod, records) } };
}

export async function profileFor(seat: Seat, client: string):
Promise<{ ok: true; value: MarketingDossier } | { ok: false;
  code: string; message: string }> {
  const s = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!s.ok) return s;
  const { m, h } = await host();
  return { ok: true, value: await m.profileOf(h, client) };
}

/** Only the owner of the account changes or removes a line. */
export async function changeProfileFor(seat: Seat, client: string,
  a: ProfileAct) {
  const s = await seatFor(seat, client, ["client-owner"]);
  if (!s.ok) return false;
  const { m, h } = await host();
  return m.profileAct(h, client, a);
}

/** The same store for the page of what was learnt from comments. */
export const profileStoreForSeat = async () => (await host()).h.records;
