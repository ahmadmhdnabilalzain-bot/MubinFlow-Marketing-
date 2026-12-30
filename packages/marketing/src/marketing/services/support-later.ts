// The agent is asked again while the owner has not answered. What it
// now settles goes to the client once, passed by another seat.
import type {
  MarketingOwnerDecision, MarketingSupportEntry,
} from "@payroll/contract";
import type { MarketingStore } from "../ports/store";
import type { MarketingSupportDrafter } from "./support-answer";
import {
  marketingSupportAsked as asked, marketingSupportLine as line,
  marketingSupportSaid as said,
} from "./support-asked";
import { marketingSupportQueue } from "./support-release";
import { marketingSupportReader } from "./support-seats";
import {
  marketingSupportPassedBy, marketingSupportSay,
} from "./support-words";

type Env = { store: MarketingStore; now: () => string };

/** The words another seat lets out now, or null. */
async function passed(draft: MarketingSupportDrafter,
  e: MarketingSupportEntry) {
  const writer = e.escalatesTo ?? e.seat;
  const reader = writer === e.seat ? marketingSupportReader(e) : e.seat;
  const base = { round: 2, client: e.client,
    matter: e.matter, topic: e.topic, lang: e.lang,
    email: e.email, order: e.order, message: e.message, final: true };
  const d = await asked(draft, { ...base, seat: writer, from: e.seat,
    note: "The client still waits for management's decision. Answer only "
      + "if the matter can be settled now." });
  if (!d.ok || !d.settled || !said(d)) return null;
  const words = { en: line(d.en), ar: line(d.ar) };
  const r = await asked(draft, { ...base, seat: reader, from: writer,
    note: "Pass this reply only if it settles the matter as it stands: "
      + marketingSupportSay(words) });
  return r.ok && r.settled ? { words, writer, reader } : null;
}

/** Asks once for each step of the slow clock; true where an answer went
 * out. `due` is how many askings the clock has come to. */
export async function marketingSupportLater(env: Env,
  draft: MarketingSupportDrafter, e: MarketingSupportEntry,
  od: MarketingOwnerDecision, due: number): Promise<boolean> {
  const had = await env.store.list(e.client, "support-reply",
    (x) => x.entry === e.id && x.round === 3);
  if (!had.ok || had.records.length >= due) return false;
  const at = env.now();
  await env.store.create(e.client, "support-reply", {
    id: `${e.id}/s3-${had.records.length + 1}`, entry: e.id,
    client: e.client, round: 3, seat: e.escalatesTo ?? e.seat,
    outcome: "deferred", until: at, at });
  const got = await passed(draft, e);
  if (!got) return false;
  const message = `reply-${e.id}-later`;
  const made = await env.store.create(e.client, "support-reply", {
    id: `${e.id}/r7`, entry: e.id, client: e.client, round: 7,
    seat: got.writer, outcome: "answered", message, at,
    passed: marketingSupportPassedBy(got.words, e.lang, got.reader, od.id) });
  if (!made.ok && made.code !== "exists") return false;
  return marketingSupportQueue(env, e, message, got.words);
}
