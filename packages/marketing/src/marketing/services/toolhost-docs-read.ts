// `artifact_read`: what a caller may read of the task's client, and the
// views that plan the work. Who calls is the run's, never the input's.
import { marketingOrdersAsked, marketingPickDoc } from "./doc-pick";
import { marketingRowsOver, marketingStandingRow }
  from "./standing-row";
import { marketingRunAt } from "./toolhost-moves";
import type {
  MarketingAgentId, MarketingArtifactReadInput,
} from "@payroll/contract";
import { marketingCatalogueEntry } from "@payroll/engine/marketing";
import { marketingOk } from "../ports";
import { MARKETING_ARABIC_EDITOR } from "./orchestrator-reviewers";
import {
  MARKETING_EFFORT_READERS, marketingEffortView,
} from "./effort";
import { marketingCapacityView, MARKETING_CAPACITY_READERS }
  from "./capacity";
import { marketingHotList, MARKETING_HOT_READERS } from "./hot-list";
import { marketingReadAnswer } from "./toolhost-reading";
import { marketingHandOverRead } from "./talks-a";
import { marketingWithPictures } from "./toolhost-docs-pictures";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

function mayRead(agent: MarketingAgentId, artifact: string): boolean {
  const e = marketingCatalogueEntry(artifact as never);
  if (!e) return false;
  const c = e.consumers as readonly string[] | "all";
  if (c === "all") return true;
  const who: readonly string[] = [e.producer, e.signOff ?? "",
    e.approval?.by ?? "", ...e.reviewers, ...c];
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
  const from = l.ok ? marketingPickDoc(l.records, marketingRunAt(run))
    ?.record.envelope.builtFrom : undefined;
  return row !== undefined && (from ?? []).some((b) => b.artifact
    === i.artifact) && row.reviewers.some((r) => mayRead(r, i.artifact))
    ? "built" : null;
}

// none is picked: our team is told once which orders there are
async function askWhichOrder(env: MarketingToolEnv, artifact: string,
  orders: string[]): Promise<MarketingToolAnswer> {
  const words = `${artifact} is on file under ${orders.join(", ")}`;
  const now = await env.ports.clock.now();
  if (!now.ok || await marketingStandingRow(env.ports.store, env.run.client,
    { subject: `which-order ${artifact} ${orders.join(" ")}`,
      what: "a run with no order", head: `${words}:`,
      why: "which order is meant?" }, now.instant) === "failed") {
    return marketingToolNo("store-failed", "the question was not kept");
  }
  return marketingToolNo("no-such-document",
    `${words}: none is picked, our team is asked; end your run`);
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
  const top = marketingPickDoc(l.records,
    { ...marketingRunAt(run), period: run.task.period })?.record;
  if (!top) {
    const several = marketingOrdersAsked(l.records,
      { ...marketingRunAt(run), period: run.task.period });
    if (several.length > 0) {
      return askWhichOrder(env, i.artifact, several);
    }
    return marketingToolNo("no-such-document", l.records.length === 0
      ? "none stored" : `no ${i.artifact} for ${run.task.period} on file: `
        + "say so and end your run");
  }
  // a run with no order that finds one document has no question to ask
  if (top && run.task.jobNumber === undefined) {
    await marketingRowsOver(ports.store, run.client,
      `which-order ${i.artifact} `, "one order's document is found now",
      ports.clock);
  }
  const now = await ports.clock.now();
  if (!now.ok || !await marketingHandOverRead(ports.store, run.task, top,
    now.instant)) {
    return marketingToolNo("store-failed", "the reading was not kept");
  }
  const answer = marketingReadAnswer(env, top, i);
  return i.part === undefined
    ? marketingWithPictures(env, top, answer) : answer;
}
