// The metered gateway (LEDGER 4la): every paid call of the agency goes
// through `gatedFetch` (or `gatedHttp`, the same for the media-gen
// seam). A paid call needs a job number and a step; an internal job with
// no order is refused when it would take it past its cap, work on an
// order never is (4ys); and each call, whether it
// worked or not, adds one line to the job folder's usage.jsonl. The
// file is only ever appended to. Before a paid call is sent a
// "pending" line is written (write-ahead); the answer's line closes
// it, so a killed run leaves a record. A call that ended in a 5xx
// (a 524 included), a time-out, an abort or no answer is recorded at
// its full likely cost (the prompt and the call's whole output
// limit), because Google goes on generating after the relay gives up.
// A 4xx is the provider turning the request away: nothing held.
//
// Who is calling is read from `withUsage({ job, step, role }, fn)` or
// from MF_USAGE_JOB, MF_USAGE_STEP, MF_USAGE_ROLE. The jobs folder is
// MF_JOBS_ROOT (clients/<C-0001>/jobs/<job>-<kind>/, LEDGER 4ki;
// an internal job INT-<name> sits in <root>/internal/<job>/). The cap
// is `order-file/cap.json` in the job folder: {"capUsd": 5}.
import { STOPPED, stoppedNow } from './stop-look.mjs';
import { noteLine } from "./usage-watch.mjs";
import { writeAtomic } from "./atomic-write.mjs";
import { answered, sending } from "./paid-mark.mjs";
import { AsyncLocalStorage } from "node:async_hooks";
import fs from "node:fs";
import path from "node:path";
import { papersUnread } from "./needed-file.mjs";
import { orderFileInHand } from "./sector-bar-door.mjs";
import { parseJson } from "./own-record.mjs";
import { answeredBy, pinned, pinnedBody, servedExact, takenFrom }
  from "./claude-pair.mjs";
import { geminiRefusal } from "./gemini-role.mjs";
import { noteWorked } from "./worked-from.mjs";
import { keepAnswer } from "./answer-keep.mjs";
import { fileTalks } from "./talk-seat.mjs";
import { actionContext, shaped, stripAnswer, takeFollowed }
  from "./actions.mjs";
import { fillGaps, gapDir, isFilling, keep as keepGap, keepResults }
  from "./action-gaps.mjs";
import { actionsFor } from "./action-steps.mjs";
import { kindOf } from "./usage-kind.mjs";
import { assertPremake } from "./pre-make.mjs";
import { goReason } from "./picture-go.mjs";
import { barDoor, barHttp } from "./sector-bar-door.mjs";
import { ruleCall } from "./rule-door.mjs";
import { passedOf } from "./set-marks.mjs";
import { makerWriteCall } from "./maker-write.mjs";
import { outsiderCall } from "./outsider-door.mjs";
import { cardKnowledge, cardWriteCall } from "./card-write.mjs";
import { isRender, planProblem } from "./render-plan.mjs";
import { openingPlanProblem, openingProblem } from "./opening-guides.mjs";
import { takeRecord } from "./prompt-record.mjs";
import { isUncapped } from "./claude-uncapped.mjs";
import { withFlag } from "./cost-flag.mjs";
import { heldReason } from "./usage-vendors.mjs";
import { assertClaude, importLines, recordSpend, withTruth }
  from "./spend.mjs";
import {
  assemble, checkOutput, DoorRefusal, inject, recordOf, RuleBreach,
} from "./model-door.mjs";
import { answerFaults } from './door-lines.mjs';
import { PROMPT_MAX, READER_SYSTEMS, readerList }
  from './reader-prompts.mjs';
import { modelOfAgent } from './seat-model.mjs';
import {
  capMicros, estimateCall, isPaid, modelOf as meterModelOf, PRICE_FILE,
  readAnswer, readRequest, usd,
} from "./usage-meter.mjs";

export const USAGE_FILE = "usage.jsonl";
export const CAP_FILE = path.join("order-file", "cap.json");
/** The order the job belongs to (LEDGER 4lt): {"orderId": "..."}. */
export const ORDER_FILE = path.join("order-file", "order-id.json");
/** The shape of an order id: the same as the contract's
 * MarketingOrderId (a test holds the two together). */
export const ORDER_ID = /^[a-z0-9][a-z0-9-]{1,98}$/;
const JOB = /^(C-\d{4}-J\d{3}|INT-[a-z0-9][a-z0-9-]*)$/;
const store = new AsyncLocalStorage();
let refusal = null;

/** A paid call that was not sent, and why. */
export class UsageRefusal extends Error {
  constructor(message) {
    super(`usage refused: ${message}`);
    this.name = "UsageRefusal";
  }
}

/** The most recent refusal of this process (the seam of an adapter
 * may report it as an unknown charge; the words are here). */
export const lastRefusal = () => refusal;

/** What a call inside a job keeps from the call around it. */
export const READER_KIND = "search-reader";
const READER_ESTIMATE_USD = 0.1;
const JOB_KEYS = ["root", "dir", "service", "order", "spend", "reader"];

/** Runs `fn` with a caller: { job, step, role, root?, dir? }. A call made
 * inside the same job inherits where its records are, its service and
 * its order, so no maker deep in an order can lose them (22 December: a
 * picture was refused for want of a root). Another job inherits none. */
export function withUsage(ctx, fn) {
  const outer = store.getStore();
  const kept = outer?.job && (ctx.job ?? outer.job) === outer.job
    ? Object.fromEntries(["job", ...JOB_KEYS]
      .filter((k) => outer[k] !== undefined).map((k) => [k, outer[k]]))
    : {};
  return store.run({ ...kept, ...defined(ctx) }, fn);
}

/** The keys of `o` that hold a value: a caller that names no job (or
 * no root) leaves the environment's, it does not blank it. */
const defined = (o) => Object.fromEntries(Object.entries(o ?? {})
  .filter(([, v]) => v !== undefined));

/** The caller of a paid call: the environment, then withUsage. */
export function usageContext() {
  const e = process.env;
  return { job: e.MF_USAGE_JOB, step: e.MF_USAGE_STEP,
    role: e.MF_USAGE_ROLE, root: e.MF_JOBS_ROOT,
    service: e.MF_USAGE_SERVICE, order: e.MF_USAGE_ORDER,
    ...defined(store.getStore()) };
}

/** The job folder of a job number under a jobs root, or null. */
export function jobDir(root, job) {
  const c = /^(C-\d{4})-J\d{3}$/.exec(job);
  if (!c) return path.join(root, "internal", job);
  const base = path.join(root, "clients", c[1], "jobs");
  if (!fs.existsSync(base)) return null;
  const hit = fs.readdirSync(base).find((n) => n.startsWith(`${job}-`));
  return hit ? path.join(base, hit) : null;
}

/** The time, in the UAE's +04:00. */
export function nowUae(d = new Date()) {
  return new Date(d.getTime() + 4 * 3600_000).toISOString()
    .replace("Z", "+04:00");
}

/** Every raw line of a job's usage file, oldest first: pending
 * lines and the lines that close them. */
export function readUsageRaw(dir) {
  const f = path.join(dir, USAGE_FILE);
  if (!fs.existsSync(f)) return [];
  return fs.readFileSync(f, "utf8").split("\n").filter(Boolean)
    .map((l) => JSON.parse(l));
}

/** The calls of a job, oldest first: one line a call. A pending line
 * that an answer line closed is left out; one nothing closed (the
 * run was killed) stays, held at its worst case. */
export function readUsage(dir) {
  const raw = readUsageRaw(dir);
  const closed = new Set(raw.filter((l) => l.outcome !== "pending"
    && l.callId).map((l) => l.callId));
  // a later word on an ended job replaces the line of its call
  const fixed = new Map(raw.filter((l) => l.corrects)
    .map((l) => [l.callId, l]));
  return raw.filter((l) => (l.outcome !== "pending"
    || !closed.has(l.callId))
    && (!fixed.has(l.callId) || fixed.get(l.callId) === l));
}

/** The job's cap in USD, or null when its order file holds none. */
export function readCap(dir) {
  const f = path.join(dir, CAP_FILE);
  if (!fs.existsSync(f)) return null;
  const c = JSON.parse(fs.readFileSync(f, "utf8")).capUsd;
  return typeof c === "number" && c >= 0 ? c : null;
}

/** Writes the cap of a job into its order file. */
export function writeCap(dir, capUsd) {
  fs.mkdirSync(path.join(dir, "order-file"), { recursive: true });
  writeAtomic(path.join(dir, CAP_FILE),
    `${JSON.stringify({ capUsd })}\n`);
}

/** Whether a call of unknown cost may have been charged: one that
 * got no answer, or an answer of 5xx. A 4xx answer is the provider
 * turning the request away before any work (a judgement, written
 * here once), so it holds nothing against the cap. */
export const mayBeCharged = (l) =>
  l.outcome !== "error" || (l.status ?? 500) >= 500;

/** USD held against the cap: known costs, and for a call whose cost
 * is unknown and may have been charged, its estimate. */
export function spentUsd(lines) {
  return lines.reduce((a, l) => a + (typeof l.costUsd === "number"
    ? l.costUsd : mayBeCharged(l) ? (l.estimateUsd ?? 0) : 0), 0);
}

/** The order id a job folder holds, or null when none is recorded. */
export function readOrderId(dir) {
  const f = path.join(dir, ORDER_FILE);
  if (!fs.existsSync(f)) return null;
  const id = parseJson(fs.readFileSync(f, "utf8")).orderId;
  return typeof id === "string" && ORDER_ID.test(id) ? id : null;
}

/** The service(s) a job folder's order names, or undefined (4tz). */
export function readService(dir) {
  const f = path.join(dir, ORDER_FILE);
  if (!fs.existsSync(f)) return undefined;
  const o = JSON.parse(fs.readFileSync(f, "utf8"));
  return o.services ?? o.service;
}

/** The service(s) of a job's order, from the order's own record
 * (undefined when none: the door then refuses the call). */
export function serviceOfJob(root, job) {
  const dir = root ? jobDir(root, job) : null;
  return dir ? readService(dir) : undefined;
}

/** Records the job's order. A job belongs to one order: a second,
 * different id is refused. */
export function writeOrderId(dir, orderId, service) {
  if (!ORDER_ID.test(orderId ?? "")) fail(`"${orderId}" is not an `
    + "order id (lower-case letters, digits and hyphens)");
  const have = readOrderId(dir);
  if (have !== null && have !== orderId) fail(`this job belongs to `
    + `order ${have}; it cannot also belong to ${orderId}`);
  fs.mkdirSync(path.join(dir, "order-file"), { recursive: true });
  writeAtomic(path.join(dir, ORDER_FILE),
    `${JSON.stringify({ orderId, ...(service ? { service } : {}) })}\n`);
}

function fail(msg) {
  refusal = msg;
  console.error(`usage refused: ${msg}`);
  throw new UsageRefusal(msg);
}

/** Every paid call passes here first: work a person stopped buys none. */
async function refuseStopped() {
  if (await stoppedNow()) throw new UsageRefusal(STOPPED);
}

/** Why a caller has no job folder, or { dir }; nothing is created. */
function folderOf(c) {
  const why = (m) => ({ why: m });
  if (!c.job || !JOB.test(c.job)) return why("a paid call needs a job "
    + `number (C-0001-J001 or INT-<name>); got ${c.job ?? "none"}`);
  if (!c.step) return why(`job ${c.job}: a paid call needs a step`);
  const dir = c.dir ?? (c.root ? jobDir(c.root, c.job) : null);
  if (!dir) return why(`job ${c.job}: no job folder (set MF_JOBS_ROOT)`);
  if (!c.job.startsWith("INT-") && !fs.existsSync(dir)) {
    return why(`job ${c.job}: folder not found`);
  }
  return { dir };
}

function folder(c) {
  const f = folderOf(c);
  if (f.why) fail(f.why);
  if (c.job.startsWith("INT-")) fs.mkdirSync(f.dir, { recursive: true });
  // no paid make, by any door, on papers that cannot all be read
  const unread = papersUnread(orderFileInHand()
    ?? path.join(f.dir, "order.json"), c.job);
  if (unread.length) fail(`job ${c.job}: ${unread.join("; ")}`);
  return f.dir;
}

/** The cap the order record holds (order-file/order.json), or null. */
export function recordCap(dir) {
  const f = path.join(dir, "order-file", "order.json");
  if (!fs.existsSync(f)) return null;
  const rows = JSON.parse(fs.readFileSync(f, "utf8"));
  return rows.find((o) => typeof o.capUsd === "number")?.capUsd ?? null;
}

/** What is held against the cap: Claude's spend is metered and
 * reported but never held (LEDGER 4ui). */
export const heldUsd = (lines) => spentUsd(lines.filter((l) =>
  !isUncapped(l.provider)));

/** The owner's no-cap rule (LEDGER 4qb) as the order records it:
 * cap "none" until the order is finished, said by someone. */
export const noCapRule = (sp) => sp?.cap === "none"
  && sp.until === "order-finished"
  && [sp.by, sp.said].every((v) => typeof v === "string"
    && v.trim().length > 0);

/** Sets a job's cap, or takes it away where the owner's no-cap rule
 * stands (`capUsd` null): a cap left behind would still refuse. */
export function setCap(dir, capUsd) {
  if (capUsd === null) fs.rmSync(path.join(dir, CAP_FILE), { force: true });
  else writeCap(dir, capUsd);
}

/** The cap a job is held to: cap.json, else a number the order's spend
 * rule gives; null when none (a no-cap rule is not a cap). */
function capOf(c, dir) {
  const cap = readCap(dir);
  if (cap !== null) return cap;
  const n = c.spend?.cap;
  return typeof n === "number" && n > 0 ? n : null;
}

/** A run's own budget: a caller that sets one (`budgetUsd` in
 * `withUsage`, or MF_RUN_BUDGET_USD) asks the gateway to keep a live run
 * inside it, for every provider but Claude: no budget stops or refuses a
 * Claude call (LEDGER 4ui; the spend is watched, not capped). The call
 * is refused before it starts when what the job has spent, with this
 * call's estimate, would cross it. */
function budgetOf(c, provider) {
  if (isUncapped(provider)) return null; // LEDGER 4ui: no budget on Claude
  const n = Number(c.budgetUsd ?? process.env.MF_RUN_BUDGET_USD);
  return Number.isFinite(n) && n > 0 ? n : null;
}
function budgetReason(c, dir, next, provider) {
  const budget = budgetOf(c, provider);
  if (budget === null) return null;
  const spent = spentUsd(readUsage(dir));
  return spent + next > budget + 1e-9
    ? `job ${c.job}: this call may cost up to USD ${next.toFixed(4)}, `
      + `USD ${spent.toFixed(4)} is spent and the run's budget is USD `
      + `${budget.toFixed(4)}` : null;
}

/** Work on an order: the call names one, the job folder holds one, or
 * the job is a client's. No money figure stops it (4ys): its spend is
 * recorded and reported. An internal job with no order (a proof, an
 * experiment) keeps the ceiling it was given. */
const orderWork = (c, dir) => Boolean(c.order || readOrderId(dir))
  || /^C-\d{4}-J/.test(c.job ?? '');

/** The reason a paid call to `provider` of up to `next` USD is refused
 * by the cap, or null. Sends nothing, writes nothing. */
function capReason(c, dir, provider, next) {
  if (orderWork(c, dir)) return null; // 4ys: no figure stops an order
  const run = budgetReason(c, dir, next, provider);
  if (run) return run;
  if (isUncapped(provider)) return null; // LEDGER 4ui: no cap for Claude
  const cap = readCap(dir);
  const rec = recordCap(dir);
  if (rec !== null && rec !== cap) return `job ${c.job}: the order record `
    + `holds a cap of USD ${rec} and ${CAP_FILE} says ${cap}`;
  const held = capOf(c, dir);
  if (held === null) return noCapRule(c.spend) ? null
    : `job ${c.job}: its order file holds no cap (${CAP_FILE})`;
  const spent = heldUsd(readUsage(dir));
  if (spent + next > held + 1e-9) {
    return `job ${c.job}: this call may cost up to USD ${next.toFixed(4)}, `
      + `USD ${spent.toFixed(4)} is spent and the cap is USD `
      + `${held.toFixed(4)}`;
  }
  return null;
}

function checkCap(c, dir, e, provider) {
  // 5bj: a picture go on the order holds, whatever the money rule says
  const out = goReason(c.spend?.pictures, { job: c.job, provider,
    model: e.model, order: c.order ?? readOrderId(dir) });
  if (out) fail(out);
  const why = capReason(c, dir, provider, usd(capMicros(e, provider)));
  if (why) fail(why);
}

/** Free: the reason the gateway would refuse a call to `provider` of up
 * to `nextUsd` for this caller (the folder, the job, the cap), or null.
 * `ctx` is merged over the environment as `withUsage` is. Nothing is
 * sent and no line is written (am-32). */
export function capRefusal(ctx, provider, nextUsd = 0) {
  const c = { ...usageContext(), ...defined(ctx) };
  const f = folderOf(c);
  if (f.why) return f.why;
  return capReason(c, f.dir, provider, nextUsd);
}

// a reported cost in micro dollars; one not reported stays unknown,
// never USD 0: the line says "unknown" and the estimate is held
const microsOf = (cost) => Number.isFinite(cost)
  ? Math.round(cost * 1e6) : null;
const reported = (cost) => ({ micros: microsOf(cost),
  ...Number.isFinite(cost) ? { basis: "reported" } : {} });

function toLine(c, r, e, o) {
  return {
    at: nowUae(), job: c.job, order: o.order ?? null, step: c.step,
    role: c.role ?? "unknown",
    // the talk this call belongs to, or the own step it is (call-name.mjs)
    ...c.named,
    provider: r.provider, model: o.model ?? e.model,
    units: o.units ?? e.units,
    kind: kindOf({ provider: r.provider, model: o.model ?? e.model }),
    priceTable: PRICE_FILE, priceRows: o.rows ?? e.rows,
    costUsd: o.micros == null ? "unknown" : usd(o.micros),
    estimateUsd: usd(capMicros(e, r.provider)), basis: o.basis ?? e.basis,
    ...(e.expectTokensIn ? { expectedTokensIn: e.expectTokensIn } : {}),
    outcome: o.outcome, status: o.status ?? null, callId: o.callId,
    requestId: o.requestId ?? `local-${crypto.randomUUID()}`,
    ...(o.reason ? { reason: String(o.reason) } : {}),
    ...(o.door ?? {}),
  };
}

/** The knowledge door (LEDGER 4sk): what a call of this caller's role
 * carries, or a refusal that is logged and thrown. */
export function doorOf(c, dir) {
  const a = actionContext();
  const declared = [...new Set([...(a.actions ?? []), ...(c.actions ?? [])])];
  const order = c.order ?? readOrderId(dir) ?? undefined;
  // a call that names no action is given its step's (4zt)
  const { actions, step: byStep } = isFilling() ? { actions: declared }
    : actionsFor(declared, { step: c.step, askStep: c.askStep,
      role: c.role, order, stepKind: c.stepKind });
  try {
    const k = assemble(c.role, undefined, { jobsRoot: c.root, step: c.step,
      blind: c.blind,
      service: c.services ?? c.service ?? readService(dir),
      query: c.query, queries: c.queries, gate: c.gate, order, byStep,
      stepKind: byStep ? (byStep.judge ? "review" : "make") : c.stepKind,
      preBrief: c.preBrief, kind: c.kind ?? a.kind,
      actionText: c.actionText ?? c.query,
      renderModel: c.renderModel ?? a.model, filling: isFilling(),
      picked: c.picked, actions });
    if (!k.pool?.segments?.length) throw new DoorRefusal("the call has "
      + "no pool record");
    // the receipt of a piece reads this off the line (social-receipt)
    if (a.pieceId && k.pool.guides) k.pool.guides = { ...k.pool.guides,
      piece: a.pieceId };
    return k;
  } catch (err) {
    if (err instanceof DoorRefusal) {
      fs.appendFileSync(path.join(dir, "door-refusals.jsonl"),
        `${JSON.stringify({ at: nowUae(), job: c.job, step: c.step,
          role: c.role ?? null, why: err.message })}\n`);
      fail(`job ${c.job ?? "none"}: ${err.message}`);
    }
    throw err;
  }
}

/** A site call short of the website guide is refused before it is paid. */
function refuseShort(c, k) {
  const why = k && openingProblem(c.step, k.pool.guides);
  if (why) fail(`job ${c.job ?? "none"}: ${why}`);
}

/** A guide that is missing does not stop the call (4zo): the nearest
 * guides, or a provisional one from research, go with it, and the gap is
 * kept for the audit step. */
async function withGapsFilled(k, c) {
  if (!k.gaps?.length || isFilling()) return k;
  const dir = gapDir(process.env, c.root);
  // a step in no row has its guides already: recorded, never researched
  const unlisted = k.gaps.filter((g) => g.undeclared).map((g) => ({
    action: g.action, why: g.why, used: "nearest" }));
  for (const g of unlisted) {
    keepGap(dir, { action: g.action, missing: g.why, used: g.used });
  }
  const lacking = k.gaps.filter((g) => !g.undeclared);
  const got = lacking.length ? await fillGaps(lacking, {
    task: c.actionText ?? c.query ?? "", dir, ask: seatAsk,
    maker: c.role ?? "project-manager", say: talkSeat,
    ...fileTalks(path.join(dir, "talks", `${c.job ?? "none"}.json`)) })
    : { block: "", record: [] };
  k.pool.guides = { ...k.pool.guides, gaps: [...unlisted, ...got.record] };
  return { ...k, guides: [k.guides, got.block].filter(Boolean)
    .join("\n\n") };
}

/** A side of the guide talk, asked under its own role. */
const talkSeat = (role, step, task, channel) => withUsage({ role,
  step: `guide-talk-${step}` }, () => seatAsk({ channel,
  model: modelOfAgent(role), system: "", task }));

/** The research and check seats: metered like any call. */
async function seatAsk(q) {
  // never bundled into the web app: Node loads it when a call is made
  const { claudeAsk } = await import(
    /* turbopackIgnore: true */ "./claude-ask.mjs");
  return (await claudeAsk({ ...q, step: "guide-gap" })).text;
}

/** A review's notes judge work, they are not client copy: the copy's
 * size-word check (copyAmbitionFaults, 4rb) does not apply to them;
 * every other check does. */
export const reviewFaults = (c, faults) => c.stepKind !== 'review'
  ? faults : faults.filter((f) => !f.startsWith('copyAmbitionFaults:'));

/** The words a call carried: the rules, guides and passages. */
const sentText = (k) => k
  && [k.text, k.guides, k.passageBlock].join("\n");

/** Judges an answer's text against the rules the call carried; a
 * breach is filed and thrown, so it is sent back before anyone sees
 * it. */
async function judged(dir, c, r, e, k, a, callId, order) {
  const text = typeof a?.text === "string" ? a.text
    : typeof a?.answer?.text === "string" ? a.answer.text : null;
  if (text === null) return;
  keepAnswer(dir, callId, text);
  const faults = reviewFaults(c, await answerFaults(c, text,
    (t) => checkOutput(k, t)));
  if (faults.length === 0) return;
  append(dir, toLine(c, r, e, { ...reported(a.costUsd),
    units: a.units, requestId: a.requestId, order,
    callId, outcome: "breach", status: 200, door: { ...recordOf(k),
      breach: faults } }));
  throw new RuleBreach(k.agent, faults, text);
}

/** What a call that went wrong cost, as far as can be told: a 5xx,
 * a time-out, an abort or no answer is held at the worst case; a 4xx
 * (turned away) at nothing. */
function lost(e, r, status) {
  const charged = status === undefined || status >= 500;
  return charged ? { micros: capMicros(e, r.provider),
    basis: "likely-full" } : { micros: null };
}

/** Appends a line. A closing line of a Claude call over its expected
 * cost carries a `flag` with the reasons (LEDGER 4ui); nothing refuses. */
function append(dir, line) {
  noteLine(line);
  let out = line;
  if (line.provider === "anthropic") {
    const c = usageContext();
    out = withTruth(line, c.services ?? c.service ?? readService(dir));
    assertClaude(out); // before any line is written (cost truth)
  }
  if (line.provider === "anthropic" && line.outcome !== "pending") {
    const before = readUsage(dir).filter((l) => l.step === line.step
      && l.job === line.job && l.callId !== line.callId).length;
    out = withFlag(out, before);
  }
  fs.appendFileSync(path.join(dir, USAGE_FILE),
    `${JSON.stringify(out)}\n`);
  recordSpend(out, usageContext()); // the repository's spend ledger
}

/** The model a request names: in its path, or in its body. */
const modelOf = (r) => /\/models\/([^/:]+)/.exec(r.path)?.[1]
  ?? r.json?.model ?? "";

const bodyOf = (init) => init?.body ?? undefined;

function failed(err, e, r) {
  const words = `${err?.name} ${err?.message}`;
  const outcome = /abort/i.test(words) ? "aborted"
    : /time(d)? ?out/i.test(words) ? "timeout" : "unknown";
  return { ...lost(e, r), outcome, reason: words };
}

const PLATFORM_FETCH = globalThis.fetch;

/** For a proof run that must buy nothing from the hosts it names: from
 * here on a call to one is refused before it is sent. */
export function refuseHosts(pattern) {
  const real = globalThis.fetch;
  globalThis.fetch = (url, init) => {
    const to = String(url?.url ?? url);
    if (pattern.test(to)) {
      throw new Error(`paid host refused in this proof: ${to}`);
    }
    return real(url, init);
  };
}

/** Why a fal call cannot work from here, or null. Node's fetch skips
 * the proxy unless NODE_USE_ENV_PROXY=1, and the proxy is what adds the
 * fal key: without it the call goes out with a dummy key and fails.
 * A stubbed fetch (a test) is left alone. */
export function proxyProblem(provider, env = process.env,
  f = globalThis.fetch) {
  const proxied = env.HTTPS_PROXY || env.https_proxy;
  if (provider !== "fal" || !proxied || f !== PLATFORM_FETCH
    || env.NODE_USE_ENV_PROXY === "1") return null;
  return "fal calls need NODE_USE_ENV_PROXY=1 (Node's fetch does not use "
    + "the proxy, so the proxy cannot add the fal key); set it and run "
    + "the tool again";
}

/** The prompt text of a picture or film request body. */
function promptOf(j) {
  if (typeof j?.prompt === "string") return j.prompt;
  const parts = (j?.contents ?? []).flatMap((x) => x.parts ?? []);
  return parts.map((p) => p.text ?? "").join("\n");
}

/** Providers whose calls are an agent's thinking: they pass the door. */
const DOOR_PROVIDERS = new Set(["anthropic", "google"]);

/** The words of a request: its messages or parts and its system. */
const wordsOf = (j) => [j?.system, j?.messages, j?.contents,
  j?.requests].filter(Boolean).map((x) => typeof x === "string" ? x
  : JSON.stringify(x)).join("\n");

/** A provider's JSON answer without the guides line, and the line. */
export function withoutGuides(buf) {
  try {
    const j = JSON.parse(buf.toString("utf8"));
    const parts = j.content ?? j.candidates?.[0]?.content?.parts ?? [];
    const said = [];
    for (const p of parts.filter((x) => typeof x.text === "string")) {
      const got = takeFollowed(p.text);
      p.text = got.text;
      if (got.followed) said.push(got.followed);
    }
    if (!said.length) return { buf, followed: null };
    // an empty text block must not go back to the model in a tool turn
    const full = (x) => x.text !== "";
    if (j.content) j.content = j.content.filter(full);
    else parts.splice(0, parts.length, ...parts.filter(full));
    return { followed: said.join("; "), empty: parts.length === 0
      || j.content?.length === 0, buf: Buffer.from(JSON.stringify(j)) };
  } catch { return { buf, followed: null }; }
}

/** The text a model answered, from the provider's JSON; null if none. */
function textOfAnswer(provider, buf) {
  try {
    const j = JSON.parse(Buffer.from(buf).toString("utf8"));
    const parts = provider === "anthropic"
      ? (j.content ?? []).map((b) => b.text)
      : (j.candidates?.[0]?.content?.parts ?? []).map((p) => p.text);
    const t = parts.filter((x) => typeof x === "string").join("\n");
    return t === "" ? null : t;
  } catch { return null; }
}

// the network's own door, before any test puts a stand-in in its place
const NETWORK = globalThis.fetch;
const realFromTest = () => globalThis.fetch === NETWORK
  && Boolean(process.env.NODE_TEST_CONTEXT || process.env.VITEST);

/** `fetch`, with the paid calls metered. A call to any other address
 * (or a free route of a paid host) goes straight through. */
export async function gatedFetch(url, init = {}) {
  const href = String(url instanceof Request ? url.url : url);
  const method = init.method ?? (url instanceof Request ? url.method
    : "GET");
  const r = readRequest(href, method, bodyOf(init), init.meter);
  // a paid road's mark is written last, as the call leaves (paid-mark.mjs)
  const leave = () => {
    if (method === "POST") sending();
  };
  if (!r) {
    leave();
    return fetch(url, init);
  }
  const held = heldReason(r);
  if (held) fail(held);
  const c = usageContext();
  const why = r.method !== "POST" ? null : geminiRefusal({ role: c.role,
    use: c.use,    provider: r.provider, model: modelOf(r), body: bodyOf(init),
    url: href });
  if (why) fail(`job ${c.job ?? "none"}: ${why}`);
  if (!isPaid(r)) {
    leave();
    return fetch(url, init);
  }
  await refuseStopped();
  if (r.provider === "anthropic" && r.method === "POST" && r.json) {
    pinnedBody(r.json);
  }
  // the pre-make gate (4tp, 4tr): before any call, so nothing is spent
  const kind = kindOf({ provider: r.provider,
    model: meterModelOf(r) });
  if (kind === "pictures" || kind === "video") {
    assertPremake({ kind, madeBy: "gateway", inputs: [],
      prompt: promptOf(r.json), checklist: c.checklist },
    { config: c.premake });
  }
  const noProxy = proxyProblem(r.provider);
  if (noProxy) fail(noProxy);
  const dir = folder(c);
  // a render names the pool-carrying plan call that made its prompt
  const render = isRender(r);
  if (render) {
    const lines = readUsage(dir);
    const why = planProblem(c.planId, lines, r.json?.prompt)
      ?? openingPlanProblem(c.step,
      r.path, c.planId, lines);
    if (why) fail(`job ${c.job ?? "none"}: ${why} (4tz)`);
  }
  // only a call that SENDS text can carry the pool: reading a batch's
  // results sends none, and its line files no pool (W-DOOR)
  const sends = r.method === "POST";
  if (sends) barHttp(c, r.provider);
  const words = sends ? wordsOf(r.json) : "";
  const k = DOOR_PROVIDERS.has(r.provider) && sends
    ? await withGapsFilled(doorOf({ ...c,
      actionText: c.actionText ?? words }, dir), c) : null;
  refuseShort(c, k);
  const put = k ? inject(r.provider, bodyOf(init), k)
    : { delivered: false };
  // a call that cannot carry the pool is refused, never sent; a picture
  // or film model is the one listed exception (LEDGER 4tz)
  if (k && !put.delivered && !put.exempt) {
    fail(`job ${c.job ?? "none"}: the call cannot carry the pool: `
      + `${put.why ?? "it was not delivered"}`);
  }
  // the cap is held on the request as made, before the door's text
  if (put.delivered) init = { ...init, body: put.body };
  const door = render ? { planId: c.planId } : !k ? undefined
    : put.delivered ? { ...recordOf(k), delivered: true }
      : { delivered: false, exempt: put.exempt };
  const e = estimateCall(r);
  checkCap(c, dir, e, r.provider);
  if (realFromTest()) fail(`a test run may not reach the paid ${r.provider} `
    + 'door: give the test a stand-in fetch');
  // 5bq: a maker is paid only for the words on record
  const mayPay = takeRecord(r, dir, readUsage(dir));
  if (mayPay.why) fail(`job ${c.job ?? "none"}: ${mayPay.why}`);
  if (c.order) writeOrderId(dir, c.order);
  const order = readOrderId(dir);
  let callId = crypto.randomUUID();
  append(dir, toLine(c, r, e, { micros: null, outcome: "pending", order,
    callId, basis: "pending", door }));
  let res, buf, a, good, cut;
  // the guides line alone is no answer: asked once more, both counted,
  // and the second answer is treated as the first
  for (let asks = 0; ; asks += 1) {
    leave();
    try {
      res = await fetch(url, init);
      buf = Buffer.from(await res.arrayBuffer());
      answered(res.status, buf.toString("utf8"), () => toLine(c, r, e, {
        ...readAnswer(r, e, res.status, Object.fromEntries(res.headers),
          buf), status: res.status, order, callId, door,
        outcome: res.ok ? "ok" : "error" }));
    } catch (err) {
      append(dir, toLine(c, r, e, { ...failed(err, e, r), order, callId,
        door }));
      throw err;
    }
    const headers = Object.fromEntries([...res.headers]
      .map(([k, v]) => [k.toLowerCase(), v]));
    a = readAnswer(r, e, res.status, headers, buf);
    good = res.status >= 200 && res.status < 300;
    // an answer another model served is paid for, filed and not taken
    const by = good && r.provider === "anthropic" && r.json?.model
      ? answeredBy(buf) : null;
    if (by && !servedExact(r.json.model, [by])) {
      append(dir, toLine(c, r, e, { ...a, status: res.status, order,
        callId, door, outcome: "error" }));
      takenFrom(r.json.model, [by]);
    }
    cut = k && good ? withoutGuides(buf) : { buf };
    if (!cut.empty || asks > 0) break;
    append(dir, toLine(c, r, e, { ...a, status: res.status, order,
      callId, door, outcome: "ok" }));
    checkCap(c, dir, e, r.provider);
    callId = crypto.randomUUID();
    append(dir, toLine(c, r, e, { micros: null, outcome: "pending",
      order, callId, basis: "pending", door }));
  }
  const headers = Object.fromEntries([...res.headers]
    .map(([k, v]) => [k.toLowerCase(), v]));
  if (k && good) {
    buf = cut.buf;
    if (cut.followed && door?.pool) door.pool = { ...door.pool,
      guides: { ...door.pool.guides, followed: shaped(cut.followed) } };
    noteWorked(door, cut.followed, textOfAnswer(r.provider, buf),
      sentText(k));
    const costUsd = a.micros == null ? null : a.micros / 1e6;
    await judged(dir, c, r, e, k, { ...a, costUsd,
      text: textOfAnswer(r.provider, buf) }, callId, order);
  }
  append(dir, toLine(c, r, e, { ...a, status: res.status, order, callId,
    door, outcome: good ? "ok" : "error",
    ...(good ? {} : { ...lost(e, r, res.status),
      reason: `HTTP ${res.status} ${buf.toString("utf8", 0, 200)}` }) }));
  return new Response(buf, { status: res.status, headers: res.headers });
}

/** The line a run died owing, after its answer and before its log: booked
 * in the usage log and the spend ledger, each once, however often asked. */
export function bookOwed(dir, owed) {
  const had = readUsage(dir).find((l) => l.callId === owed.callId
    && l.outcome !== "pending" && !l.corrects);
  if (had) importLines([{ line: had, source: path.join(dir, USAGE_FILE) }]);
  else append(dir, owed);
}

/** A job or machine that was paid for by an earlier call has ended: the
 * call's line now says how, what it cost and, if it failed, why. No line
 * of that provider job: nothing is written. */
export function bookEnd(requestId, end) {
  const { dir } = folderOf(usageContext());
  if (!dir) return false;
  const line = readUsage(dir).filter((l) => l.requestId === requestId
    && l.outcome !== "pending").at(-1);
  if (!line) return false;
  const next = { ...line, at: nowUae(), corrects: true,
    outcome: end.ok ? "ok" : "error",
    // a failed job that ran is still charged, so it is held as charged
    status: end.ok ? line.status : 500,
    costUsd: end.costUsd ?? line.costUsd,
    ...(end.reason ? { reason: String(end.reason) } : {}) };
  fs.appendFileSync(path.join(dir, USAGE_FILE),
    `${JSON.stringify(next)}\n`);
  recordSpend(next, usageContext());
  return true;
}

/** The same gateway for the Http seam of packages/media-gen. */
export async function gatedHttp(r) {
  const res = await gatedFetch(r.url, { method: r.method,
    headers: r.headers, ...(r.meter ? { meter: r.meter } : {}),
    ...(r.signal ? { signal: r.signal } : {}),
    ...(r.bytes ? { body: r.bytes }
      : r.body === undefined ? {} : { body: r.body }) });
  const headers = {};
  res.headers.forEach((v, k) => { headers[k.toLowerCase()] = v; });
  return { status: res.status, headers,
    body: new Uint8Array(await res.arrayBuffer()) };
}
gatedFetch.marks = true;
gatedHttp.marks = true;

/** One run of a command seat; an answer that is the guides line alone is
 * asked once more, and costs what both cost. */
async function asked(run, k) {
  const a = await run(k);
  const at = typeof a?.text === "string" ? a : a?.answer;
  if (typeof at?.text !== "string" || !at.text.includes("<guides>")
    || takeFollowed(at.text).text !== "") return a;
  const b = await run(k);
  const both = [a.costUsd, b.costUsd].every(Number.isFinite);
  return { ...b, costUsd: both ? a.costUsd + b.costUsd : null };
}

/** The door, with the task's pages chosen by meaning when the caller
 * has a reader (`withUsage({ reader })`): picked before, handed in. */
async function handedDoor(c, dir) {
  const k = doorOf(c, dir);
  if (!c.reader || !k.wants || c.queries) return k;
  const { pickedPages } = await import("./picked-pages.mjs");
  const picked = await pickedPages({ ...k.wants, query: c.query,
    reader: c.reader });
  return doorOf({ ...c, picked }, dir);
}

/** The door's knowledge for a call, with the sector bar in front. */
async function doorWords(c, dir, bar) {
  const filled = await withGapsFilled(await handedDoor(c, dir), c);
  refuseShort(c, filled);
  return bar ? bar.into(filled) : filled;
}

/** The door's own kind for the search reader: a short list of pages,
 * never a piece and never a verdict. It takes only the reader's prompts
 * and returns only a short list, so it carries no role's pool. `send`
 * makes the call: (system, prompt) -> { text, costUsd, units? }. */
export async function gatedReader(spec, send) {
  await refuseStopped();
  if (!READER_SYSTEMS.includes(spec.system)
    || spec.prompt.length > PROMPT_MAX) {
    fail("the search reader takes its own prompts only; a making or "
      + "judging call goes through the door (gatedCommand)");
  }
  const c = usageContext();
  const dir = folder(c);
  const e = { model: spec.model, units: {}, rows: [], basis: "estimate",
    micros: Math.round(READER_ESTIMATE_USD * 1e6) };
  const r = { provider: "anthropic" };
  checkCap(c, dir, e, r.provider);
  const order = readOrderId(dir);
  const callId = crypto.randomUUID();
  const door = { door: READER_KIND, delivered: true };
  append(dir, toLine(c, r, e, { micros: null, outcome: "pending", order,
    callId, basis: "pending", door }));
  let a;
  try {
    a = await send(spec.system, spec.prompt);
  } catch (err) {
    append(dir, toLine(c, r, e, { ...failed(err, e, r), order, callId,
      door }));
    throw err;
  }
  append(dir, toLine(c, r, e, { ...reported(a.costUsd), units: a.units,
    order, callId, outcome: "ok", status: 200, door }));
  return JSON.stringify(readerList(a.text));
}

/** A paid call that is not an HTTP request of ours (the Claude command
 * line, which holds the credential itself): the same gateway as
 * `gatedFetch`. `spec` is { provider, model, estimateUsd }, the
 * estimate a number or a function of what the door packed; `run` makes
 * the call and returns { costUsd, units?, requestId? }. The cap is
 * checked on the estimate before `run`; a pending line is written
 * first (write-ahead, like `gatedFetch`), so a run that is stopped
 * still leaves the record of the call; the answer line closes it,
 * whether the call worked or not, a failed one at cost "unknown". */
export async function gatedCommand(spec, run) {
  await refuseStopped();
  if (spec.provider === "anthropic") pinned(spec.model);
  // `query` is the task's words: the door retrieves passages for them
  const c = { ...usageContext(), ...defined({ query: spec.query,
    stepKind: spec.stepKind, askStep: spec.askStep, answers: spec.answers,
    queries: spec.queries, named: spec.named,
    barJudge: spec.barJudge,
    actions: spec.actions && [...(usageContext().actions ?? []),
      ...spec.actions], actionText: spec.actionText }) };
  if (spec.plan) assertPremake(spec.plan, { config: c.premake });
  const dir = folder(c);
  // a rule read carries its own rules and nothing else (rule-door.mjs)
  const rule = spec.ruleRead ? ruleCall(spec) : null;
  if (spec.ruleRead && !rule) fail(`job ${c.job ?? "none"}: only a rule `
    + "read may skip the knowledge door");
  const write = spec.makerWrite ? makerWriteCall(spec) : null;
  if (spec.makerWrite && !write) fail(`job ${c.job ?? "none"}: a maker `
    + "write carries the writer's own guides and nothing else");
  const out = spec.outsider ? outsiderCall(spec, c) : null;
  if (spec.outsider && !out) fail(`job ${c.job ?? "none"}: an outsider call `
    + "is for practice jobs with no order, opened as the outsider");
  // a card writer carries the rules in force, not the guides (5br)
  const card = spec.cardWrite ? cardWriteCall(spec) : null;
  if (spec.cardWrite && !card) fail(`job ${c.job ?? "none"}: only a card `
    + "writer's call may carry the card writer's words");
  // the sector bar (5af): refused before any spend when it is not there
  const bar = rule || out ? null : barDoor(c);
  const own = write && bar ? bar.into(write.k) : (rule ?? write ?? out)?.k;
  const packed = own ?? await doorWords(c, dir, bar);
  const k = card ? cardKnowledge(packed) : packed;
  // the estimate may depend on what the door packed into the call
  const est = typeof spec.estimateUsd === "function"
    ? spec.estimateUsd(k) : spec.estimateUsd;
  const norm = typeof spec.expectTokensIn === "function"
    ? spec.expectTokensIn(k) : spec.expectTokensIn;
  const e = { model: spec.model, units: {}, rows: [], basis: "estimate",
    micros: Math.round(est * 1e6),
    ...(norm > 0 ? { expectTokensIn: Math.round(norm) } : {}) };
  const r = { provider: spec.provider };
  checkCap(c, dir, e, r.provider);
  if (c.order) writeOrderId(dir, c.order);
  const order = readOrderId(dir);
  const callId = crypto.randomUUID();
  const door = card ?? (rule ?? write ?? out)?.door
    ?? { ...recordOf(k), delivered: true };
  append(dir, toLine(c, r, e, { micros: null, outcome: "pending", order,
    callId, basis: "pending", door }));
  let a;
  let met;
  try {
    a = await asked(run, k);
    if (bar) ({ answer: a, met } = await bar.take(a,
      () => asked(run, k), path.join(dir, "order-file")));
  } catch (err) {
    append(dir, toLine(c, r, e, { ...failed(err, e, r), order, callId,
      door }));
    throw err;
  }
  // which of the set's texts the reading passed (set-marks.mjs)
  if (door.read) door.passed = passedOf(spec.ruleRead.task, a.text);
  // the guides the seat says it followed, off the answer and onto the
  // call's record (4zn)
  const said = stripAnswer(a) ?? a?.followed;
  const followed = shaped(said);
  if (followed && !write && !card) door.pool = { ...door.pool,
    guides: { ...door.pool.guides, followed } };
  noteWorked(door, said, [a?.text ?? a?.answer?.text, a?.wrote]
    .filter(Boolean).join("\n"),
    rule || write || out ? "" : sentText(k));
  if (met) door.bar = met;
  if (followed && k.gaps?.length && !isFilling()) {
    keepResults(gapDir(process.env, c.root), k.gaps, followed);
  }
  // findings are not client work, so no output rules judge them
  if (!rule && !write && !out) await judged(dir, c, r, e, k, a, callId, order);
  append(dir, toLine(c, r, e, { ...reported(a.costUsd),
    units: a.units, requestId: a.requestId, order,
    callId, outcome: "ok", status: 200, door }));
  // the call's id goes back to the caller: a render names it as its plan
  return a && typeof a === "object" && !Array.isArray(a)
    ? Object.assign(a, { callId }) : a;
}
