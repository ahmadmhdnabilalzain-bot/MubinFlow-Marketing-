// The owner's desk for what the last seat sent up (LEDGER 4td, 4ra):
// a refund, a change of price, an exception. Separate from the
// read-only dashboard, like /sign. Only the owner's seat (MARKETING_
// OWNER_EMAILS) reads or answers; the answer is typed, filed once and
// sent to the client in both languages by `marketingDecide`, which logs
// it as an owner-answer record.
import { marketingDecide } from "@payroll/marketing/marketing";
import { kit } from "../host";
import { isOwnerSeat } from "../owner/access";
import type { Seat } from "../seat";

export type Pending = { client: string; id: string; entry: string;
  topic: string; at: string; promisedDays: number; message: string;
  draft: { en: string; ar: string };
  answer: { kind: string; at: string } | null };
type Out<T> = { ok: true; value: T } | { ok: false; code: string;
  message: string };
const no = (code: string, message: string) =>
  ({ ok: false as const, code, message });
export const WORDS = ["approve", "decline", "reply"] as const;
export type Word = (typeof WORDS)[number];

/** Every decision, open ones first, newest first. */
export async function pendingDecisions(seat: Seat):
Promise<Out<Pending[]>> {
  if (!isOwnerSeat(seat)) return no("not-found", "there is nothing here");
  const s = (await kit()).ports.store;
  const all = await s.operatorViewClientIds();
  if (!all.ok) return no("unavailable", all.message);
  const out: Pending[] = [];
  for (const client of all.clients) {
    const ds = await s.list(client, "owner-decision");
    const as = await s.list(client, "owner-answer");
    const es = await s.list(client, "support-entry",
      (e) => e.state === "closed");
    if (!ds.ok) continue;
    const shut = new Set(es.ok ? es.records.map((e) => e.record.id) : []);
    const done = new Map((as.ok ? as.records : []).map((a) =>
      [a.record.decision, a.record]));
    for (const { record: d } of ds.records) {
      const a = done.get(d.id);
      // closed by the agent's later answer: nothing is left to decide
      if (!a && shut.has(d.entry)) continue;
      out.push({ client, id: d.id, entry: d.entry, topic: d.topic,
        at: d.at, promisedDays: d.promisedDays, message: d.message,
        draft: d.draft, answer: a ? { kind: a.kind, at: a.at } : null });
    }
  }
  return { ok: true, value: out.sort((a, b) =>
    Number(a.answer !== null) - Number(b.answer !== null)
    || b.at.localeCompare(a.at)) };
}

/** The owner's typed decision. The word must be approve, decline or
 * reply; a reply carries the owner's own words in both languages. */
export async function decideSupport(seat: Seat, client: string,
  decision: string, form: { word: string; en?: string; ar?: string }):
Promise<Out<true>> {
  if (!isOwnerSeat(seat)) return no("not-found", "there is nothing here");
  const word = form.word.trim().toLowerCase();
  const kind = WORDS.find((w) => w === word);
  if (!kind) return no("wrong-word", "type approve, decline or reply");
  const k = await kit();
  const r = await marketingDecide({ store: k.ports.store,
    now: () => new Date().toISOString() }, { client, decision,
    by: seat.signer.userId, ...(kind === "reply" ? { kind,
      en: form.en ?? "", ar: form.ar ?? "" } : { kind }) });
  return r.ok ? { ok: true, value: true }
    : no(r.code, r.message);
}
