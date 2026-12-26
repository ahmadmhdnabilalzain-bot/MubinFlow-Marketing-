// A support seat that gives nothing usable, or fails, is one unanswered
// ask on the one clock: 10 minutes, an hour, six hours, then every six,
// without end. After the third the account manager is told once. Only a
// refusal before the call, for the spend cap, is something else.
import type {
  MarketingSupportEntry, MarketingSupportReply,
} from "@payroll/contract";
import { marketingTalkWakeSlot } from "@payroll/engine/marketing";
import type { MarketingStore } from "../ports/store";
import { marketingHeldAlarm } from "./talks-held";

/** Failed asks before the account manager is told. */
export const MARKETING_SILENT_TOLD = 3;

const silents = (prior: readonly MarketingSupportReply[], round: number) =>
  prior.filter((r) => r.round === round && r.id.includes("/s"));

/** The rows of an entry's silence, oldest first: a new one only after
 * the last was answered. */
async function rows(store: MarketingStore, e: MarketingSupportEntry) {
  const l = await store.list(e.client, "alarm", (a) =>
    a.kind === "talk-held"
    && (a.subject === `support ${e.id}`
      || a.subject.startsWith(`support ${e.id} #`)));
  if (!l.ok) throw new Error(l.message);
  return l.records.sort((a, b) =>
    a.record.raisedAt.localeCompare(b.record.raisedAt));
}

/** The account manager's words on a row, not yet put to the seat: they
 * ask it at once. */
export async function marketingSupportTold(store: MarketingStore,
  e: MarketingSupportEntry, prior: readonly MarketingSupportReply[],
  round: number): Promise<string | undefined> {
  const said = (await rows(store, e)).at(-1)?.record.answer;
  const last = silents(prior, round).map((r) => r.at).sort().at(-1);
  return said && (!last || said.at >= last) ? said.words : undefined;
}

/** Files one unanswered ask; false where the store would not. */
export async function marketingSupportSilent(env: { store: MarketingStore;
  now: () => string }, e: MarketingSupportEntry, seat: string,
round: number, prior: readonly MarketingSupportReply[], why: string):
  Promise<boolean> {
  const had = silents(prior, round).map((r) => r.at).sort();
  const n = had.length + 1, at = env.now();
  const until = marketingTalkWakeSlot(had[0] ?? at, n > 1 ? at : undefined);
  const w = await env.store.create(e.client, "support-reply", {
    id: `${e.id}/s${round}-${n}`, entry: e.id, client: e.client, round,
    seat, outcome: "deferred", until, at });
  if (!w.ok && w.code !== "exists") return false;
  if (n < MARKETING_SILENT_TOLD) return true;
  const told = await rows(env.store, e);
  if (told.some((x) => x.record.answer === undefined
    && x.record.closedAt === undefined)) return true;
  const name = `support ${e.id}`;
  const subject = told.length ? `${name} #${told.length + 1}` : name;
  return marketingHeldAlarm(env.store, e.client, subject, name,
    `support entry ${e.id}: ${seat} gives no reply: ${why}`, at, "run");
}

/** Closes the row of a silence once a reply came. */
export async function marketingSupportHeard(env: { store: MarketingStore;
  now: () => string }, e: MarketingSupportEntry): Promise<boolean> {
  for (const { record, version } of await rows(env.store, e)) {
    if (record.closedAt !== undefined || record.answer !== undefined) {
      continue;
    }
    const w = await env.store.replace(e.client, "alarm",
      { ...record, closedAt: env.now() }, version);
    if (!w.ok) return false;
  }
  return true;
}
