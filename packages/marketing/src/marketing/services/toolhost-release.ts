// `release_request`: stores an outward action after the engine has
// judged it, calls the flagger, and says what the action waits for. It
// carries nothing out; the action worker does, when the engine says so.
import {
  marketingPolicyApplies, marketingPolicyDoor, marketingWordsOf,
} from "./policy-door";
import {
  MarketingJobNumber,
  MARKETING_ACTION_CLASSES,
  type MarketingActionClassId, type MarketingReleaseRequestInput,
  type MarketingAction,
} from "@payroll/contract";
import {
  marketingAllowedState, marketingAsksPerson, marketingCatalogueEntry,
  marketingDecideAction,
  marketingLifecycleRow, marketingShowerOf, type MarketingActionDecision,
} from "@payroll/engine/marketing";
import {
  marketingOk, marketingRefuse, type MarketingStoreOps,
} from "../ports";
import { marketingKeyedId } from "./common";
import { marketingReadView, type MarketingView } from "./orchestrator-facts";
import {
  marketingFindDoc, marketingMoveStored, marketingRunAt,
} from "./toolhost-moves";
import {
  marketingBuildPayload, type MarketingBuilt,
} from "./toolhost-payload";
import { marketingFiling,
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";
import {
  marketingPieceHeld, marketingRefusedWords,
} from "./consent-release";
import { marketingNoBudgetFor, marketingSpendFacts } from "./toolhost-spend";
import { marketingAttentionHoldOf } from "./toolhost-review";
import { marketingDocumentReady, marketingStepCalls } from "./toolhost-gate";

type Input = MarketingReleaseRequestInput;
type Basis = MarketingAction["allowedBy"];
const HOUR = 3_600_000;
const iso = (ms: number) => new Date(ms).toISOString();

export async function judge(env: MarketingToolEnv, tx: MarketingStoreOps,
  v: MarketingView, i: Input, b: MarketingBuilt,
  flags: readonly string[]): Promise<MarketingActionDecision> {
  const { client, agent } = env.run;
  const rec = i.standingRelease === undefined ? undefined
    : await tx.get(client, "standing-release", i.standingRelease);
  const use = i.standingRelease === undefined ? undefined
    : await tx.get(client, "standing-usage",
      `${i.standingRelease}/${v.period}`);
  const kind = MARKETING_ACTION_CLASSES.find((c) => c.id === i.action)?.kind;
  const holds = await heldPlatforms(tx, client, b.platform);
  const attention = await marketingAttentionHoldOf(tx, client, b.item,
    b.type === "post" ? b.ref : undefined,
    { jobNumber: env.run.task.jobNumber });
  return marketingDecideAction({ holds,
    ...(attention ? { attentionHold: true } : {}), action: i.action,
    agent, client,
    level: v.level, today: v.today, flags: flags as never,
    ...(i.amount === undefined ? {} : { amount: i.amount }),
    ...(rec?.ok ? { record: rec.record } : {}),
    ...(use?.ok ? { usage: use.record } : {}),
    ...(b.platform === undefined ? {} : { platform: b.platform as never }),
    ...(b.item === undefined ? {} : { item: b.item.id }),
    ...(v.replies === null ? {} : { replies: v.replies }),
    arabic: b.arabic, arabicCheck: v.arabicCheck,
    ...(kind === "paid" ? { spend: await marketingSpendFacts(tx, v) }
      : {}) });
}

/** The platforms whose account is restricted; when the states cannot be
 * read, the platform of the action is taken as held. */
async function heldPlatforms(tx: MarketingStoreOps, client: string,
  platform: string | undefined) {
  const l = await tx.list(client, "account-state");
  const held = l.ok ? l.records.filter((r) => r.record.restricted)
    .map((r) => r.record.platform)
    : platform === undefined ? [] : [platform as never];
  return held;
}

/** What a held action waits for: the person its class names, where the
 * class has a person cell; else the basis the class itself allows. */
export function heldBasis(action: string): Basis {
  const c = MARKETING_ACTION_CLASSES.find((x) => x.id === action);
  const cells = [c?.level0, c?.level1, c?.level2] as string[];
  if (cells.includes("person")) {
    return { by: "awaiting", person: c?.person ?? "client" };
  }
  return cells.includes("alone") ? { by: "alone" } : { by: "protective" };
}

function basisOf(d: MarketingActionDecision, i: Input): Basis {
  if (d.ok && d.basis === "protective") return { by: "protective" };
  if (d.ok && d.basis === "standing" && i.standingRelease !== undefined) {
    return { by: "standing", record: i.standingRelease };
  }
  if (d.ok) return { by: "alone" };
  return heldBasis(i.action);
}

function actionOf(env: MarketingToolEnv, i: Input, b: MarketingBuilt,
  d: MarketingActionDecision, id: string, now: number): MarketingAction {
  const due = i.scheduledFor ?? b.dueAt ?? iso(now);
  const late = env.opts.notAfterHours ?? 168;
  const job = MarketingJobNumber.safeParse(env.run.task.jobNumber);
  return { id, client: env.run.client, classId: i.action,
    ...(job.success ? { jobNumber: job.data } : {}),
    agent: env.run.agent, payload: { type: b.type, ref: b.ref,
      hash: b.hash }, ...(b.platform === undefined ? {}
      : { platform: b.platform as never }),
    ...(b.item === undefined ? {} : { item: b.item }),
    carriesArabic: b.arabic,
    ...(i.amount === undefined ? {} : { amount: i.amount }),
    dueAt: due, notAfter: iso(Date.parse(due) + late * HOUR),
    idempotencyKey: `rr-${id}`, allowedBy: basisOf(d, i),
    state: d.ok ? "stored" : "held", attempts: 0 };
}

/** What a release that is its own act adds to the action. */
const filedDone = (at: string) => ({ state: "done" as const, attempts: 1,
  answerData: { at, outcome: "done" } });

async function store(env: MarketingToolEnv, i: Input) {
  const { ports, run } = env;
  return marketingFiling(env, async (tx) => {
    const v = await marketingReadView(ports, tx, run.client,
      run.task.period);
    if (!v.ok) return marketingRefuse("facts-unreadable", v.message);
    const gate = await gateOf(env, tx, i, v.view);
    if (gate) return marketingRefuse("gated", gate.message);
    const none = await marketingNoBudgetFor(tx, run.client, run.task.period,
      i.action);
    if (none) return marketingRefuse("action-refused", none);
    const p = await marketingBuildPayload(env, tx, i);
    if (!p.ok) return marketingRefuse("no-payload", p.message);
    const d = await judge(env, tx, v.view, i, p.built, []);
    if (!d.ok && !marketingAsksPerson(d.code)) {
      return marketingRefuse("action-refused", `${d.code}: ${d.message}`);
    }
    const policy = await releasePolicy(env, tx, i, p.built, v.view);
    if (policy.kind === "barred") {
      return marketingRefuse("action-refused", `policy: ${policy.why}`);
    }
    const id = await actionId(tx, run.client, i, p.built);
    const now = await ports.clock.now();
    let a = actionOf(env, i, p.built, d, id,
      now.ok ? Date.parse(now.instant) : 0);
    if (policy.kind === "hold") {
      // held for the person its class names; where none may be asked,
      // it cannot go
      const basis = heldBasis(i.action);
      if (basis.by !== "awaiting") {
        return marketingRefuse("action-refused", `policy: ${policy.why}`);
      }
      a = { ...a, allowedBy: basis, state: "held" };
    }
    if (a.state !== "held" && marketingAllowedState(i.action) === "done") {
      a = { ...a, ...filedDone(now.ok ? now.instant : a.dueAt) };
    }
    if (p.built.body !== undefined) {
      const kept = await tx.create(run.client, "payload", { client:
        run.client, ref: { type: p.built.type, ref: p.built.ref,
          hash: p.built.hash }, body: p.built.body });
      if (!kept.ok && kept.code !== "exists") {
        return marketingRefuse("store-failed", kept.message);
      }
    }
    const w = await tx.create(run.client, "action", a);
    if (!w.ok && w.code !== "exists") {
      return marketingRefuse("store-failed", w.message);
    }
    return marketingOk({ id, replay: !w.ok, view: v.view, built: p.built });
  });
}

/** The policy gate over the words the action would show: its own
 * body, else the document it names. */
async function releasePolicy(env: MarketingToolEnv, tx: MarketingStoreOps,
  i: Input, b: MarketingBuilt, v: MarketingView) {
  if (!marketingPolicyApplies(i.action)) return { kind: "pass" as const };
  const g = b.body === undefined && i.ref !== undefined
    ? await marketingFindDoc(tx, env.run.client, i.ref, marketingRunAt(env.run))
    : null;
  return marketingPolicyDoor(tx, env.run.client,
    marketingWordsOf(b.body ?? g?.record.body), v.today);
}

/** The id of the action a request makes: the same request, the same id.
 * A campaign switched on, then paused, is switched on by a new one. */
async function actionId(tx: MarketingStoreOps, client: string, i: Input,
  b: MarketingBuilt): Promise<string> {
  const parts = ["action", client, i.action, b.ref, b.platform ?? "-",
    i.scheduledFor ?? b.dueAt ?? "asap"];
  let id = marketingKeyedId(...parts);
  if (b.type !== "activate" || b.item === undefined) return id;
  const c = await tx.get(client, "platform-campaign", b.item.id);
  for (let n = 2; ; n++) {
    const had = await tx.get(client, "action", id);
    if (!had.ok || had.record.state !== "done") return id;
    const next = marketingKeyedId(...parts, String(n));
    const later = await tx.get(client, "action", next);
    // the last one ran: only a campaign off again asks for another
    if (!later.ok && !(c.ok && c.record.state === "paused")) return id;
    id = next;
  }
}

/** A piece made with a picture since refused does not leave. */
async function pictureHold(env: MarketingToolEnv, i: Input) {
  if (i.ref === undefined) return null;
  const g = await marketingFindDoc(env.ports.store, env.run.client, i.ref,
    env.run.step);
  const content = [i, g?.record.body];
  const now = await env.ports.clock.now();
  if (!now.ok) return marketingToolNo("facts-unreadable", "no clock");
  // two pieces of one kind are told apart by their key
  const key = g?.record.key;
  const piece = key ? `${i.ref.artifact} ${key}` : i.ref.artifact;
  const held = await marketingPieceHeld(env.ports.store, env.run.client,
    piece, content, now.instant);
  if (!held.length) return null;
  const theirs = await marketingRefusedWords(env.ports.store,
    env.run.client, held);
  return marketingToolNo("action-refused", `${piece} uses a picture the `
    + `client has not left in use: ${held.join(", ")}. ${theirs}`.trim());
}

async function gateOf(env: MarketingToolEnv, tx: MarketingStoreOps,
  i: Input, v: MarketingView) {
  if (i.ref === undefined) return null;
  const step = marketingStepCalls(env, i.ref);
  if (step) return step;
  const g = await marketingFindDoc(tx, env.run.client, i.ref,
    marketingRunAt(env.run));
  if (!g) return marketingToolNo("no-such-document", "none stored");
  return marketingDocumentReady(env, i.action, g.record,
    g.record.major ?? v.major);
}

/** `release_request`: judged, stored, flagged and answered. */
export async function marketingToolRelease(env: MarketingToolEnv,
  i: Input): Promise<MarketingToolAnswer> {
  const { run, ports } = env;
  if (i.client !== run.client) {
    return marketingToolNo("other-client", "not the task's client");
  }
  const pictured = await pictureHold(env, i);
  if (pictured) return pictured;
  const r = await store(env, i);
  if (!r.ok && r.code === "gated") {
    return marketingRefuse("refused" as const, r.message);
  }
  if (!r.ok) {
    const code = r.code === "action-refused" ? "action-refused"
      : r.code === "no-payload" ? "no-payload"
        : r.code === "facts-unreadable" ? "facts-unreadable"
          : "store-failed";
    return marketingToolNo(code, r.message);
  }
  const flagged = await env.flagger.flagAction({ client: run.client,
    action: r.id });
  if (!flagged.ok) return unflagged(env, r.id);
  const flags = "flags" in flagged
    ? flagged.flags.map((f) => f.id as string) : [];
  const after = await holdIfFlagged(env, r.id, flags.length > 0);
  const level = r.view.level;
  const held = flags.length > 0 || after.state === "held";
  return marketingOk({ output: { action: r.id, replay: r.replay,
    state: after.state, level,
    waitsFor: held ? "a-person" : "nothing", flags,
    shown: maySend(after, flags.length > 0)
      && await showIfShown(env, i, r.id) } });
}

/** Flags that cannot be read count as flags: the action waits for a
 * person and the operator is told. */
async function unflagged(env: MarketingToolEnv, id: string) {
  await holdIfFlagged(env, id, true);
  await env.ports.notify.put(env.run.client, { to: { kind: "operator" },
    kind: "operator-advice", refersTo: [id],
    idempotencyKey: `unflagged-${id}` });
  return marketingToolNo("facts-unreadable", "the flags cannot be read; "
    + "the action is held for a person");
}

type After = { state: string; by?: string };

/** Whether the client may be shown the document: not while the action is
 * held or stopped, and a flagged one only once a person released it. */
const maySend = (a: After, flagged: boolean) =>
  !["held", "refused", "cancelled", "failed"].includes(a.state)
  && (!flagged || a.by === "person");

/** A flagged action that was stored is held: a person decides it. */
async function holdIfFlagged(env: MarketingToolEnv, id: string,
  flagged: boolean): Promise<After> {
  const { store } = env.ports;
  const a = await store.get(env.run.client, "action", id);
  if (!a.ok) return { state: "stored" };
  const as = { state: a.record.state, by: a.record.allowedBy.by };
  // a person's own release stands: it is not held again
  if (!flagged || as.state !== marketingAllowedState(a.record.classId)
    || as.by === "person") return as;
  const { answerData: _done, ...rest } = a.record;
  const next = { ...rest, state: "held" as const, attempts: 0,
    allowedBy: heldBasis(a.record.classId) };
  const w = await store.replace(env.run.client, "action", next, a.version);
  return w.ok ? { state: "held", by: next.allowedBy.by } : as;
}

async function showIfShown(env: MarketingToolEnv, i: Input,
  id: string): Promise<boolean> {
  const c = MARKETING_ACTION_CLASSES.find((x) => x.id === i.action);
  const ref = i.ref;
  if (c?.kind !== "shown-to-client" || ref === undefined) return false;
  const row = marketingLifecycleRow(ref.artifact);
  const e = marketingCatalogueEntry(ref.artifact);
  if (row?.releasedBy !== "show" || e === undefined
    || marketingShowerOf(e) !== env.run.agent) {
    return false;
  }
  const day = await env.ports.clock.localDate();
  const v = await marketingReadView(env.ports, env.ports.store,
    env.run.client, env.run.task.period);
  if (!day.ok || !v.ok) return false;
  const owner = await env.ports.store.get(env.run.client, "switch",
    env.run.client);
  if (owner.ok) {
    await env.ports.notify.put(env.run.client, { to: { kind: "user",
      userId: owner.record.changedBy.userId, role: "client-owner" },
    kind: "to-read", refersTo: [id], idempotencyKey: `show-${id}` });
  }
  const m = await marketingMoveStored(env, ref, { kind: "show",
    by: env.run.agent, date: day.date, level: v.view.level });
  return m.ok;
}

export type { MarketingActionClassId };
