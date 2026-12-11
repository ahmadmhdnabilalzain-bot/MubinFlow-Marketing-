// The four tools that read, make and judge a document. Who calls, for
// which client and on which step is the run's, never the input's.
import type { MarketingAgentId, MarketingEnvelope } from "@payroll/contract";
import { MARKETING_ARABIC_EDITOR } from "./orchestrator-reviewers";
import {
  marketingApplyMove, marketingCatalogueEntry, marketingLifecycleRow,
} from "@payroll/engine/marketing";
import type {
  MarketingArtifactSubmitInput, MarketingReviewRecordInput,
  MarketingSignoffDecideInput, MarketingArtifactReadInput,
} from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingStoreOps,
} from "../ports";
import { marketingReadView } from "./orchestrator-facts";
import { marketingCalendarCheck } from "./toolhost-calendar";
import { marketingSizeCheck } from "./toolhost-size";
import { marketingRecommendCheck } from "./toolhost-recommend";
import { marketingLeadersCheck } from "./toolhost-leaders";
import { marketingFiveCheck } from "./toolhost-five";
import {
  marketingAccountsCheck, marketingCoverageCheck,
} from "./toolhost-coverage";
import {
  MARKETING_EFFORT_READERS, marketingEffortView,
} from "./effort";
import { marketingCapacityView, MARKETING_CAPACITY_READERS }
  from "./capacity";
import { marketingHotList, MARKETING_HOT_READERS } from "./hot-list";
import { marketingBriefCheck } from "./toolhost-brief";
import { marketingTargetsCheck } from "./toolhost-targets";
import { marketingCiteCheck, marketingCiteSweep } from "./toolhost-cite";
import { marketingPlanRatioCheck } from "./plan-ratios";
import { marketingReviewCheck } from "./toolhost-review";
import {
  marketingNotRead, marketingReadAnswer, marketingUnread,
} from "./toolhost-reading";
import { marketingRoundsOnReturn } from "./rounds-meter";
import {
  marketingLessonOnReturn, marketingLessonOnSignoff,
} from "./toolhost-lesson";
import { marketingRevision, marketingThirdReturn }
  from "./toolhost-revision";
import {
  marketingAuditMove, marketingFindDoc, marketingMoveFacts,
  marketingMoveStored,
  marketingMajorOf,
} from "./toolhost-moves";
import {
  MARKETING_TOOL_REASONS, marketingToolNo, type MarketingToolAnswer,
  type MarketingToolEnv,
} from "./toolhost-types";

function mayRead(agent: MarketingAgentId, artifact: string): boolean {
  const e = marketingCatalogueEntry(artifact as never);
  if (!e) return false;
  const who: readonly string[] = [e.producer, e.signOff ?? "",
    e.approval?.by ?? "", ...e.reviewers, ...e.consumers];
  return who.includes(agent);
}

/** What the Arabic editor may read for a review it is asked to make: the
 * version under review, and what that version is built from where the
 * document's other reviewers may read it. Only inside that task. */
async function editorMayRead(env: MarketingToolEnv,
  i: MarketingArtifactReadInput): Promise<"own" | "built" | null> {
  const { run, ports } = env;
  const s = run.step;
  if (run.agent !== MARKETING_ARABIC_EDITOR || s.kind !== "review"
    || s.by !== run.agent || s.artifact !== run.task.artifact
    || s.version !== run.task.version) return null;
  if (i.artifact === s.artifact) {
    return i.version === undefined || i.version === s.version ? "own" : null;
  }
  const row = marketingCatalogueEntry(s.artifact as never);
  const l = await ports.store.list(run.client, "document", (d) =>
    d.envelope.artifact === s.artifact
    && d.envelope.version === s.version);
  const from = l.ok ? l.records[0]?.record.envelope.builtFrom : undefined;
  return row !== undefined && (from ?? []).some((b) => b.artifact
    === i.artifact) && row.reviewers.some((r) => mayRead(r, i.artifact))
    ? "built" : null;
}

/** The effort view, for the agents who plan the work. */
async function effortRead(env: MarketingToolEnv,
  i: MarketingArtifactReadInput): Promise<MarketingToolAnswer> {
  if (!MARKETING_EFFORT_READERS.includes(env.run.agent)) {
    return marketingToolNo("not-your-document", "not yours to read");
  }
  const v = await marketingEffortView(env, i.part?.period);
  return v === null ? marketingToolNo("store-failed", "no rows read")
    : marketingOk({ output: { part: "effort", ...v } });
}

/** The capacity and hot-list views, for the agents who plan the work. */
async function planRead(env: MarketingToolEnv,
  i: MarketingArtifactReadInput): Promise<MarketingToolAnswer> {
  const hot = i.part?.kind === "hot-list";
  const who = hot ? MARKETING_HOT_READERS : MARKETING_CAPACITY_READERS;
  if (!who.includes(env.run.agent)) {
    return marketingToolNo("not-your-document", "not yours to read");
  }
  if (hot) {
    const h = await marketingHotList(env.ports.store, [env.run.client]);
    return !h.ok || h.unread.length > 0 ? marketingToolNo("store-failed",
      "no tasks read") : marketingOk({ output: { part: "hot-list",
      rows: h.rows } });
  }
  const v = await marketingCapacityView(env, i.part?.period);
  return v === null ? marketingToolNo("store-failed", "no rows read")
    : marketingOk({ output: { part: "capacity", ...v } });
}

/** `artifact_read`: a document of the task's client that the caller
 * produces, reviews, signs or consumes. */
export async function marketingToolRead(env: MarketingToolEnv,
  i: MarketingArtifactReadInput): Promise<MarketingToolAnswer> {
  const { run, ports } = env;
  if (i.client !== run.client) {
    return marketingToolNo("other-client", "not the task's client");
  }
  if (i.part?.kind === "effort") return effortRead(env, i);
  if (i.part?.kind === "capacity" || i.part?.kind === "hot-list") {
    return planRead(env, i);
  }
  const via = mayRead(run.agent, i.artifact) ? null
    : await editorMayRead(env, i);
  if (!mayRead(run.agent, i.artifact) && via === null) {
    return marketingToolNo("not-your-document", "not yours to read");
  }
  const version = via === "own" ? run.step.version : i.version;
  const l = await ports.store.list(run.client, "document", (d) =>
    d.envelope.artifact === i.artifact
    && (version === undefined || d.envelope.version === version));
  if (!l.ok) return marketingToolNo("store-failed", l.message);
  const top = l.records.map((r) => r.record)
    .sort((a, b) => b.envelope.version - a.envelope.version)[0];
  if (!top) return marketingToolNo("no-such-document", "none stored");
  return marketingReadAnswer(env, top, i);
}

type Submit = MarketingArtifactSubmitInput;

function submitDoor(env: MarketingToolEnv, i: Submit):
  MarketingToolAnswer | null {
  const { run } = env;
  const e = i.document.envelope;
  const row = marketingCatalogueEntry(e.artifact);
  if (e.client !== run.client) {
    return marketingToolNo("other-client", "not the task's client");
  }
  if (!row || e.artifact !== run.step.artifact
    || e.artifact !== run.task.artifact) {
    return marketingToolNo("not-your-document", "not the task's document");
  }
  const mine = run.step.by === run.agent && row.producer === run.agent
    && e.author === run.agent
    && (run.step.kind === "start" || run.step.kind === "submit");
  if (!mine) return marketingToolNo("not-your-step", "not your step");
  const want = run.step.kind === "start" ? run.step.version
    : run.step.version + 1;
  if (e.version !== want) {
    return marketingToolNo("wrong-version",
      `submit it as version ${want}: version ${want} is next`);
  }
  if (e.signOff || e.approval || e.clientApproval || e.release
    || e.ledger !== undefined || e.returns !== undefined
    || e.changed !== undefined) {
    return marketingToolNo("set-by-agent", "an agent sets no decision, "
      + "ledger, count of returns or list of changed sections");
  }
  return null;
}

const KEYED = ["weekly", "on-event", "per-campaign"];

/** The period and the key a document is stored with: the step's own,
 * as far as the artifact's cadence asks for them. */
function identityOf(env: MarketingToolEnv) {
  const { step, task } = env.run;
  const cadence = marketingLifecycleRow(step.artifact)?.cadence ?? "";
  return { ...(cadence === "once" ? {} : { period: step.period
    ?? task.period }), ...(KEYED.includes(cadence) && step.key !== undefined
    ? { key: step.key } : {}) };
}

/** `artifact_submit`: a new version by its producer, as a draft or into
 * review, through the status machine. */
export async function marketingToolSubmit(env: MarketingToolEnv,
  i: Submit): Promise<MarketingToolAnswer> {
  const early = submitDoor(env, i);
  if (early) return early;
  const { ports, run } = env;
  await marketingCiteSweep(env);
  const r = await ports.store.transaction(run.client,
    async (tx: MarketingStoreOps) => {
      const cite = await marketingCiteCheck(env, tx, i);
      if (cite) return marketingRefuse("not-rendered", cite.message
        .replace(/^not-rendered: /, ""));
      const rev = await marketingReviewCheck(env, tx, i);
      if (rev) return rev;
      const pr = await marketingPlanRatioCheck(env, tx, i);
      if (pr) return marketingRefuse("not-ready", pr.message
        .replace(/^not-ready: /, ""));
      const size = await marketingSizeCheck(env, tx, i);
      if (size) return marketingRefuse("over-size", size.message
        .replace(/^over-size: /, ""));
      const cal = await marketingCalendarCheck(env, tx, i);
      if (cal) return marketingRefuse("not-ready", cal.message
        .replace(/^not-ready: /, ""));
      const rec = await marketingRecommendCheck(env, tx, i);
      if (rec) return marketingRefuse("not-ready", rec.message
        .replace(/^not-ready: /, ""));
      const bf = await marketingBriefCheck(env, tx, i);
      if (bf) return marketingRefuse("not-ready", bf.message
        .replace(/^not-ready: /, ""));
      const cov = await marketingCoverageCheck(env, tx, i)
        ?? await marketingAccountsCheck(env, tx, i);
      if (cov) return marketingRefuse("not-ready", cov.message
        .replace(/^not-ready: /, ""));
      const five = await marketingFiveCheck(env, tx, i);
      if (five) return marketingRefuse("not-ready", five.message
        .replace(/^not-ready: /, ""));
      const led = await marketingLeadersCheck(env, tx, i);
      if (led) return marketingRefuse("not-ready", led.message
        .replace(/^not-ready: /, ""));
      const tgt = await marketingTargetsCheck(env, tx, i);
      if (tgt) return marketingRefuse("not-ready", tgt.message
        .replace(/^not-ready: /, ""));
      const view = await marketingReadView(ports, tx, run.client,
        run.task.period);
      if (!view.ok) return marketingRefuse("facts-unreadable",
        view.message);
      const major = marketingMajorOf(view.view, i.document.envelope.artifact);
      const doc = { client: run.client, body: i.document.body,
        ...identityOf(env), ...(major === undefined ? {} : { major }),
        envelope: { ...i.document.envelope, status: "draft" as const } };
      const next = await marketingRevision(env, tx, i);
      if ("ok" in next) return next;
      doc.envelope = { ...doc.envelope, ...next };
      let envelope: MarketingEnvelope = doc.envelope;
      if (i.as === "for-review") {
        const m = marketingApplyMove(envelope, { kind: "submit",
          by: run.agent }, marketingMoveFacts(env, view.view, doc,
            major ?? view.view.major));
        if (!m.ok) return marketingRefuse("move-refused", m.message);
        envelope = { ...m.envelope, reviews: doc.envelope.reviews };
      }
      const w = await tx.create(run.client, "document", { ...doc,
        envelope });
      if (!w.ok) return marketingRefuse(w.code === "exists"
        ? "version-taken" : "store-failed", w.message);
      const a = await marketingAuditMove(ports, run.client, run.agent,
        [envelope.artifact, String(envelope.version), "submit"]);
      return a.ok ? marketingOk({ artifact: envelope.artifact,
        version: envelope.version, status: envelope.status }) : a;
    });
  return r.ok ? marketingOk({ output: r }) : refusal(r.code, r.message);
}

/** A refusal of the store or the step, as a tool refusal. */
export function refusal(code: string, message: string):
  MarketingToolAnswer {
  const hit = MARKETING_TOOL_REASONS.find((k) => k === code);
  return marketingToolNo(hit ?? "store-failed", message);
}

function stepDoor(env: MarketingToolEnv, client: string,
  ref: { artifact: string; version: number }, kinds: readonly string[]):
  MarketingToolAnswer | null {
  const { run } = env;
  if (client !== run.client) {
    return marketingToolNo("other-client", "not the task's client");
  }
  const s = run.step;
  const mine = s.by === run.agent && kinds.includes(s.kind)
    && s.artifact === ref.artifact && s.version === ref.version;
  return mine ? null : marketingToolNo("not-your-step", "not your step");
}

/** A refusal when the seat has not read what its decision rests on. */
async function unreadBy(env: MarketingToolEnv,
  ref: { artifact: string; version: number }, extra: string[]):
  Promise<MarketingToolAnswer | null> {
  const got = await marketingFindDoc(env.ports.store, env.run.client, ref,
    env.run.step);
  if (!got) return null;
  const missing = marketingUnread(env, got.record, extra);
  return missing.length === 0 ? null : marketingNotRead(missing);
}

/** `review_record`: a required reviewer's verdict, through the status
 * machine. */
export async function marketingToolReview(env: MarketingToolEnv,
  i: MarketingReviewRecordInput): Promise<MarketingToolAnswer> {
  const early = stepDoor(env, i.client, i.ref, ["review"]);
  if (early) return early;
  const now = await env.ports.clock.localDate();
  if (!now.ok) return marketingToolNo("facts-unreadable", "no date");
  const unread = await unreadBy(env, i.ref, [...(i.touches ?? []),
    ...(i.points ?? []).flatMap((p) => p.section ?? [])]);
  if (unread) return unread;
  const r = await marketingMoveStored(env, i.ref, { kind: "review",
    by: env.run.agent, date: now.date,
    ...(i.verdict === undefined ? {} : { verdict: i.verdict }),
    ...(i.note === undefined ? {} : { note: i.note }),
    ...(i.points === undefined ? {} : { points: i.points }),
    ...(i.closes === undefined ? {} : { closes: i.closes }),
    ...(i.touches === undefined ? {} : { touches: i.touches }) });
  if (!r.ok) return refusal(r.code, r.message);
  const up = await marketingLessonOnReturn(env, i);
  return up ?? marketingOk({ output: { status: r.status } });
}

/** `signoff_decide`: the signer's or approver's pass or return. */
export async function marketingToolDecide(env: MarketingToolEnv,
  i: MarketingSignoffDecideInput): Promise<MarketingToolAnswer> {
  const kinds = i.kind === "sign-off" ? ["sign-off"] : ["approve"];
  const early = stepDoor(env, i.client, i.ref, kinds);
  if (early) return early;
  const now = await env.ports.clock.localDate();
  if (!now.ok) return marketingToolNo("facts-unreadable", "no date");
  const by = env.run.agent;
  const unread = await unreadBy(env, i.ref, []);
  if (unread) return unread;
  const undated = i.decision === "pass"
    && i.openItems.find((o) => o.point !== undefined && o.due === undefined);
  if (undated) {
    return marketingToolNo("bad-input", `the open item for ${undated.point}`
      + " needs an owner and a date");
  }
  const move = i.decision === "return"
    ? { kind: "return" as const, by, date: now.date,
      items: i.openItems.map((o) => o.item) }
    : i.kind === "sign-off"
      ? { kind: "sign-off" as const, by, date: now.date,
        recorded: i.openItems.flatMap((o) => o.point ?? []) }
      : { kind: "approve" as const, by, date: now.date };
  const r = await marketingMoveStored(env, i.ref, move,
    { openItems: i.openItems });
  if (!r.ok) return refusal(r.code, r.message);
  if (i.decision === "return") {
    const k = await marketingFindDoc(env.ports.store, env.run.client,
      i.ref, env.run.step);
    await marketingRoundsOnReturn(env.ports, env.ports.store,
      env.run.client, { artifact: i.ref.artifact,
        ...(k?.record.key === undefined ? {} : { key: k.record.key }) });
  }
  await marketingLessonOnSignoff(env, i);
  const up = await marketingThirdReturn(env, i);
  return up ?? marketingOk({ output: { status: r.status } });
}
