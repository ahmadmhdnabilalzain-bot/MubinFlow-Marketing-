// A client's intake list, complete or short of named lines.
import { marketingChatKey } from "@payroll/contract";
import {
  marketingBriefHash, marketingIntakeOpen, type MarketingStore,
} from "@payroll/marketing/marketing";

const AT = "2026-12-07T09:00:00.000Z";
const RECORDS = ["assets", "deliverables"];
const HASH = "a".repeat(64);

export async function giveList(store: MarketingStore, client: string,
  order: string, service: string, without: string[] = [],
  unsaid: string[] = []) {
  const st: any = { client, order, service, status: "confirmed",
    scenario: null, turns: [], floor: {}, benchmarks: [],
    brief: {}, briefVersion: 1, uploads: [],
    assetsMissing: { copy: false, photos: false, logo: false },
    deliverables: { list: ["x"], sha256: HASH, confirmedSha256: HASH,
      confirmedAt: AT }, study: null, ready: true, confirmedAt: AT,
    startedAt: AT };
  for (const f of marketingIntakeOpen(st)) {
    if (!RECORDS.includes(f) && !without.includes(f)) {
      st.floor[f] = { value: "Said by the client", at: AT,
        ...(unsaid.includes(f) ? {} : { said: "0" }) };
    }
  }
  // their one yes, to the brief as it stands
  st.briefYes = { order, at: AT, by: client, hash: marketingBriefHash(st) };
  const key = marketingChatKey(client, service);
  const had = await store.get(client, "intake-chat", key);
  const w = had.ok
    ? await store.replace(client, "intake-chat", st, had.version)
    : await store.create(client, "intake-chat", st);
  if (!w.ok) throw new Error(w.message);
}
