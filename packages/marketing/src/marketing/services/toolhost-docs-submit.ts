// `artifact_submit`: a new version by its producer, as a draft or into
// review, through the status machine and the checks that guard it.
import type {
  MarketingArtifactSubmitInput, MarketingEnvelope,
} from "@payroll/contract";
import {
  marketingApplyMove, marketingCatalogueEntry, marketingLifecycleRow,
} from "@payroll/engine/marketing";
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
import { marketingBriefCheck } from "./toolhost-brief";
import { marketingTermsCheck } from "./toolhost-terms";
import { marketingTargetsCheck } from "./toolhost-targets";
import { marketingCiteCheck, marketingCiteSweep } from "./toolhost-cite";
import { marketingPlanRatioCheck } from "./plan-ratios";
import { marketingReviewCheck } from "./toolhost-review";
import { marketingRevision } from "./toolhost-revision";
import {
  marketingAuditMove, marketingMoveFacts, marketingMajorOf,
} from "./toolhost-moves";
import { refusal } from "./toolhost-refusal";
import {
  marketingKeepShownOptions, marketingShownByDocument,
} from "./shown-options";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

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
  const early = submitDoor(env, i) ?? marketingTermsCheck(i);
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
      const shown = marketingShownByDocument(envelope.artifact, doc.body,
        run.task.jobNumber ?? run.task.id);
      if (shown) {
        const now = await ports.clock.now();
        if (!now.ok) return marketingRefuse("store-failed", "no clock");
        const k = await marketingKeepShownOptions(tx, run.client, shown,
          now.instant);
        if (!k.ok) return marketingRefuse("store-failed", k.message);
      }
      const a = await marketingAuditMove(ports, run.client, run.agent,
        [envelope.artifact, String(envelope.version), "submit"]);
      return a.ok ? marketingOk({ artifact: envelope.artifact,
        version: envelope.version, status: envelope.status }) : a;
    });
  return r.ok ? marketingOk({ output: r }) : refusal(r.code, r.message);
}
