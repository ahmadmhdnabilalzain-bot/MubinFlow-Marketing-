// `artifact_submit`: a new version by its producer, as a draft or into
// review, through the status machine and the checks that guard it.
import { marketingUnchanged } from "./changes-unchanged";
import {
<<<<<<< HEAD
  MARKETING_OLD_COPY, marketingIsOldCopy, MarketingJobNumber,
||||||| merged common ancestors
  MARKETING_OLD_COPY, marketingIsOldCopy,
=======
  marketingOrderAnswers, marketingSignedFor,
} from "./intake-signed";
import {
  MARKETING_OLD_COPY, marketingIsOldCopy,
>>>>>>> origin/claude/w-fourth-join
  MarketingArtifactSubmitInput, type MarketingArtifactCheckInput,
  type MarketingEnvelope,
} from "@payroll/contract";
import { MARKETING_DOC_ISSUES, marketingIssueText } from "./toolhost-shape";
import {
  marketingApplyMove, marketingCatalogueEntry, marketingLifecycleRow,
} from "@payroll/engine/marketing";
import {
  marketingOk, marketingRefuse, type MarketingStoreOps,
} from "../ports";
import { marketingReadView } from "./orchestrator-facts";
import { marketingDocHash } from "./toolhost-doc-hash";
import { marketingTermsCheck } from "./toolhost-terms";
import { marketingCiteSweep } from "./toolhost-cite";
import {
  marketingCheckFaults, marketingFaultOf, marketingFaultsRefusal,
  type SubmitFault,
} from "./toolhost-submit-checks";
import { marketingPackGateNotes } from "./toolhost-pack-gates";
import { marketingRevision } from "./toolhost-revision";
import { marketingActFiled } from "./talks-acted";
import { marketingAnswerTalks } from "./talks-b";
import {
  marketingAuditMove, marketingMoveFacts, marketingMajorOf,
  marketingFindDoc, marketingRunAt,
} from "./toolhost-moves";
import { refusal } from "./toolhost-refusal";
import {
  marketingKeepShownOptions, marketingShownByDocument,
} from "./shown-options";
import { marketingFiling,
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

type Submit = MarketingArtifactSubmitInput;
type SubmitDoc = { client: string; body: Submit["document"]["body"];
  envelope: MarketingEnvelope } & Record<string, unknown>;
type SubmitPlan = { doc: SubmitDoc; envelope: MarketingEnvelope };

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

<<<<<<< HEAD
/** The order a filed version carries: that of the version before it, so
 * a document keeps one name; else its task's, never a word of the
 * agent's. An internal run's number names no job folder. */
async function orderOf(env: MarketingToolEnv, tx: MarketingStoreOps,
  e: MarketingEnvelope) {
  const before = e.version > 1 ? await marketingFindDoc(tx, env.run.client,
    { artifact: e.artifact, version: e.version - 1 },
    marketingRunAt(env.run)) : null;
  const n = MarketingJobNumber.safeParse(before ? before.record.jobNumber
    : env.run.task.jobNumber);
  return n.success ? { jobNumber: n.data } : {};
||||||| merged common ancestors
=======
/** A brief's body with the order's own answers put beside it by the
 * code, and the job it is for; whatever an agent wrote there goes. */
async function ofOrder(env: MarketingToolEnv, tx: MarketingStoreOps,
  body: Record<string, unknown>) {
  const { jobNumber, artifact } = env.run.task;
  if (artifact !== "client-brief") return { body };
  const { orderAnswers: _agents, ...own } = body;
  if (jobNumber === undefined) return { body: own };
  const s = await marketingSignedFor({ store: tx, files: env.ports.files },
    env.run.client, jobNumber);
  const answers = s ? marketingOrderAnswers(s) : undefined;
  return { jobNumber, body: { ...own,
    ...(answers === undefined ? {} : { orderAnswers: answers }) } };
>>>>>>> origin/claude/w-fourth-join
}

/** What a step's own gates say of a body (the host's code, given to
 * the tool host as `opts.stepGates`); [] when none are given. */
async function stepFaults(env: MarketingToolEnv, artifact: string,
  body: Record<string, unknown>): Promise<SubmitFault[]> {
  const said = await env.opts.stepGates?.(artifact, body) ?? [];
  return said.map((message) => ({ code: "not-ready", message }));
}

/** am-40: a for-review submit under host gates must follow a clean
 * `artifact_check` of this exact document; null when it does. */
function uncheckedFault(env: MarketingToolEnv, i: Submit):
  SubmitFault | null {
  if (i.as !== "for-review" || !env.opts.stepGates
    || env.opts.checkFirst === false) return null;
  const kept = env.reads?.checked.get(i.document.envelope.artifact);
  if (kept !== undefined && kept === marketingDocHash(i.document)) {
    return null;
  }
  return { code: "not-ready", message: "run artifact_check on this exact "
    + "document until it is clean, then submit it" };
}

/** Every fault of a submission, in one pass (am-40): the door, the
 * terms, each check and the move, as `artifact_submit` applies them,
 * then the step's own gates. `plan` is set when the tool host's own
 * checks stand. Nothing is written. */
export async function marketingSubmitFaults(env: MarketingToolEnv,
  tx: MarketingStoreOps, i: Submit, checking = false): Promise<{
    faults: SubmitFault[]; plan?: SubmitPlan }> {
  const early = submitDoor(env, i) ?? marketingTermsCheck(i,
    env.opts.signedCredits);
  if (early && !early.ok) return { faults: [marketingFaultOf(early)] };
  if (marketingIsOldCopy(i.document)) {
    return { faults: [{ code: "invalid-record",
      message: MARKETING_OLD_COPY }] };
  }
  const faults = await marketingCheckFaults(env, tx, i);
  if (!checking) {
    const unchecked = uncheckedFault(env, i);
    if (unchecked) faults.push(unchecked);
  }
  const view = await marketingReadView(env.ports, tx, env.run.client,
    env.run.task.period);
  if (!view.ok) {
    return { faults: [...faults, { code: "facts-unreadable",
      message: view.message }] };
  }
  const major = marketingMajorOf(view.view, i.document.envelope.artifact);
  const doc = { client: env.run.client,
<<<<<<< HEAD
    ...await orderOf(env, tx, i.document.envelope), body: i.document.body,
    ...identityOf(env), ...(major === undefined ? {} : { major }),
||||||| merged common ancestors
  const doc = { client: env.run.client, body: i.document.body,
    ...identityOf(env), ...(major === undefined ? {} : { major }),
=======
    ...await ofOrder(env, tx, i.document.body), ...identityOf(env),
    ...(major === undefined ? {} : { major }),
>>>>>>> origin/claude/w-fourth-join
    envelope: { ...i.document.envelope, status: "draft" as const } };
  const next = await marketingRevision(env, tx, i);
  if ("ok" in next) return { faults: [...faults, marketingFaultOf(next)] };
  doc.envelope = { ...doc.envelope, ...next };
  let envelope: MarketingEnvelope = doc.envelope;
  if (i.as === "for-review") {
    const m = marketingApplyMove(envelope, { kind: "submit",
      by: env.run.agent }, marketingMoveFacts(env, view.view, doc,
      major ?? view.view.major));
    if (!m.ok) faults.push({ code: "move-refused", message: m.message });
    else envelope = { ...m.envelope, reviews: doc.envelope.reviews };
  }
  return faults.length > 0 ? { faults } : { faults, plan: { doc,
    envelope } };
}

/** `artifact_submit` with `unchanged`: the version before stands. */
async function unchanged(env: MarketingToolEnv, i: Submit,
  reason: string): Promise<MarketingToolAnswer> {
  const { ports, run } = env;
  const e = i.document.envelope;
  const at = await ports.clock.now();
  if (!at.ok) return refusal("store-failed", "no clock");
  const key = (identityOf(env) as { key?: string }).key;
  const r = await marketingFiling(env, async (tx: MarketingStoreOps) => {
    // only the maker of this document, held to every check of a hand-in
    const { faults, plan } = await marketingSubmitFaults(env, tx, i);
    if (!plan) return marketingFaultsRefusal(faults);
    const u = await marketingUnchanged(tx, { client: run.client,
      artifact: e.artifact, version: e.version - 1, key, reason,
      at: at.instant });
    if (!u.ok) return u;
    if (!await marketingActFiled(tx, run.client, u.envelope,
      run.task.jobNumber,
      { now: at.instant, period: run.task.period! })) {
      return marketingRefuse("store-failed", "the talk was not updated");
    }
    return marketingOk({ artifact: e.artifact, version: e.version - 1,
      status: u.envelope.status, unchanged: true });
  });
  return r.ok ? marketingOk({ output: r }) : refusal(r.code, r.message);
}

/** `artifact_submit`: a new version by its producer, as a draft or into
 * review, through the status machine. A refusal lists every fault of
 * the tool host's checks at once. */
export async function marketingToolSubmit(env: MarketingToolEnv,
  i: Submit): Promise<MarketingToolAnswer> {
  const { ports, run } = env;
  await marketingCiteSweep(env);
  if (i.unchanged) return unchanged(env, i, i.unchanged);
  const r = await marketingFiling(env,
    async (tx: MarketingStoreOps) => {
      const { faults, plan } = await marketingSubmitFaults(env, tx, i);
      if (!plan) {
        env.reads?.draft.set(run.step.artifact, i.document);
        return marketingFaultsRefusal(faults);
      }
      const { doc, envelope } = plan;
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
      const said = await marketingAnswerTalks(env, tx, i, envelope);
      if (said) return said;
      const at = await ports.clock.now();
      if (!at.ok || !await marketingActFiled(tx, run.client, envelope,
        run.task.jobNumber,
        { now: at.instant, period: run.task.period! })) {
        return marketingRefuse("store-failed", "the talk was not updated");
      }
      const a = await marketingAuditMove(ports, run.client, run.agent,
        [envelope.artifact, String(envelope.version), "submit"]);
      return a.ok ? marketingOk({ artifact: envelope.artifact,
        version: envelope.version, status: envelope.status,
        ...await marketingPackGateNotes(envelope.artifact, doc.body) }) : a;
    });
  return r.ok ? marketingOk({ output: r }) : refusal(r.code, r.message);
}

/** `artifact_check`: the same shape, the same checks and the step's
 * own gates on a draft, with every fault at once. It files no version,
 * moves no status and counts no revision; the store is left as it was.
 * A draft out of its shape still meets the step's gates on its body. */
export async function marketingToolDocCheck(env: MarketingToolEnv,
  raw: MarketingArtifactCheckInput): Promise<MarketingToolAnswer> {
  const { ports, run } = env;
  const p = MarketingArtifactSubmitInput.safeParse(raw);
  const shape: SubmitFault[] = p.success ? [] : p.error.issues.slice(0,
    MARKETING_DOC_ISSUES).map((x) => ({ code: "bad-input",
    message: marketingIssueText(x) }));
  const body = (raw.document as { body?: unknown } | null)?.body;
  const artifact = run.step.artifact;
  env.reads?.draft.set(artifact, raw.document);
  const r = await ports.store.transaction(run.client,
    async (tx: MarketingStoreOps) => {
      const tool = p.success
        ? (await marketingSubmitFaults(env, tx, p.data, true)).faults : shape;
      const gates = body !== null && typeof body === "object"
        && !Array.isArray(body) ? await stepFaults(env, artifact,
          body as Record<string, unknown>) : [];
      return marketingOk({ faults: [...tool, ...gates].map((f) =>
        f.message) });
    });
  if (!r.ok) return refusal(r.code, r.message);
  const clean = r.faults.length === 0;
  if (clean && p.success) {
    env.reads?.checked.set(artifact, marketingDocHash(p.data.document));
  }
  const notes = body !== null && typeof body === "object"
    ? await marketingPackGateNotes(artifact, body as Record<string, unknown>)
    : {};
  return marketingOk({ output: { clean, faults: r.faults, stored: false,
    ...notes,
    next: clean ? "submit this same document with artifact_submit"
      : "fix every fault listed, keep every other part as it is, and "
        + "check again" } });
}
