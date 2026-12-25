// Hand-overs (channel `hand-over`): each receiver in scope confirms the
// exact version it received. The talk starts answered (the version is
// the answer); the receiver says "received and usable", or asks back.
// It does so inside its own next task that reads the document; one with
// no such task gets one short task for all that wait for it together.
import {
  MARKETING_ARTIFACTS, MarketingAgentId, type MarketingStoredDocument,
  type MarketingRef, type MarketingTask,
} from "@payroll/contract";
import {
  marketingCatalogueEntry, marketingLifecycleRow, marketingTalkOpen,
  type MarketingStep,
} from "@payroll/engine/marketing";
import type { MarketingStoreOps } from "../ports";
import { marketingKeyedId } from "./common";
import type { MarketingView } from "./orchestrator-facts";
import { marketingReviewerInScope } from "./orchestrator-reviewers";
import { marketingFitTodo, marketingTaskId } from "./orchestrator-todo";

type Agent = MarketingTask["agent"];
/** The versions that have been handed over: passed by their sign-off
 * or, where no seat signs, sent in. */
const FINAL = ["signed-off", "released"];
const SWEEP = "handover-";
/** The hand-overs one task names; the rest wait for the next one. */
const PER_TASK = 30;

const isAgent = (a: string): a is Agent =>
  MarketingAgentId.safeParse(a).success;

/** Who the catalogue hands a document to; for one handed to "all", the
 * makers of what is built from it. */
function consumersOf(artifact: string): string[] {
  const c = marketingCatalogueEntry(artifact as never)?.consumers as
    readonly string[] | "all" | undefined;
  if (c !== "all") return [...(c ?? [])];
  return MARKETING_ARTIFACTS.filter((a) => marketingLifecycleRow(
    a.id as never)?.needs.some((n) => n.artifact === artifact))
    .map((a) => a.producer);
}

/** The agents a version is handed to: in scope, never its maker, and
 * not one whose review or sign-off of it is already on record. */
export function marketingReceivers(doc: MarketingStoredDocument,
  scope: MarketingView["scope"]): Agent[] {
  const e = doc.envelope;
  const seen = [e.author, e.signOff?.by,
    ...e.reviews.map((r) => r.by)] as (string | undefined)[];
  return [...new Set(consumersOf(e.artifact))].filter(isAgent)
    .filter((a) => !seen.includes(a) && marketingReviewerInScope(a, scope));
}

function finalOf(doc: MarketingStoredDocument): boolean {
  const e = doc.envelope;
  return FINAL.includes(e.status) || (e.status === "in-review"
    && marketingCatalogueEntry(e.artifact)?.signOff === null);
}

/** The newest final version of each document of the period. */
function handed(v: MarketingView): MarketingStoredDocument[] {
  const newest = new Map<string, MarketingStoredDocument>();
  for (const d of v.docs.filter(finalOf)) {
    if (d.period !== undefined && d.period !== v.period) continue;
    const at = `${d.envelope.artifact}|${d.key ?? ""}|${d.period ?? ""}`;
    const have = newest.get(at);
    if (!have || have.envelope.version < d.envelope.version) {
      newest.set(at, d);
    }
  }
  return [...newest.values()];
}

/** Opens the hand-overs not yet opened. The same version to the same
 * receiver is the same talk. */
export async function marketingHandOverOpen(ops: MarketingStoreOps,
  v: MarketingView, now: string): Promise<boolean> {
  for (const doc of handed(v)) {
    const e = doc.envelope;
    const maker = isAgent(e.author) ? e.author
      : marketingCatalogueEntry(e.artifact)!.producer;
    for (const to of marketingReceivers(doc, v.scope)) {
      const id = marketingKeyedId("handover", v.client, e.artifact,
        doc.key ?? "", doc.period ?? "", String(e.version), to);
      const what = `${e.artifact}@${e.version}`;
      const talk = { ...marketingTalkOpen({ id, client: v.client,
        channel: "hand-over", opener: to, to: maker,
        question: `Is ${what} received and usable?`,
        answered: `${maker} hands you ${what}.` }, now),
      ref: { artifact: e.artifact, version: e.version } };
      const w = await ops.create(v.client, "consult", talk);
      if (!w.ok && w.code !== "exists") return false;
    }
  }
  return true;
}

/** The hand-overs that wait for their receiver's first confirmation. */
async function waiting(ops: MarketingStoreOps, client: string,
  agent?: string) {
  const l = await ops.list(client, "consult", (c) =>
    c.channel === "hand-over" && c.state === "answered"
    && c.ruler === undefined && (agent === undefined || c.asker === agent));
  return l.ok ? l.records.map((r) => r.record) : [];
}

const reads = (built: readonly MarketingRef[], ref?: MarketingRef) =>
  built.some((b) => b.artifact === ref?.artifact
    && b.version === ref.version);

const ask = (ids: readonly string[]) => "First confirm what you were "
  + "handed: `talk_close` for each, `settled` true with \"received and "
  + "usable\" once you have read it, or false with your question. "
  + ids.map((i) => `talk "${i}"`).join(", ") + ". ";

/** A new task's `todo`, with the hand-overs it reads first. */
export async function marketingHandOverTodo(ops: MarketingStoreOps,
  client: string, agent: string, built: readonly MarketingRef[],
  todo: string): Promise<string> {
  const ids = (await waiting(ops, client, agent))
    .filter((c) => reads(built, c.ref)).map((c) => c.id);
  return ids.length === 0 ? todo
    : marketingFitTodo(ask(ids.slice(0, PER_TASK)), todo);
}

/** The steps of the agents that may still run and read a document. */
async function stillToRun(ops: MarketingStoreOps, client: string,
  steps: readonly MarketingStep[]): Promise<Set<string>> {
  const who = new Set<string>();
  for (const s of steps) {
    if (s.by === "person" || s.by === "client"
      || String(s.artifact) === "consult") continue;
    const t = await ops.get(client, "task", marketingTaskId(client, s));
    const idle = t.ok && ["blocked", "cancelled", "done"]
      .includes(t.record.state);
    if (!idle) who.add(s.by);
  }
  return who;
}

async function sweepOf(ops: MarketingStoreOps, client: string,
  period: string, agent: Agent, mine: Awaited<ReturnType<typeof waiting>>,
  now: string): Promise<MarketingStep | null> {
  const open = await ops.list(client, "task", (t) => t.agent === agent
    && t.period === period && t.key?.startsWith(SWEEP) === true
    && !["done", "cancelled"].includes(t.state));
  if (!open.ok) return null;
  const ids = mine.map((c) => c.id).sort().slice(0, PER_TASK);
  const key = open.records[0]?.record.key
    ?? SWEEP + marketingKeyedId("sweep", client, ...ids);
  const step: MarketingStep = { kind: "start",
    artifact: "consult" as never, version: 1, period, key, by: agent };
  if (open.records.length > 0) return step;
  const built = mine.filter((c) => ids.includes(c.id))
    .flatMap((c) => c.ref ? [c.ref] : []);
  const w = await ops.create(client, "task", {
    id: marketingTaskId(client, step), client, agent, artifact: "consult",
    step: "start", version: 1, key, builtFrom: built, period,
    todo: ask(ids) + "Then close this task with `task_update`.",
    state: "queued", createdAt: now });
  return w.ok || w.code === "exists" ? step : null;
}

/** The one short task of each receiver none of whose own steps is left
 * to run; a receiver with a task blocked on its question is waiting for
 * the answer. */
export async function marketingHandOverSteps(ops: MarketingStoreOps,
  client: string, period: string, steps: readonly MarketingStep[],
  now: string): Promise<MarketingStep[]> {
  const all = await waiting(ops, client);
  // a client's approval still to come opens more work: its tasks take
  // these hand-overs with them
  if (all.length === 0 || steps.some((s) => s.kind === "client-approve")) {
    return [];
  }
  const busy = await stillToRun(ops, client, steps);
  if (busy.size > 0) return [];
  const out: MarketingStep[] = [];
  for (const agent of new Set(all.map((c) => c.asker))) {
    const s = await sweepOf(ops, client, period, agent,
      all.filter((c) => c.asker === agent), now);
    if (s) out.push(s);
  }
  return out;
}
