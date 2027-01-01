// A client's intake list, complete or short of named lines.
import { marketingChatKey } from "@payroll/contract";
import {
  marketingBriefHash, marketingIntakeOpen, marketingReadApply,
  marketingStandingPrint, marketingReadLines, type MarketingStore,
} from "@payroll/marketing/marketing";
import { attachLogo, valueOf }
  from "../../marketing/tests/marketing/services/list-kit";

const AT = "2026-12-07T09:00:00.000Z";
const RECORDS = ["assets", "deliverables"];
const HASH = "a".repeat(64);
export async function giveList(store: MarketingStore, client: string,
  order: string, service: string, without: string[] = [],
  unsaid: string[] = [], yes = true) {
  const st: any = { client, order, service, status: "confirmed",
    scenario: null, turns: [], floor: {}, benchmarks: [],
    brief: {}, briefVersion: 1, uploads: [],
    assetsMissing: { copy: false, photos: false, logo: false },
    deliverables: { list: ["x"], sha256: HASH, confirmedSha256: HASH,
      confirmedAt: AT }, study: null, ready: true,
    ...(yes ? { confirmedAt: AT } : {}),
    startedAt: AT };
  for (const f of marketingIntakeOpen(st)) {
    if (!RECORDS.includes(f) && !without.includes(f)) {
      st.floor[f] = { value: valueOf(service, f), at: AT,
        ...(unsaid.includes(f) ? {} : { said: "0" }) };
    }
  }
  attachLogo(st);
  // their one yes, to the brief as it stands
  // the closing reader's yes to every line
  const read = marketingReadApply(st, marketingReadLines(st)
    .map((l) => ({ field: l.field, whole: true,
      proven: "yes" as const })));
  if ("error" in read) throw new Error(read.error);
  st.review = { enough: true, gaps: [], later: [], by: "account-manager",
    briefVersion: 1, scenario: "new", at: AT, whole: read.whole };
  st.review.print = marketingStandingPrint(st);
  st.briefYes = { order, at: AT, by: client, hash: marketingBriefHash(st) };
  const key = marketingChatKey(client, service);
  const had = await store.get(client, "intake-chat", key);
  const w = had.ok
    ? await store.replace(client, "intake-chat", st, had.version)
    : await store.create(client, "intake-chat", st);
  if (!w.ok) throw new Error(w.message);
  if (st.confirmedAt) await onOrder(store, client, order, st.briefYes);
}

/** The stand-in client's answers to every line of one service's list, for
 * an order whose chat has not had the client's yes (5dp). What a chat of
 * this order already holds stays as said; what sign-up prefilled counts
 * as confirmed. */
export async function completeList(store: MarketingStore, client: string,
  order: string, service: string) {
  const key = marketingChatKey(client, service as "website");
  const had = await store.get(client, "intake-chat", key);
  const mine: any = had.ok && had.record.order === order
    ? had.record : undefined;
  if (mine?.confirmedAt) return;
  await giveList(store, client, order, service);
  if (!mine) return;
  const now = await store.get(client, "intake-chat", key);
  if (!now.ok) throw new Error(now.message);
  const got: any = now.record;
  const floor = Object.fromEntries(Object.entries<object>(mine.floor)
    .map(([f, v]) => [f, { said: "0", ...got.floor[f], ...v }]));
  const kept = await store.replace(client, "intake-chat", { ...got,
    ...mine, prefilled: got.prefilled, confirmedAt: got.confirmedAt,
    deliverables: got.deliverables, assetsMissing: got.assetsMissing,
    directionPicked: got.directionPicked,
    floor: { ...got.floor, ...floor } }, now.version);
  if (!kept.ok) throw new Error(kept.message);
}

/** The yes on the order too, where it is on file, as Approve leaves it. */
async function onOrder(store: any, client: string, order: string,
  { order: _o, ...yes }: Record<string, string>) {
  const r = await store.get(client, "signup-order", order);
  if (!r.ok || r.record.briefYes) return;
  const w = await store.replace(client, "signup-order",
    { ...r.record, briefYes: yes }, r.version);
  if (!w.ok) throw new Error(w.message);
}
