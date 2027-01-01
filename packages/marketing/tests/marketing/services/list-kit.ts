// A client's intake list, complete or short of named lines.
import { marketingChatKey } from "@payroll/contract";
import {
  marketingBriefHash, marketingIntakeOpen, marketingReadApply,
  marketingStandingPrint, marketingReadLines, type MarketingStore,
} from "../../../src/marketing";
import { marketingIntakeLine }
  from "../../../src/marketing/services/intake-lines";
import { inFull } from "./intake-chat-kit";
import { LICENCE } from "./true-answers";

const AT = "2026-12-07T09:00:00.000Z";
const RECORDS = ["assets", "deliverables"];
const HASH = "a".repeat(64);
/** The lines a maker reads by their shape; the rest are words. */
export const SHAPED: Readonly<Record<string, string>> = {
  names: "Noor Oven", language: "english", licence: LICENCE,
  publicPhone: "+971 4 555 0182", publicEmail: "hello@noor-oven.example" };

/** A value a line may hold: a line with a list takes one of its names. */
export function valueOf(service: any, field: string): string {
  const q = marketingIntakeLine(service, field);
  return SHAPED[field] ?? q?.oneOf?.[0]
    ?? (q?.ruled ? inFull(service, field) : "Said by the client");
}

/** A logo line of a list stands on a file the client attached. */
export function attachLogo(st: any) {
  if (!st.floor.logoFiles) return;
  const ref = "evidence/logo.svg";
  st.uploads = [{ name: "logo.svg", ref, read: true, summary: "Their logo.",
    at: AT }];
  st.floor.logoFiles.file = ref;
}

/** The closing reader's yes to every line, as each value stands. */
export function readWhole(st: any) {
  const read = marketingReadApply(st, marketingReadLines(st)
    .map((l) => ({ field: l.field, whole: true,
      proven: "yes" as const })));
  if ("error" in read) throw new Error(read.error);
  st.review = { enough: true, gaps: [], later: [], by: "account-manager",
    briefVersion: 1, scenario: "new", at: AT, whole: read.whole };
  st.review.print = marketingStandingPrint(st);
}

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
      st.floor[f] = { value: valueOf(st.service, f), at: AT,
        ...(unsaid.includes(f) ? {} : { said: "0" }) };
    }
  }
  attachLogo(st);
  readWhole(st);
  // their one yes, to the brief as it stands
  st.briefYes = { order, at: AT, by: client, hash: marketingBriefHash(st) };
  const key = marketingChatKey(client, service);
  const had = await store.get(client, "intake-chat", key);
  const w = had.ok
    ? await store.replace(client, "intake-chat", st, had.version)
    : await store.create(client, "intake-chat", st);
  if (!w.ok) throw new Error(w.message);
  if (st.confirmedAt) await onOrder(store, client, order, st.briefYes);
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
