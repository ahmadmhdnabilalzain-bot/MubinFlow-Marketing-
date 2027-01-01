// What waits for a signed-in person: documents the engine says the
// client must act on, stored actions that still need a person's
// release, and tasks an agent could not finish.
import { marketingOrdersOf } from "./order-of";
import type {
  MarketingAction, MarketingRelease, MarketingStoredDocument,
} from "@payroll/contract";
import {
  marketingClientFacts, marketingConditions, marketingLevel,
  marketingMayCarryOut,
  marketingMayCarryOutBatch, marketingNextSteps,
  type MarketingBatchInput, type MarketingHaveDoc,
} from "@payroll/engine/marketing";
import {
  marketingOk, type MarketingClock, type MarketingStoreOps,
} from "../ports";
import { marketingMajorOf } from "./queue-docs";
import { marketingPeriodAt } from "./period-at";
import { marketingBriefUnknownOf } from "./orchestrator-facts";
import {
  marketingStoredFactsOf,
} from "./stored-facts";
import { marketingClientOrders } from "./client-orders";
import {
  marketingGatherFacts, type MarketingFacts, type MarketingItemFacts,
} from "./queue-facts";
import {
  marketingActRefuse, marketingPersonKind, type MarketingActAnswer,
} from "./queue-types";
import { marketingAttentionShown } from "./toolhost-review";
import {
  marketingHeldFilmNote, marketingRegulatedOf, marketingSilenceNote,
  marketingSilenceSettingOf,
} from "./queue-silence";
import {
  marketingActionEntry, marketingDocumentEntry, marketingTaskEntry,
  type MarketingQueueEntry,
} from "./queue-view";
import { marketingKeptAll } from "./talks-read";

type Reads = Pick<MarketingStoreOps, "get" | "list">;
type Seat = { kind: "client" | "operator" | null; owner: boolean };
const OPEN = ["stored", "held", "awaiting-holder"];

function haveOf(d: MarketingStoredDocument): MarketingHaveDoc {
  const e = d.envelope;
  return { artifact: e.artifact, version: e.version, status: e.status,
    clientApproved: e.clientApproval !== undefined,
    ...(d.period === undefined ? {} : { period: d.period }),
    ...(d.key === undefined ? {} : { key: d.key }),
    reviewedBy: e.reviews.map((r) => r.by),
    ...(e.returns === undefined ? {} : { returns: e.returns }),
    approved: e.approval !== undefined };
}

async function documentEntries(r: Reads, client: string, today: string,
  seat: Seat): Promise<MarketingQueueEntry[]> {
  const period = await marketingPeriodAt(r, client, today) ?? "";
  const [docs, sw, sc, st, pr, book] = await Promise.all([
    r.list(client, "document"), r.get(client, "switch", client),
    r.get(client, "scope", period),
    r.list(client, "standing-release"), r.get(client, "profile", client),
    r.list(client, "signup-order")]);
  if (!docs.ok || !sw.ok || !sc.ok || !st.ok) return [];
  const lvl = marketingLevel({ review: sw.record.review,
    planApproved: sw.record.planApproved, pauses: sw.record.pauses });
  const held = marketingConditions({ inScope: sc.record.inScope,
    planIds: [], declared: [], clientFacts: marketingClientFacts(
      pr.ok ? (pr.record as { languages?: string[] }).languages ?? [] : []) });
  if (!lvl.ok || !held.ok) return [];
  const steps = marketingNextSteps(docs.records.map((d) =>
    haveOf(d.record)), { client, period, today,
    level: lvl.level, scope: sc.record.inScope, conditions: held.held,
    major: marketingMajorOf(docs.records.map((x) => x.record)),
    standing: st.records.map((x) => x.record),
    // each order's payment, read from the sign-up book (LEDGER 4lt)
    orders: book.ok ? book.records.map((x) => ({ id: x.record.id,
      paid: x.record.state === "paid" })) : [],
    briefUnknown: marketingBriefUnknownOf(docs.records.map((x) =>
      x.record)),
    ...marketingStoredFactsOf(docs.records.map((x) => x.record),
      await marketingClientOrders(r, client), today),
    ...(lvl.why ? { hold: lvl.why.reason === "paused" ? "paused" as const
      : "no-plan" as const } : {}) });
  if (!steps.ok) return [];
  return steps.steps.filter((s) => s.person === "client").map((s) => {
    // two orders' documents of one name: neither is shown as the other
    const found = docs.records.filter((x) => x.record.envelope.artifact
      === s.artifact && x.record.envelope.version === s.version
      && x.record.period === s.period && x.record.key === s.key);
    const d = marketingOrdersOf(found.map((x) => x.record)).length > 1
      ? undefined : found[0];
    return marketingDocumentEntry(client, s,
      seat.kind === "client" && seat.owner,
      d ? { status: d.record.envelope.status, body: d.record.body } : null);
  });
}

/** Which of the asked kinds still has to release: a kind has released
 * when the engine, given only that kind's releases, finds nothing wrong
 * with them and misses only the other kind's. */
function stillWaiting(a: MarketingAction, item: MarketingItemFacts,
  g: MarketingFacts, releases: MarketingRelease[],
  persons: readonly ("client" | "operator")[]) {
  if (persons.length < 2) return persons;
  return persons.filter((p) => {
    const mine = releases.filter((r) => r.personKind === p
      && r.actions.some((x) => x.action === a.id));
    if (mine.length === 0) return true;
    const own = marketingMayCarryOut({ action: a, flags: item.flags,
      releases: mine, facts: { ...item.facts, ...(item.usage
        ? { usage: item.usage } : {}), ...(g.spend ? { spend: g.spend }
        : {}) } });
    return own.ok || own.code !== "no-release";
  });
}

/** The actions, with their hashes, whose client's yes is kept while our
 * own gate check is finished (gate-kept.ts). */
async function keptYes(r: Reads, client: string): Promise<Set<string>> {
  const l = await r.list(client, "gate-result", (x) => x.kept !== undefined);
  return new Set(l.ok ? l.records.flatMap((x) => x.record.kept!.pairs
    .map((p) => `${p.action} ${p.hash}`)) : []);
}

async function actionEntries(r: Reads, client: string, seat: Seat,
  clock: Pick<MarketingClock, "localDate" | "now">):
  Promise<MarketingQueueEntry[]> {
  const acts = await r.list(client, "action", (a) => OPEN.includes(a.state));
  const rels = await r.list(client, "release");
  if (!acts.ok || !rels.ok || acts.records.length === 0) return [];
  const every = acts.records.map((x) => x.record);
  const g = await marketingGatherFacts(r, clock, client, every);
  if (!g.ok) return [];
  // what waits: an action that awaits a person, a held one, a flagged one
  const list = every.filter((a) => a.allowedBy.by === "awaiting"
    || a.state === "held" || g.facts.items.get(a.id)!.flags.length > 0);
  if (list.length === 0) return [];
  const releases = rels.records.map((x) => x.record);
  // a yes we have and are still checking is not asked for twice
  const mine = seat.kind === "client" ? await keptYes(r, client) : new Set();
  const now = await clock.now();
  const sil = { ...await marketingSilenceSettingOf(r, client),
    regulated: await marketingRegulatedOf(r, client),
    now: now.ok ? now.instant : "" };
  const input: MarketingBatchInput = { usage: g.facts.usage,
    ...(g.facts.spend ? { spend: g.facts.spend } : {}),
    items: list.map((a) => ({ action: a, releases,
      flags: g.facts.items.get(a.id)!.flags,
      facts: g.facts.items.get(a.id)!.facts })) };
  const out = marketingMayCarryOutBatch(input);
  if (!out.ok) return [];
  return Promise.all(out.results.flatMap((x) => {
    const a = list.find((y) => y.id === x.action) as MarketingAction;
    const ans = x.answer;
    // held by something that no longer asks anyone: the operator's
    if (ans.ok && a.state === "held" && a.allowedBy.by !== "person") {
      return [marketingActionEntry(r, a, { person: "operator",
        canAct: seat.kind === "operator", why: { code: "held",
          message: "Held: release it or leave it.",
          flags: g.facts.items.get(a.id)!.flags } })];
    }
    if (ans.ok || !("persons" in ans) || !ans.persons) return [];
    const item = g.facts.items.get(a.id)!;
    const asked = mine.has(`${a.id} ${a.payload.hash}`)
      ? ans.persons.filter((p) => p !== "client") : ans.persons;
    return stillWaiting(a, item, g.facts, releases, asked)
      .map(async (p) => marketingActionEntry(r, a, { person: p,
      canAct: seat.kind === p && (p !== "client" || seat.owner),
      why: { code: ans.code, message: ans.message, flags:
        g.facts.items.get(a.id)!.flags },
      ...(item.facts.attentionHold === true ? { attention:
        await marketingAttentionShown(r, client, a.item,
          { jobNumber: a.jobNumber }) } : {}),
      silence: marketingHeldFilmNote(item.facts.attentionHold === true)
        ?? marketingSilenceNote(a, { ...sil,
          persons: ans.persons ?? [] }) }));
  }));
}

async function taskEntries(r: Reads, client: string, seat: Seat) {
  const t = await marketingKeptAll(r, client, "task",
    (x) => x.state === "blocked");
  // a queue without them would read as nothing blocked
  if (t.is === "unread") throw new Error(t.why);
  return t.records.map((x) => marketingTaskEntry(client, x.record,
    seat.kind === "operator"));
}

/** Everything that waits in one client's queue, for one seat. */
export async function marketingClientQueue(
  r: Reads, clock: Pick<MarketingClock, "localDate" | "now">,
  client: string, signer: { role: string }, today: string,
): Promise<MarketingActAnswer<{ entries: MarketingQueueEntry[] }>> {
  const seat: Seat = { kind: marketingPersonKind(signer as never),
    owner: signer.role === "client-owner" };
  try {
    const all = (await Promise.all([documentEntries(r, client, today, seat),
      actionEntries(r, client, seat, clock), taskEntries(r, client, seat),
    ])).flat();
    all.sort((a, b) => (a.until ?? "~").localeCompare(b.until ?? "~")
      || a.id.localeCompare(b.id));
    return marketingOk({ entries: all });
  } catch {
    return marketingActRefuse("internal-error", "the queue was not read");
  }
}
