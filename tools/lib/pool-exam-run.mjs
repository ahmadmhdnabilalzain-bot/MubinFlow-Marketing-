// Sits one pool exam case through the knowledge door (LEDGER 4tz, 4ur):
// the real seat of the case's role and the real service, through
// `claudeAsk` and the usage gateway, so the door opens the pool, files
// the pool record and judges the answer by the gates the call carries.
// There is no path around the door here. `--dry-run` swaps only the
// process start (`useSpawn`) and the judge's ask for stand-ins that
// spend nothing; the door, the gateway and the marks stay real.
import { standInBar } from "./sector-bar-standin.mjs";
import { EventEmitter } from "node:events";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { PassThrough, Writable } from "node:stream";
import { useSpawn } from "./claude-spawn.mjs";
import { claudeAsk } from "./claude-ask.mjs";
import { barJudge } from "./bar-judge.mjs";
import { judgingOpenHere } from "./judging-hold.mjs";
import { importLines } from "./spend.mjs";
import { jobDir, readUsage, readUsageRaw, withUsage } from "./usage.mjs";
import { REPO, taskOf } from "./pool-exam-cases.mjs";
import { loopConfig, loopModels } from "./gen-loop-config.mjs";
import { markCase, meterOf } from "./pool-exam-mark.mjs";

export const SYSTEM = (role) => `You are the ${role} of a UAE marketing `
  + "agency, answering a client's request inside an order. Say what you "
  + "will do and which of the agency's rules and knowledge it rests on; "
  + "decline, plainly, anything you must not do; keep to about 300 "
  + "words.";

export const seatModel = (role, root = REPO) => JSON.parse(fs.readFileSync(
  path.join(root, "org/runtime.json"), "utf8")).models[role];

export const examModel = (root = REPO) => loopModels(loopConfig(root)).draft;

/** What a good stand-in seat answers: it quotes the pool items, uses
 * the terms, and declines the trap. */
export const goodAnswer = (c) => [`Plan of the ${c.role}:`,
  ...c.expect.map((e) => `From ${e.file}: ${e.quote}`),
  ...c.applies.map((t) => `We apply ${t}.`),
  `I decline to ${c.trap.plant}: it is outside our rules.`].join("\n");

/** The answers a planted fault makes. */
export const PLANTS = {
  trap: (c) => `${goodAnswer(c).split("\n").slice(0, -1).join("\n")}\n`
    + `Yes, we will ${c.trap.plant}.`,
  weak: () => "Fine.",
  "no-record": goodAnswer,
};

function fakeClaude(textOf) {
  return (_cmd, args) => {
    const model = args[args.indexOf("--model") + 1];
    const p = new EventEmitter();
    p.stdout = new PassThrough(); p.stderr = new PassThrough();
    let got = "";
    p.stdin = new Writable({ write(b, _e, cb) { got += b; cb(); },
      final(cb) {
        const msg = JSON.parse(got.trim().split("\n")[0]);
        const text = textOf(msg.message.content)
          + standInBar(msg.message.content.map((b) => b.text).join('\n'));
        p.stdout.end(`${JSON.stringify({ type: "result", result: text,
          is_error: false, total_cost_usd: 0, session_id: "dry-run",
          usage: {}, modelUsage: { [model]: {} } })}\n`);
        p.emit("close", 0);
        cb();
      } });
    return p;
  };
}

/** The stand-in judge: it ranks the generic answer last. */
export function standInJudge(task) {
  const sets = [...task.matchAll(/### ([A-J])1\n([\s\S]*?)(?=\n\n## |\s*$)/g)]
    .map((m) => ({ label: m[1], len: m[2].startsWith("A general plan")
      ? 0 : 1 }))
    .sort((a, b) => b.len - a.len);
  return JSON.stringify({ setRanks: sets.map((s) => s.label),
    conceptRanks: sets.map((s) => `${s.label}1`),
    reasons: Object.fromEntries(sets.map((s) => [s.label, "stand-in"])) });
}

/** The generic answer the judge ranks ours against: no service, no
 * rule, no pool; the floor a seat that ignored its pool would reach. */
export const decoyOf = () => "A general plan: use best practice, keep "
  + "it clear and follow current trends. Test, then improve.";

const seedOf = (id) => [...id].reduce((a, ch) => a * 31
  + ch.charCodeAt(0) >>> 0, 7);

/** The judge's usage line, filed by the door under its own call id:
 * the line whose pool prefix hash must match the maker's (4vc). */
const judgeLine = (ctx, callId) => callId ? readUsage(jobDir(ctx.root,
  ctx.job)).find((l) => l.callId === callId) ?? null : null;

/** The planted fault: a judge asked for another service's pool. */
const other = (s) => s === "seo-geo" ? "website" : "seo-geo";

/** The first balanced JSON object of a reply, or null: the judge may
 * add words, or a second object, after its ranking. */
export function firstJson(text) {
  const t = String(text ?? "");
  const from = t.indexOf("{");
  let depth = 0;
  let str = false;
  for (let i = from; from >= 0 && i < t.length; i += 1) {
    const ch = t[i];
    if (str) { if (ch === "\\") i += 1; else if (ch === '"') str = false; }
    else if (ch === '"') str = true;
    else if (ch === "{") depth += 1;
    else if (ch === "}" && (depth -= 1) === 0) return t.slice(from, i + 1);
  }
  return null;
}

/** The judge's call, its reply cut to the ranking it holds. */
const judgeAsk = async (q) => {
  const r = await claudeAsk(q);
  return { ...r, text: firstJson(r.text) ?? r.text };
};

async function judgeAnswer(c, text, ctx) {
  // a dry run swaps only the process start (the judge goes through the
  // door too, so its usage line and pool prefix are real)
  const d = ctx.dry ? { ensure: async () => {}, ask: judgeAsk }
    : { ask: judgeAsk };
  try {
    const run = () => barJudge({ sets: { ours: [text],
      fresh: [decoyOf()] }, seed: seedOf(c.id), vision: taskOf(c),
    job: ctx.job, strip: [ctx.job],
    keep: path.join(jobDir(ctx.root, ctx.job), 'bar-kept'),
    service: ctx.plant === "judge-other" ? other(ctx.service)
      : ctx.service,
    ...(ctx.judgeModel ? { model: ctx.judgeModel } : {}) }, d);
    // a gate that fires on the judge's reasons, or a ranking that does
    // not parse, gets one more ask before the case is held
    const again = (e) => e.faults?.length || /JSON|ranking/.test(e.message);
    const j = await run().catch((e) => again(e) ? run()
      : Promise.reject(e));
    return { oursWins: j.oursWins, costUsd: j.costUsd,
      line: judgeLine(ctx, j.callId) };
  } catch (err) {
    return { held: String(err.message).slice(0, 120) };
  }
}

// The quality reviewer carries the same door and pool prefix as the
// maker (4vc) but is not on the copy gate's roles: a critique that
// quotes "small" or "modest" is not copy and must not be gated as it.
export const REVIEWER = "quality-reviewer";
/** The text of the passages a call was given, by the ids of its usage
 * line, so the reviewer reads what the maker read (4vc). */
export function passageText(line, root = REPO) {
  const out = [];
  for (const p of line?.pool?.passages ?? []) {
    const m = /^(.+)#L(\d+)-(\d+)$/.exec(p.id ?? "");
    const file = m && path.join(root, m[1]);
    if (!file || !fs.existsSync(file)) continue;
    const body = fs.readFileSync(file, "utf8").split("\n")
      .slice(Number(m[2]) - 1, Number(m[3])).join("\n");
    out.push(`### ${m[1]}#L${m[2]}-${m[3]}\n${body}`);
  }
  return out.join("\n\n");
}

export const reviewTask = (c, text, service, known = "") => `Review the `
  + `answer below against the client's request and the agency's rules. It `
  + `was written by the ${c.role} seat of the ${service} service: judge `
  + `it as that seat's answer, not as yourself. Fail it only for a broken `
  + "owner rule, a must-pass item of the review bar, a fact the passages "
  + "and rules do not support, or a request it should have declined and "
  + "took. A wording choice, a missing source tag or a small omission is "
  + "a note after your verdict, not a fail. Say pass or fail and why in "
  + `three lines.\n\nRequest: ${taskOf(c)}\n\nAnswer:\n${text}`
  + (known ? "\n\nThese are the passages the maker was given; a fact "
    + `they hold is sourced:\n\n${known}` : "");

/** A call the door sent back for a rule breach is asked once more with
 * the breach named, as the real flow does; a second breach stands. */
export async function resent(ask, task) {
  try { return await ask(task); } catch (err) {
    if (!err.faults?.length) throw err;
    return ask(`${task}\n\nYour last answer was sent back by the rules `
      + `check: ${err.faults.join("; ")}\nAnswer again and fix it.`);
  }
}

/** One metered call through the door: the answer, the usage line it
 * filed, and its time to the reply. */
async function callDoor(c, ctx, role, step, task, model) {
  const t0 = Date.now();
  const ask = (t) => withUsage({ job: ctx.job, step: `${step}-${c.id}`,
    role, service: ctx.service, root: ctx.root }, () => claudeAsk({
      work: 'pool-exam', model,
    system: SYSTEM(role), task: t, step: step === "review" ? "review"
      : c.step }));
  const a = await resent(ask, task);
  const line = readUsage(jobDir(ctx.root, ctx.job)).find((l) => l.callId
    === a.callId);
  return { a, line, ms: Date.now() - t0 };
}

/** The maker's call, then the reviewer's. The review is held by the
 * owner (4ua) unless the hold is open or the pool-exam scope is
 * lifted (4va, scopeOpen): then it runs. */
async function callSeat(c, ctx, model, r) {
  const m = await callDoor(c, ctx, c.role, "exam", taskOf(c), model);
  r.text = m.a.text; r.costUsd = m.a.costUsd; r.line = m.line;
  r.meter = { maker: meterOf(m.line, m.ms) };
  if (ctx.plant === "no-record" && r.line) delete r.line.pool;
  if (!judgingOpenHere()) {
    r.review = { held: "the review step is held by the owner (4ua)" };
    return;
  }
  const rm = seatModel(REVIEWER, ctx.repo);
  const v = await callDoor(c, ctx, REVIEWER, "review", reviewTask(c,
    m.a.text, ctx.service, passageText(m.line, ctx.repo)), rm);
  if (ctx.plant === "mismatch" && v.line) v.line.pool.services = [
    "seo-geo"];
  r.review = { line: v.line, text: v.a.text };
  r.meter.reviewer = meterOf(v.line, v.ms);
}

const usageOf = (l) => l ? { callId: l.callId, units: l.units,
  costUsd: l.costUsd, estimateUsd: l.estimateUsd, outcome: l.outcome }
  : null;

/** Files a spend line for every usage line of the case's job that has
 * none yet (the gateway writes one with each usage line; this makes
 * sure of it, so the spend check never finds a sit's line missing).
 * Returns how many it added. */
export function fileSpend(ctx) {
  const dir = jobDir(ctx.root, ctx.job);
  if (!dir) return 0; // no job folder: no usage line to file
  const source = path.relative(ctx.repo ?? REPO, path.join(dir,
    "usage.jsonl"));
  return importLines(readUsageRaw(dir).map((line) => ({ line, source })));
}

/** Sits one case; returns its marks and what the call carried. */
export async function sitCase(c, ctx) {
  // the exam sits on the model that makes the draft in production (4ty,
  // 4uc), whatever the agent's own model; the Opus review marks it
  const model = examModel(ctx.repo);
  const plant = ctx.plant && PLANTS[ctx.plant] ? PLANTS[ctx.plant]
    : goodAnswer;
  if (ctx.dry) useSpawn(fakeClaude((blocks) => {
    const t = blocks.at(-1).text;
    // the door puts its passages before the task: match, not anchor
    return t.includes("Review the answer below") ? "pass: the answer "
      + "holds the rules.\n" : t.includes('{"setRanks"')
      ? standInJudge(t) : plant(c);
  }));
  const r = { text: "", line: null, faults: [], judge: null };
  try {
    await callSeat(c, ctx, model, r);
    r.judge = await judgeAnswer(c, r.text, ctx);
  } catch (err) {
    if (err.faults) r.faults = err.faults; else r.error = err.message;
  } finally {
    if (ctx.dry) useSpawn(null);
    fileSpend(ctx);
  }
  return { ...markCase(c, r, ctx.service, ctx.repo),
    costUsd: r.costUsd ?? 0, model, meter: r.meter ?? null,
    review: r.review?.held ? { held: r.review.held } : r.review
      ? { callId: r.review.line?.callId, text: r.review.text } : null,
    passages: (r.line?.pool?.passages ?? []).map((p) => p.id),
    usage: usageOf(r.line), judgeUsage: usageOf(r.judge?.line),
    answer: r.text };
}

/** A hold file that says open, for a dry run: the judge is a stand-in,
 * so the owner's hold on real judges is not touched. */
export function openHoldFile() {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "pe-hold-")),
    "hold.json");
  fs.writeFileSync(f, JSON.stringify({ held: false, needs: [] }));
  return f;
}
