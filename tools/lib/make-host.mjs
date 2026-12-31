// The agents' own product store for a file order (LEDGER 4lc): the
// store kept on disk beside the order file (`<order>.store`, the same
// folder the delivery commands keep), the tool host over it, and the
// package runner that runs one agent step against both. Nothing here
// judges: it runs the producing role's agent and reads what the host
// kept. Run under tsx; the packages' TypeScript loads on first use.
import { isSilence, noAnswer } from './seat-silence.mjs';
import { documentActions, judging } from './actions.mjs';
import { creditsOfIntake } from './maker-credit.mjs';
import { intakeFile } from './need-sources.mjs';
import { orderLanguages } from './scope-languages.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { withKnowledge } from './model-door.mjs';
import { gatedCommand, withUsage } from './usage.mjs';
import { runUnits } from './prompt-cache.mjs';
import { intakeRecordOf } from './make-text.mjs';
import { uaeToday } from './uae-today.mjs';
import { lifecycleOf } from './gen-loop-lifecycle.mjs';
import { DEFAULT_LIMITS, estimateUsdOf } from './spend-rule.mjs';
import { byLanguage } from './site-page-text.mjs';
import { unrepeated } from './rule-binding.mjs';
import { orderPictures } from './order-pictures.mjs';
import { briefYesOf } from './file-order-yes.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const pkg = (p) => new URL(`../../packages/${p}`, import.meta.url).href;
const LIMITS = DEFAULT_LIMITS;
/** A website order's services: the packs an agent opens (LEDGER 4on). */
const SERVICES = ['always', 'website'];

export const realClock = () => ({
  now: async () => ({ ok: true, instant: new Date().toISOString() }),
  localDate: async () => ({ ok: true, date: new Date(Date.now()
    + 4 * 3_600_000).toISOString().slice(0, 10) }),
});

/** The client's folder and the order's job in the store (once). The
 * folder is not strict: a document an agent submits names no job (the
 * tool host writes it so); the job's history is kept all the same. */
async function openJob(m, env, order, at) {
  const client = order.client;
  await env.store.create('operator-own', 'client-number',
    { client: 'operator-own', n: 1, owner: client, at });
  await env.store.create(client, 'client-file', { client, number: 'C-0001',
    strict: false, createdAt: at });
  const had = await env.store.list(client, 'job');
  if (had.ok && had.records[0]) return had.records[0].record.number;
  const o = await m.marketingOpenJob(env, { client, kind: 'website',
    title: `${client} website`, ...(order.orderId
      ? { order: order.orderId } : {}),
    by: { kind: 'system', id: 'order-open' } });
  if (!o.ok) throw new Error(o.message);
  return o.job.number;
}

/** The brief the order's records carry is put on file in its store,
 * once: what is built on it cites a document the store holds. */
async function fileBrief(store, order) {
  const client = order.client;
  const file = (order.records ?? []).find((r) =>
    r.artifact === 'client-brief')?.files?.[0];
  if (!file || !fs.existsSync(file)) return;
  const had = await store.list(client, 'document', (d) =>
    d.envelope.artifact === 'client-brief');
  if (!had.ok) throw new Error(`the brief: ${had.message}`);
  if (had.records.length > 0) return;
  const { jobNumber: _job, ...doc } = JSON.parse(
    fs.readFileSync(file, 'utf8'));
  if (!doc.envelope?.clientApproval) return;
  const made = await store.create(client, 'document',
    { ...doc, client });
  if (!made.ok) throw new Error(`the brief: ${made.message}`);
}

/** Opens the order's product store and the host over it; opens the
 * order's job in it (once). `file`: the order file path. */
export async function openMakeHost(file, order) {
  briefYesOf(order);
  const m = await import(pkg('marketing/src/marketing/index.ts'));
  const h = await import(pkg('host-file/src/index.ts'));
  const e = await import(pkg('engine/src/marketing/index.ts'));
  const clock = realClock();
  const r = await h.openFileHost(`${path.resolve(file)}.store`,
    { clock, allowInsideRepository: true,
      orderYes: () => briefYesOf(order) ?? null });
  if (!r.ok) throw new Error(`product store: ${r.code}: ${r.message}`);
  const { host } = r;
  const client = order.client;
  const env = { store: host.ports.store,
    now: () => new Date().toISOString() };
  const at = env.now();
  const job = await openJob(m, env, order, at);
  // what the client said: the tool host judges a brief against it
  await env.store.create(client, 'intake', intakeRecordOf(order, at));
  await seedAccount(m, env.store, order, at);
  await fileBrief(env.store, order);
  // the agents look at the client's own site through the site port
  const sl = await import(pkg('site-look/src/index.ts'));
  const ports = { ...host.ports,
    site: sl.createSiteLook({ files: host.ports.files }) };
  const flagger = m.marketingFlagger({ ...ports,
    classifier: m.marketingScriptedClassifier(() => undefined) });
  // the gates `make` applies after a run, by artifact: the agent's
  // `artifact_check` runs them on a draft (am-40); a step registers its own.
  // MAKE_TEST_UNCHECKED=1 (tests only) stands in a maker that never
  // checks, to prove the host's own gates still judge what it files.
  const gates = new Map();
  const stepGates = (artifact, body) => gates.get(artifact)?.(body) ?? [];
  // the pictures a tool makes reach the model as pictures
  const v = await import(pkg('vision/src/index.ts'));
  const pictures = fs.mkdtempSync(path.join(os.tmpdir(), 'mf-shown-'));
  const tools = v.withPictures(m.marketingToolHost(ports, flagger,
    { stepGates, checkFirst: checkFirstOf(process.env),
      ...orderPictures(path.dirname(path.resolve(file))),
      signedCredits: signedCreditsOf(order) }), ports.files, pictures);
  return { m, e, host, env, store: env.store, client, job, gates,
    clock, tools, close: () => { fs.rmSync(pictures,
      { recursive: true, force: true }); return host.close(); } };
}

/** A written (stand-in) brief is not a signed intake: it has no
 * footer, so no sentence is set aside for it. */
function signedCreditsOf(order) {
  try {
    return creditsOfIntake(intakeFile(order));
  } catch (e) {
    if (e instanceof SyntaxError) return [];
    throw e;
  }
}

/** Whether the sector bar judges this run: a sign-off or a review. */
export const barJudged = (spec) => ['sign-off', 'review'].includes(spec.kind);

/** Whether a for-review submit needs a clean `artifact_check` (am-40).
 * Only a test run (node's own test runner sets NODE_TEST_CONTEXT) may
 * turn it off with MAKE_TEST_UNCHECKED=1: a real run never does, even
 * with the variable left in the shell. */
export const checkFirstOf = (vars) => !(vars.MAKE_TEST_UNCHECKED === '1'
  && vars.NODE_TEST_CONTEXT);

/** The document of an artifact's version, with the store's version
 * of the record; undefined when none is kept. Without a version, the
 * latest one kept. */
export async function docOf(w, artifact, version) {
  const l = await w.store.list(w.client, 'document', (d) =>
    d.envelope.artifact === artifact
    && (version === undefined || d.envelope.version === version));
  const found = l.ok ? l.records.sort((a, b) => b.record.envelope.version
    - a.record.envelope.version)[0] : undefined;
  return found && { ...found, record: { ...found.record,
    body: byLanguage(artifact, found.record.body) } };
}

/** The task of a step, made in the store (or taken again after a run
 * that did not finish) and set running. */
export async function taskOf(w, spec, step) {
  const { m, store, client } = w;
  const id = m.marketingTaskId(client, step);
  const task = { id, client, agent: spec.agent,
    artifact: step.artifact, step: spec.name ?? step.kind,
    version: step.version, todo: spec.todo, builtFrom: spec.builtFrom ?? [],
    period: spec.period, state: 'running',
    createdAt: new Date().toISOString() };
  const made = await store.create(client, 'task', task);
  if (made.ok) return task;
  const had = await store.get(client, 'task', id);
  if (!had.ok) throw new Error(`task: ${made.message}`);
  const put = await store.replace(client, 'task',
    { ...had.record, ...task, createdAt: had.record.createdAt },
    had.version);
  if (!put.ok) throw new Error(`task: ${put.message}`);
  return task;
}

/** Where the events of a run are kept: one line each, beside the
 * order file (the runner scrubs them; none carries a secret). */
function sinkOf(dir, spec, events) {
  fs.mkdirSync(dir, { recursive: true });
  const f = path.join(dir, `${spec.artifact}-${spec.agent}-${spec.kind}`
    + '.jsonl');
  fs.writeFileSync(f, '');
  return { file: f, event: (e) => {
    events.push(e);
    fs.appendFileSync(f, `${JSON.stringify(e)}\n`);
  } };
}

/** The model session of one step, metered (LEDGER 4la): the call is
 * held against the job's cap, and a line with the cost the session
 * reports is added to the job's usage.jsonl, under the job number and
 * the order, also for a job of our own (INT-). `deps.model`: a trial
 * runs every agent on one model (workers run Sonnet, LEDGER 4ge); only
 * Claude is ever named (LEDGER 4na). */
export function metered(inner, spec, deps, lc) {
  const limits = deps.limits ?? LIMITS;
  return { run: (r) => withUsage({ job: spec.jobNumber,
    service: spec.service,
    step: spec.name ?? spec.artifact, role: spec.agent,
    root: deps.jobsRoot, preBrief: spec.artifact === 'client-brief',
    actions: documentActions(spec.artifact,
      { judge: judging({ stepKind: spec.kind, step: spec.name }) }) },
  async () => {
    const model = deps.model ?? r.model;
    const got = await gatedCommand({ provider: 'anthropic', model,
      query: String(r.first ?? ''), estimateUsd: estimateUsdOf(limits) },
    async (k) => {
      const end = await inner.run({ ...r, model,
        ...sentOf(spec, r, k) });
      return { costUsd: end.costMicros == null ? null
        : end.costMicros / 1e6, units: unitsOf(end),
        requestId: randomUUID(), answer: end };
    });
    return got.answer;
  }) };
}

/** The system and first message of a call. The concept maker is sent
 * nothing twice, and the sizes are printed: the system text is the part
 * that stays the same between its calls, so the cache can serve it. */
function sentOf(spec, r, k) {
  const system = withKnowledge(r.system, k);
  const all = r.first;
  if (spec.artifact !== 'website-concept' || barJudged(spec)) {
    return { system, first: all };
  }
  const first = unrepeated(all, system);
  console.log(`SIZE concept maker call: system ${system.length}, message ${
    first.length} characters (${all.length - first.length} repeated left `
    + `out); cacheable ${Math.round(100 * system.length
      / (system.length + first.length))}%`);
  return { system, first };
}

/** What a run's usage line records, with the cache figures. */
const unitsOf = (end) => runUnits(end.usage);

/** `inner`, noting in `silence` where the seat gave nothing: the runner
 * keeps a failed run's words alone, so the mark is taken here. */
function hearing(inner) {
  const got = { silence: undefined };
  got.session = { run: async (r) => {
    try {
      const end = await inner.run(r);
      if (end.silent) got.silence = end.error;
      return end;
    } catch (e) {
      if (isSilence(e)) got.silence = e.message;
      throw e;
    }
  } };
  return got;
}

/** Runs one agent step: `spec` { agent, kind ('start'|'sign-off'|
 * 'submit'), artifact, version, name, todo, builtFrom, period, shared,
 * jobNumber, runsDir }. `deps.session`: a model session (a test's); the
 * real one is the Claude Agent SDK's. Returns { ok, why, run, text,
 * costUsd, events, log }. */
export async function runStep(w, spec, deps = {}) {
  const { createRunner, sdkSession } = await import(
    pkg('runner/src/index.ts'));
  const step = { kind: spec.kind, artifact: spec.artifact,
    version: spec.version, by: spec.agent };
  let lc;
  try { lc = lifecycleOf(spec, deps, SERVICES); } catch (e) {
    // a refused pool is a failed step with its reason (LEDGER 4tz)
    return { ok: false, events: [], text: '', costUsd: 0,
      why: `pool-refused: ${e.message}` };
  }
  if (lc.held) return { ok: false, held: true, events: [], text: '',
    costUsd: 0, why: 'review held (4ua): the document waits for its '
      + 'review, nothing is signed off' };
  const made = await taskOf(w, spec, step);
  // the maker is told to send its own word on each document it uses
  const task = { ...made,
    todo: await w.m.marketingHandOverTodo(w.store, made) };
  const events = [];
  const sink = sinkOf(spec.runsDir, spec, events);
  const inner = deps.session
    ?? sdkSession(process.env.MARKETING_RUNNER_CLAUDE);
  // every paid call is metered under the order's job number (LEDGER
  // 4la), also a job of our own (INT-): a task names a store job only
  const heard = hearing(metered(inner, spec, deps, lc));
  const session = heard.session;
  const runner = createRunner({ root, clock: w.clock, ids: w.host.ids,
    session,
    limits: deps.limits ?? LIMITS, sink, services: SERVICES,
    ...(spec.shared ? { shared: spec.shared } : {}),
    liftStep: { jobNumber: spec.jobNumber, runsDir: spec.runsDir },
    ...(deps.loop ? { loop: deps.loop } : {}),
    ...(deps.jobsRoot ? { jobsRoot: deps.jobsRoot } : {}) });
  const tools = w.tools.forRun({ client: w.client, agent: spec.agent,
    task, step });
  const res = await runner.run(w.client, { task, tools });
  // a seat that gave nothing is no failed step: the job runner asks again
  if (heard.silence !== undefined) {
    throw noAnswer(`${spec.agent}: ${heard.silence}`);
  }
  const said = events.filter((x) => x.kind === 'message'
    && x.role === 'assistant').map((x) => x.text);
  const out = { events, log: path.relative(process.cwd(), sink.file),
    text: said.at(-1) ?? '' };
  if (!res.ok) return { ...out, ok: false, why: `${res.code}: ${res.message}`,
    costUsd: 0 };
  const run = res.run;
  const costUsd = run.actualCost / 1e6;
  // the model that answered: a trial's own, else the agent file's
  out.model = deps.model ?? run.model;
  const done = run.state === 'done';
  out.loop = lc.write(spec.runsDir, { ...out, ok: done });
  return done ? { ...out, ok: true, run, costUsd }
    : { ...out, ok: false, run, costUsd,
      why: `the run ${run.state}: ${run.errorData ?? 'no reason given'}` };
}

export { uaeToday };

/** Applies the client's approval to a signed-off document in the
 * store (the engine's own move) and keeps it. Returns the answer. */
export async function approveDoc(w, artifact, version, who,
  now = Date.now()) {
  const found = await docOf(w, artifact, version);
  if (!found) return { ok: false, message: `no ${artifact} v${version} `
    + 'in the product store' };
  const today = uaeToday(now);
  const moved = w.e.marketingApplyMove(found.record.envelope,
    { kind: 'client-approve', name: who.name, role: who.role, date: today,
      proof: who.proof }, { today, major: false, newerSignedOff: false });
  if (!moved.ok) return { ok: false, message: moved.message };
  const put = await w.store.replace(w.client, 'document',
    { ...found.record, envelope: moved.envelope }, found.version);
  return put.ok ? { ok: true } : { ok: false, message: put.message };
}

/** One entry in the job's history (the store's own log). */
export function logEvent(w, by, kind, step, ref, what) {
  return w.m.marketingLogEvent(w.env, { client: w.client, job: w.job,
    by, kind, step, ref, what });
}

/** A check of the word a client typed: the confirming word of the
 * order's intake question set (org/intake `confirmWords`), the same
 * rule as the intake's own confirm. */
export async function confirmWordOf(order) {
  const m = await import(pkg('marketing/src/marketing/index.ts'));
  const signed = order.intake?.kind === 'chat'
    ? JSON.parse(fs.readFileSync(path.resolve(order.intake.file), 'utf8'))
    : undefined;
  const set = m.marketingIntakeSet(signed?.service ?? 'website');
  return (typed) => m.marketingIsConfirmWord(set, typed);
}

/** The client's account facts the tool host reads before it keeps a
 * document (profile, switch, settings, content choice, the website
 * order): taken from the order, never invented. The names come from
 * `order.names` (`make --name-ar`); the first make writes them. */
async function seedAccount(m, store, order, at) {
  const client = order.client;
  const f = (n) => ({ ...m.marketingFixture(n), client });
  const { sample: _s, ...profile } = f('client-profile');
  const studied = order.intake?.kind === 'chat';
  const put = (c, r) => store.create(client, c, r);
  await put('profile', { ...profile, names: order.names,
    sector: String(order.sector ?? 'website client'),
    regulated: { ...profile.regulated, verdict: 'not-regulated',
      value: false },
    languages: orderLanguages(order), links: [] });
  await put('switch', { ...f('switch'), pauses: [] });
  await put('settings', f('client-settings'));
  await put('content-choice', f('content-choice'));
}
