// What the tool host and orchestrator tests share: a host whose agents
// are scripted, a client with a signed-off brief and no plan, and the
// documents the scripts submit, made from the contract's fixtures.
import { paidOrder } from "./paid-kit";
import { fileYes, KIT_ORDER, YES_PROOF } from "./yes-kit";
import { dropOtherStandIns, dropStandIn, fileInputs } from "./inputs-kit";
import {
  MARKETING_ACTION_CLASSES, MARKETING_ARTIFACTS, MARKETING_LIFECYCLE,
  MarketingOperatorSettings,
  type MarketingTask,
} from "@payroll/contract";
import {
  loadFixture,
} from "../../../../contract/tests/marketing-fixture";
import {
  marketingApplyMove, marketingIsoWeek, type MarketingStep,
} from "@payroll/engine/marketing";
import {
  marketingFixture, marketingFlagger, marketingMemoryHost, marketingMeter,
  marketingReadView, marketingTaskId, marketingTodoOf,
marketingOrchestrator, marketingScriptedClassifier, marketingSeedClient, type
  MarketingOrchestratorOptions,
  type MarketingScript,
} from "../../../src/marketing";
import { marketingToolHost }
  from "./pointed-host";
import { withUsed } from "./used-kit";

export const DATE = "2026-12-06";
export const PERIOD = "2026-12-01-31d";
export const CLIENT = "demo-bakery";

type Fixture = { envelope: Record<string, unknown>; body: unknown };
const read = (a: string): Fixture => loadFixture(a) as Fixture;

/** The answers a maker gives to the open blocking points its task
 * names: each point's id and what was done. */
export function answersOf(todo: string) {
  const at = todo.split("Answer each open point and note")[1] ?? "";
  return [...at.matchAll(/"([a-z0-9-]+) \(/g)].map((m) => ({
    point: m[1] as string, done: "Done as asked." }));
}

/** How a reviewer closes the earlier points its task names. */
export function closesOf(todo: string) {
  const at = todo.split("First close each of your own")[1] ?? "";
  return [...at.matchAll(/"([a-z0-9-]+): /g)].map((m) => ({
    point: m[1] as string, how: "fixed" as const,
      words: "Seen in this version." }));
}

/** A document of the fixtures as an agent would submit it. */
export function submission(artifact: string, version: number, as:
  "draft" | "for-review", client = CLIENT, keep = false,
answers: { point: string; done: string }[] = []) {
  const f = read(artifact);
  const { signOff: _s, approval: _a, clientApproval: _c, release: _r,
    ...rest } = f.envelope;
  const row = MARKETING_ARTIFACTS.find((a) => a.id === artifact);
  // A row that does not list the Arabic editor cannot be reviewed by
  // the editor yet, so its words are Latin here.
  const listed = (row?.reviewers as readonly string[] | undefined)
    ?.includes("arabic-editor") ?? false;
  const body = listed || keep ? f.body : JSON.parse(JSON.stringify(f.body)
    .replace(/[\u0600-\u06FF]/g, "a"));
  settle(artifact, body);
  return { document: { envelope: { ...rest, client, version, date: DATE,
    author: row?.producer, reviews: [], builtFrom: (rest.builtFrom as
      { artifact: string }[]).filter((b) => b.artifact !== artifact),
    status: as === "draft" ? "draft" : "in-review",
    ...(answers.length === 0 ? {} : { answers }) }, body }, as };
}

/** The scripted client writes no notes and enters no media budget: the
 * brief calls its claims observed, says not known where it needs the
 * client, and asks; the recommendation states what it assumed. */
function settle(artifact: string, body: any) {
  // No survey is held in most rigs: hand-written coverage is refused.
  if (artifact.startsWith("assessment-")) delete body.coverage;
  if (artifact === "client-brief" && body.budget) {
    const seen = (e: string) => (e === "stated" ? "observed" : e);
    body.customers.sourceOfClaims = seen(body.customers.sourceOfClaims);
    for (const c of body.competitors) c.evidence = seen(c.evidence);
    body.budget.mediaMonthly = { notKnown: "The owner enters the sums "
      + "at set-up", askedOf: "the owner" };
    const q = body.questionsForClient?.questions ?? [];
    body.questionsForClient = { questions: [...q, { field:
      "budget.mediaMonthly", group: "money", ask: "How much a month can "
      + "go on advertising?", why: "It sets the size of every plan." }] };
  }
  if (artifact === "research-dossier" && body.summary) unsaid(body);
}

const NK = (what: string) => ({ notKnown: what, askedOf: "the owner" });

/** A dossier of a client who gave a website only: what only the client
 * knows is not known, and the public research stands. */
function unsaid(body: any) {
  const s = body.summary.goalArithmetic;
  s.date = NK("The owner states the date");
  s.monthlyBudget = NK("The owner enters the sums");
  body.summary.bindingLimit = NK("Capacity and budget are not given");
  for (const p of body.companyOffer.products) {
    p.priceAed = NK("The owner sends the price list");
    p.contributionAed = NK("The owner states the margin");
  }
  for (const c of body.companyOffer.capacityLimits) {
    c.limit = NK("The owner states the capacity");
  }
  for (const st of body.funnelBaseline.stages) {
    st.volume = NK("The booking log");
    st.rate = NK("The booking log");
  }
  const a = body.claimsLimits.approval;
  a.leadTime = NK("The compliance owner states it");
  body.claimsLimits.claimSignOff = NK("The owner names the signer");
  body.claimsLimits.complianceOwner = NK("The owner names the owner");
}

type Todo = { step: string; artifact: string; version: number };

/** A recommendation says it saw only the assessments its task is built
 * from: an assessment of a service not sold was never made. */
function sawOnly<T>(t: MarketingTask, given: T): T {
  const s = given as { document: { envelope: { artifact?: string };
    body: any } };
  if (s.document.envelope.artifact !== "agency-recommendation") return given;
  const have = new Set<string>(
    (t.builtFrom ?? []).map((b) => String(b.artifact)));
  s.document.body.whatWeSaw = s.document.body.whatWeSaw.filter(
    (w: { discipline: string }) => have.has(`assessment-${w.discipline}`));
  return given;
}

/** The one sample plans a video. Where no video-brief is on file the
 * piece is a still one, and its plan says so. */
function asPicture(given: unknown, refs: MarketingTask["builtFrom"]) {
  if (refs!.some((r) => r.artifact === "video-brief")) return;
  const b = (given as { document: { body: any } }).document.body;
  b.piece.kind = "picture";
  b.piece.ratios ??= ["1:1"];
}

/** What each stand-in's first version cited, for its revisions. */
const cited = new Map<string, MarketingTask["builtFrom"]>();

/** A stand-in cites what its task was built from, which is what is on
 * file, never the sample's own list; a revision cites what its first
 * version did. */
export function onFile<T>(t: MarketingTask, artifact: string, given: T): T {
  const of = `${t.client}/${artifact}/${t.period}/${t.key ?? ""}`;
  if (t.step === "start") {
    cited.set(of, (t.builtFrom ?? []).filter((r) =>
      r.artifact !== artifact));
  }
  const refs = cited.get(of);
  if (refs) {
    (given as { document: { envelope: { builtFrom: unknown } } })
      .document.envelope.builtFrom = refs;
    if (artifact === "production-plan") asPicture(given, refs);
  }
  return given;
}

function callsFor(t: MarketingTask, todo: Todo, cites: typeof onFile) {
  const row = MARKETING_ARTIFACTS.find((a) => a.id === todo.artifact);
  const ref = { artifact: todo.artifact, version: todo.version };
  const client = t.client;
  switch (todo.step) {
    case "start": return [{ tool: "artifact_submit" as const, input:
      cites(t, todo.artifact, sawOnly(t, submission(todo.artifact,
        todo.version, row?.signOff === null ? "draft" : "for-review"))) }];
    case "submit": return [{ tool: "artifact_submit" as const, input:
      cites(t, todo.artifact, submission(todo.artifact, todo.version + 1,
        "for-review", CLIENT, false, answersOf(t.todo))) }];
    case "review": return [{ tool: "review_record" as const,
      input: { client, ref, verdict: "agree",
        note: "Department position: agreed.",
        ...(closesOf(t.todo).length === 0 ? {}
          : { closes: closesOf(t.todo) }) } }];
    case "sign-off": case "approve": return [{ tool: "signoff_decide" as
      const, input: { client, ref, decision: "pass", openItems: [],
      kind: todo.step === "approve" ? "approval" : "sign-off",
      ...(closesOf(t.todo).length === 0 ? {}
        : { closes: closesOf(t.todo) }) } }];
    case "release": return [{ tool: "signoff_decide" as const, input: {
      client, ref, decision: "pass", openItems: [], kind: "release" } }];
    case "show": {
      const c = MARKETING_ACTION_CLASSES.find((k) => k.owner === t.agent
        && k.kind === "shown-to-client" && k.inProduct);
      return [{ tool: "release_request" as const, input: { client,
        action: c?.id, summary: "Show it", ref } }];
    }
    default: return [];
  }
}

/** The script of an agent on a task: what the step asks, done once.
 * `sampled` leaves each document its sample's own citations. */
export function scriptOf(t: MarketingTask,
  sampled = false): MarketingScript {
  const todo: Todo = { step: t.step, artifact: t.artifact,
    version: t.version };
  const cites: typeof onFile = sampled ? (_t, _a, g) => g : onFile;
  return { calls: callsFor(t, todo, cites) as MarketingScript["calls"],
    usage: { inputTokens: 100, outputTokens: 50, cachedTokens: 0 },
    actualCost: 1000 };
}

/** A host with a client that has a signed-off brief and no plan. */
export async function m2aRig(more: {
  script?: (t: MarketingTask) => MarketingScript | undefined;
  orchestrator?: MarketingOrchestratorOptions;
  store?: (s: any) => any;
  /** false: no order of the period is paid (no plan work, 5dw). */
  paid?: boolean;
} = {}) {
  const host = marketingMemoryHost({ scriptFor: (t) =>
    withUsed(t, (more.script ?? scriptOf)(t)) });
  await marketingSeedClient(host);
  const { store } = host.ports;
  if (RIG.job !== undefined) {
    const made = await store.create(CLIENT, "job", { client: CLIENT,
      number: RIG.job, n: Number(RIG.job.slice(-3)), kind: "website",
      title: "Order", order: KIT_ORDER,
      openedBy: { kind: "system", id: "test" },
      openedAt: "2026-12-01T00:00:00Z" });
    if (!made.ok) throw new Error(made.message);
  }
  const sw = await store.get(CLIENT, "switch", CLIENT);
  if (!sw.ok) throw new Error(sw.message);
  await store.replace(CLIENT, "switch", { ...sw.record, planApproved: false,
    pauses: [], level: 0 }, sw.version);
  const brief = read("client-brief");
  const { release: _r, ...env } = brief.envelope;
  const signed = { client: CLIENT,
    body: brief.body, envelope: { ...env, client: CLIENT, version: 1,
      status: "signed-off", date: DATE,
      signOff: { by: "account-manager", date: DATE },
      clientApproval: { name: "Faisal", role: "Operations manager",
        date: DATE, proof: YES_PROOF } } };
  // the order of a job has its own signed brief: a ruling reads it
  for (const of of [{}, ofJob()].slice(0, RIG.job === undefined ? 1 : 2)) {
    const put = await store.create(CLIENT, "document",
      { ...signed, ...of } as never);
    if (!put.ok) throw new Error(put.message);
  }
  if (RIG.job !== undefined) await fileYes(store, CLIENT);
  if (more.paid !== false) await paidOrder({ client: CLIENT, host });
  const ports = host.ports;
  const settings = MarketingOperatorSettings.parse(
    marketingFixture("operator-settings"));
  const meter = marketingMeter(ports, async () => settings);
  const flagger = marketingFlagger({ ...ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  const tools = marketingToolHost(ports, flagger, {});
  const make = (o: MarketingOrchestratorOptions = {}) =>
    marketingOrchestrator(ports, { run: host.capabilities.run, tools,
      meter }, { ...more.orchestrator, ...o });
  return { host, ports, meter, flagger, tools, make, client: CLIENT };
}
export type M2aRig = Awaited<ReturnType<typeof m2aRig>>;

/** The documents of the client, as `artifact@version status`. */
export async function stateOf(r: M2aRig): Promise<string[]> {
  const l = await r.ports.store.list(CLIENT, "document");
  if (!l.ok) throw new Error(l.message);
  return l.records.map((x) => `${x.record.envelope.artifact}@`
    + `${x.record.envelope.version} ${x.record.envelope.status}`).sort();
}

/** The client's approval of the documents named, by the engine's own
 * move: what M2b's release queue will do, here done directly. */
export async function approveAsClient(r: M2aRig,
  steps: readonly { artifact: string; version: number }[]) {
  const v = await marketingReadView(r.ports, r.ports.store, CLIENT, PERIOD);
  if (!v.ok) throw new Error(v.message);
  for (const s of steps) {
    const g = await docOf(r, s.artifact, s.version);
    if (!g) throw new Error("no such document");
    const m = marketingApplyMove(g.record.envelope, { kind:
      "client-approve", name: "Faisal", role: "Operations manager",
      date: DATE, proof: s.artifact === "agency-recommendation"
        ? "Tier chosen: standard. The recommendation screen"
        : "The strategy screen" }, { today: DATE,
      major: v.view.major, newerSignedOff: false });
    if (!m.ok) throw new Error(m.message);
    const w = await r.ports.store.replace(CLIENT, "document", {
      ...g.record, envelope: m.envelope }, g.version);
    if (!w.ok) throw new Error(w.message);
  }
}

/** The stored document of an artifact and version, with its version. */
export async function docOf(r: M2aRig, artifact: string, version: number,
  client = CLIENT) {
  const l = await r.ports.store.list(client, "document", (d) =>
    d.envelope.artifact === artifact && d.envelope.version === version);
  return l.ok ? l.records[0] ?? null : null;
}

/** A request the client typed in the app, as the contract keeps it. */
export async function askAsClient(r: M2aRig, id: string) {
  const w = await r.ports.store.create(CLIENT, "client-request", { id,
    client: CLIENT, by: { userId: "u-owner-1", name: "Sam Owner",
      role: "client-owner" }, wordsData: "Please plan something new.",
    at: "2026-12-06T09:00:00.000Z" });
  if (!w.ok && w.code !== "exists") throw new Error(w.message);
}

/** Walks, lets the client approve what waits for its approval, and
 * walks again, until nothing more is made. */
export async function walkAll(r: M2aRig,
  o: MarketingOrchestratorOptions = {}, asked = true) {
  if (asked) await askAsClient(r, "00000000-0000-4000-8000-0000000000a1");
  const orch = r.make(o);
  let last: Awaited<ReturnType<typeof orch.runClient>> | undefined;
  for (let i = 0; i < 40; i += 1) {
    last = await orch.runClient({ client: CLIENT, period: PERIOD });
    if (!last.ok) break;
    const ask = last.walk.waiting.filter((s) => s.kind === "client-approve");
    if (ask.length === 0 && last.walk.ran.length === 0) break;
    if (ask.length > 0) await approveAsClient(r, ask);
  }
  return last;
}

/** A hand-made step for an agent, and the tool host of its run. */
/** Set by a test whose rig's work belongs to one job: the documents
 * stored and the tasks run from then on name it. */
export const RIG: { job?: string | undefined } = {};
export const ofJob = () => RIG.job === undefined ? {} : { jobNumber: RIG.job };

export async function runFor(r: M2aRig, agent: string, kind: string,
  artifact: string, version = 1, o: { client?: string; key?: string } = {}) {
  const client = o.client ?? CLIENT;
  const step = { kind, artifact, version, period: PERIOD, by: agent,
    ...(o.key === undefined ? {} : { key: o.key }) } as MarketingStep;
  const now = await r.ports.clock.now();
  const task = { id: marketingTaskId(client, step), client, ...ofJob(),
    agent: agent as never, artifact: artifact as never,
    step: kind, version, ...(o.key === undefined ? {} : { key: o.key }),
    todo: marketingTodoOf(step), builtFrom: [], period: PERIOD,
    state: "running" as const,
    createdAt: now.ok ? now.instant : "2026-12-06T09:00:00.000Z" };
  await r.ports.store.create(client, "task", task);
  if (kind === "start" || kind === "submit") {
    await dropStandIn(r, artifact, version, client);
    await fileInputs(r, artifact, client);
  }
  return { host: r.tools.forRun({ client, agent: agent as never, task,
    step }), task, step };
}

/** What a refusal says, whole. */
export const said = (a: { ok: boolean; message?: string }): string =>
  a.ok ? "" : String(a.message);

/** The period and key a stored document of this artifact carries. */
export function identity(artifact: string) {
  const c = (MARKETING_LIFECYCLE as Record<string, { cadence: string }>)
    [artifact]?.cadence;
  return { ...(c === "once" ? {} : { period: PERIOD }),
    ...(c === "weekly" ? { key: marketingIsoWeek(DATE) as string }
      : c === "per-campaign" || c === "on-event" ? { key: "k1" } : {}) };
}

/** Stores a document directly, as the Store would hold it. */
export async function storeDoc(r: M2aRig, artifact: string, version: number,
  status: string, more: Record<string, unknown> = {}, client = CLIENT,
  latin = false, edit?: (body: any) => unknown, ids: object = {}) {
  const s = submission(artifact, version, "draft", client, true);
  const plain = latin ? JSON.parse(JSON.stringify(s.document.body).replace(
    /[\u0600-\u06FF]/g, "a")) : s.document.body;
  const body = edit ? edit(plain) : plain;
  await dropStandIn(r, artifact, version, client);
  const lost = await fileInputs(r, artifact, client);
  const cites = (s.document.envelope.builtFrom as unknown as {
    artifact: string; version: number }[])
    .filter((c) => !lost.has(`${c.artifact}@${c.version}`));
  const w = await r.ports.store.create(client, "document", { client, body,
    ...ofJob(),
    ...identity(artifact), ...ids, envelope: { ...s.document.envelope,
      builtFrom: cites, status,
      ...more } });
  if (!w.ok) throw new Error(w.message);
  await dropOtherStandIns(r, artifact, client);
}

/** A stored document by artifact and version, shaped as a `get` answers. */
export async function getDoc(r: M2aRig, artifact: string, version: number,
  client = CLIENT) {
  const d = await docOf(r, artifact, version, client);
  return d ? { ok: true as const, record: d.record, version: d.version }
    : { ok: false as const, message: "no such document" };
}

/** The task that asked a talk: the work a manager who rules it reads. */
export const ASKING = "0a0a0a0a-0000-4000-8000-000000000001";
export async function askingTask(store: M2aRig["ports"]["store"],
  id: string = ASKING, agent = "copywriter") {
  const made = await store.create(CLIENT, "task", { id, client: CLIENT,
    agent: agent as never, artifact: "client-brief" as never, version: 1,
    step: "start", todo: "Write the first offer.", builtFrom: [],
    period: PERIOD, state: "done", createdAt: "2026-12-01T00:00:00Z" });
  if (!made.ok) throw new Error(made.message);
}
