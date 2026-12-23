// What waits for a signed-in person: documents the engine says the
// client must act on, stored actions that still need a person's
// release, and tasks an agent could not finish.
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
  marketingAssumedFactsOf, marketingProvisionalOf,
} from "./assumed-facts";
import {
  marketingGatherFacts, type MarketingFacts, type MarketingItemFacts,
} from "./queue-facts";
import {
  marketingActRefuse, marketingPersonKind, type MarketingActAnswer,
} from "./queue-types";
import { marketingAttentionShown } from "./toolhost-review";
import {
  marketingRegulatedOf, marketingSilenceNote, marketingSilenceWindowOf,
} from "./queue-silence";
import {
  marketingActionEntry, marketingDocumentEntry, marketingTaskEntry,
  type MarketingQueueEntry,
} from "./queue-view";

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
    ...(marketingProvisionalOf(d).length === 0 ? {}
      : { provisional: marketingProvisionalOf(d) }),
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
      pr.ok ? (pr.record as { languages?: string[] }).languages ?? [] : [],
      pr.ok ? (pr.record as { cameBy?: string }).cameBy : undefined) });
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
    ...marketingAssumedFactsOf(docs.records.map((x) => x.record)),
    ...(lvl.why ? { hold: lvl.why.reason === "paused" ? "paused" as const
      : "no-plan" as const } : {}) });
  if (!steps.ok) return [];
  return steps.steps.filter((s) => s.person === "client").map((s) => {
    const d = docs.records.find((x) => x.record.envelope.artifact
      === s.artifact && x.record.envelope.version === s.version
      && x.record.period === s.period && x.record.key === s.key);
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
  const now = await clock.now();
  const sil = { window: await marketingSilenceWindowOf(r, client),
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
    return stillWaiting(a, item, g.facts, releases, ans.persons)
      .map(async (p) => marketingActionEntry(r, a, { person: p,
      canAct: seat.kind === p && (p !== "client" || seat.owner),
      why: { code: ans.code, message: ans.message, flags:
        g.facts.items.get(a.id)!.flags },
      ...(item.facts.attentionHold === true ? { attention:
        await marketingAttentionShown(r, client, a.item) } : {}),
      silence: marketingSilenceNote(a, { ...sil,
        persons: ans.persons ?? [] }) }));
  }));
}

/** How long a send that did not go stays in the queue. */
const SHOWN_MS = 7 * 86_400_000;

/** Released sends that could not go, with why: nothing to press. */
async function unsentEntries(r: Reads, client: string,
  clock: Pick<MarketingClock, "now">): Promise<MarketingQueueEntry[]> {
  const now = await clock.now();
  const l = await r.list(client, "action", (a) => a.payload.type === "send"
    && a.state === "failed");
  if (!now.ok || !l.ok) return [];
  return Promise.all(l.records.flatMap(({ record: a }) => {
    const d = a.answerData as { at?: string; reason?: string } | undefined;
    if (!d?.at || !d.reason
      || Date.parse(now.instant) - Date.parse(d.at) > SHOWN_MS) return [];
    return [marketingActionEntry(r, a, { person: "client", canAct: false,
      why: { code: "not-sent", message: d.reason, flags: [] } })];
  }));
}

async function taskEntries(r: Reads, client: string, seat: Seat) {
  const t = await r.list(client, "task", (x) => x.state === "blocked");
  return t.ok ? t.records.map((x) => marketingTaskEntry(client, x.record,
    seat.kind === "operator")) : [];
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
      unsentEntries(r, client, clock),
    ])).flat();
    all.sort((a, b) => (a.until ?? "~").localeCompare(b.until ?? "~")
      || a.id.localeCompare(b.id));
    return marketingOk({ entries: all });
  } catch {
    return marketingActRefuse("internal-error", "the queue was not read");
  }
}
