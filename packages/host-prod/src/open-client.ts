// Opening a client: what a walk needs beyond what sign-up and set-up
// write. The profile, the content choice, the budgets, the scope and
// the settings are the client's own; the walk also needs the client's
// switch, its capability records and a copy of the operator's cost
// table, default mix and published figures (the capability rows follow
// each platform's link, see capabilities.ts). Nothing of a sample client
// is taken. Idempotent, audited, and the walk asks `opened` first.
import { MarketingSigner } from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
} from "@payroll/marketing/marketing";
import type { ProdHost } from "./build";
import { OPERATOR } from "./operator";

type Code = "not-permitted" | "no-profile" | "unavailable";
export type Opened = MarketingAnswer<{ already: boolean }, Code>;

const TABLES = ["cost-table", "default-mix", "published-figures"] as const;

/** Whether a client is opened, and the named reason when it is not. */
export async function opened(h: Pick<ProdHost, "ports">, client: string):
Promise<{ ok: true } | { ok: false; message: string }> {
  const s = await h.ports.store.get(client, "switch", client);
  if (!s.ok) return { ok: false, message: "the client is not opened: "
    + "it has no switch (openClient has not run for it)" };
  const t = await h.ports.store.list(client, "cost-table");
  return t.ok && t.records.length > 0 ? { ok: true } : { ok: false,
    message: "the client is not priced: the operator has set no cost "
    + "table (the demonstration figures price no real client)" };
}

async function copyTables(h: ProdHost, client: string) {
  for (const c of TABLES) {
    const have = await h.ports.store.list(client, c);
    if (have.ok && have.records.length > 0) continue;
    const mine = await h.ports.store.list(OPERATOR, c);
    const top = mine.ok ? mine.records.map((r) => r.record as never as
      { version: number }).sort((a, b) => a.version - b.version).pop()
      : undefined;
    // no cost table yet: the client is opened, and not priced
    if (!top) { if (c === "cost-table") continue;
      return `the operator's ${c} is not set`; }
    const w = await h.ports.store.create(client, c, top as never);
    if (!w.ok && w.code !== "exists") return `${c}: ${w.message}`;
  }
  return null;
}

/** The client's settings as they start: replies not chosen, Arabic
 * checked. Without the record no work of the client can be read. */
async function firstSettings(h: ProdHost, client: string) {
  const w = await h.ports.store.create(client, "settings", { client,
    replies: null, arabicCheck: true, changedAt: h.time.iso() });
  return w.ok || w.code === "exists" ? null : `settings: ${w.message}`;
}

/** Opens a client for the walk. `by` is the person the first switch is
 * put down to: the client's owner, from sign-up's completion. */
export async function openClient(h: ProdHost, client: string,
  by: unknown): Promise<Opened> {
  const who = MarketingSigner.safeParse(by);
  if (!who.success) return marketingRefuse("not-permitted",
    "a signer opens a client");
  const sw = await h.ports.store.get(client, "switch", client);
  if (sw.ok) {
    await copyTables(h, client);
    await firstSettings(h, client);
    return marketingOk({ already: true });
  }
  const profile = await h.ports.store.get(client, "profile", client);
  if (!profile.ok) return marketingRefuse("no-profile", "the profile is "
    + "not set up yet: set-up comes before opening");
  const bad = await copyTables(h, client)
    ?? await firstSettings(h, client);
  if (bad) return marketingRefuse("unavailable", bad);
  const at = h.time.iso();
  const w = await h.ports.store.create(client, "switch", { client,
    review: "on", planApproved: false, pauses: [], level: 0,
    changedBy: who.data, changedAt: at });
  if (!w.ok && w.code !== "exists") return marketingRefuse("unavailable",
    w.message);
  await h.ports.audit.append(client, { who: { kind: "signer",
    signer: who.data }, at, kind: "switch", refersTo: [
    crypto.randomUUID()], idempotencyKey: `open:${client}` });
  return marketingOk({ already: false });
}
