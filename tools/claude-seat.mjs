#!/usr/bin/env node
// One metered call of Claude, by the Claude command line, for a seat of
// the agency (LEDGER 4me, 4mn). The call goes through the usage
// gateway (tools/lib/usage.mjs, `gatedCommand`): it needs a job number
// and a step, is refused past the job's cap, and adds a line to the
// job's usage.jsonl with the model and the cost the command reports.
//   node tools/claude-seat.mjs --model <id> --system s.md
//     --task t.md --out answer.md --job INT-w-arabic --step gate-x
import 'tsx';
import { LEAN } from "./lib/claude-spawn.mjs";
import { ACCOUNT_EXIT, runClaude, SILENT_EXIT } from "./lib/claude-run.mjs";
import { takenFrom } from "./lib/claude-pair.mjs";
export { LEAN };
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ensureReferences } from "./lib/ensure-references.mjs";
import { seatWorkProblem } from "./lib/seat-work.mjs";
import { isWarm, markWarm } from "./lib/prefix-warmth.mjs";
import { estimateSeatTokens, estimateSeatUsd } from
  "./lib/seat-cost.mjs";
import { withKnowledge, withPassages } from "./lib/model-door.mjs";
import { gatedCommand, jobDir, withUsage } from "./lib/usage.mjs";
import { accepts, answered, doorIn } from "./lib/paid-answers.mjs";
import { choiceOf } from "./lib/second-read.mjs";
import { faultOf, isSilence, noAnswer } from "./lib/seat-silence.mjs";
import { withScope } from "./lib/judging-hold.mjs";
import { loopConfig } from "./lib/gen-loop-config.mjs";
import {
  gateClientText, OwnerTermsRefusal,
} from "./lib/owner-terms-gate.mjs";
import { generateWith, HELD_NOTE } from "./lib/gen-loop-ports.mjs";

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ["arabic-wording"];

/** What one call is held at against the cap, by model: about twice the
 * cost seen in the first run (Opus 0.065, Sonnet 0.03 a call). */
export const ESTIMATE_USD = { opus: 0.15, sonnet: 0.06, haiku: 0.02 };
export const aliasOf = (model) => /opus/.test(model) ? "opus"
  : /haiku/.test(model) ? "haiku" : "sonnet";

export function parse(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i += 2) {
    if (!argv[i]?.startsWith("--") || argv[i + 1] === undefined) {
      throw new Error(`bad argument ${argv[i]}`);
    }
    a[argv[i].slice(2)] = argv[i + 1];
  }
  for (const k of ["model", "task", "out", "job", "step"]) {
    if (!a[k]) throw new Error(`--${k} is required`);
  }
  return a;
}

/** The command's arguments for one call. */
export function claudeArgs(model, system) {
  const args = ["-p", "--model", model, "--output-format", "json",
    "--tools", "", "--no-session-persistence"];
  if (system) args.push("--system-prompt", system);
  return args;
}

async function claude(model, system, task) {
  const { code, out, err } = await runClaude(claudeArgs(model, system), task);
  if (code === 0 && out.trim()) return out;
  throw endedBy(code, out, err);
}

/** A client that gave no result, as its error: nothing at all, or typed
 * trouble that passes by itself, is silence (lib/seat-silence.mjs). */
function endedBy(code, out, err) {
  const words = `claude exited ${code}: ${(err || out).slice(-300)}`;
  if (!`${out}${err}`.trim()) return noAnswer(words);
  let got;
  try { got = JSON.parse(out); } catch { return new Error(words); }
  return got.is_error
    ? faultOf(words, { status: got.api_error_status }) : new Error(words);
}

/** Who reads an answer before it is kept (`--read`). */
const READERS = { "second-read": choiceOf };

/** The door's prefix and whether the API's cache holds it now. */
const warmth = (k, model) => ({ prefix: k.prefix,
  warm: isWarm(k.prefix, Date.now(), model) });

/** One metered call through the usage gateway. No cap holds it
 * (LEDGER 4ui): its expected and actual cost are logged, and a call
 * over its expectation is flagged. */
async function oneCall(a, { model, system, task, step, read }) {
  // `--answers lines`: the gate's writer returns LINE records
  const answers = a.answers;
  const alias = aliasOf(model);
  const reading = read ?? READERS[a.read];
  let door;
  doorIn();
  const r = await withUsage({ actions: ACTIONS,
    job: a.job, step: step ?? a.step,
    role: a.role ?? "arabic-editor", service: a.service,
    services: a.services?.split(","),
    // the caller's word that no order stands, so no brief either
    preBrief: a["no-order"] === "yes" || undefined }, () => gatedCommand({
    provider: "anthropic", model, query: task, answers,
    stepKind: step?.endsWith("-review") ? "review" : "make",
    // what the door packed decides it, so a run's budget is kept honest
    estimateUsd: (k) => estimateSeatUsd(alias, withKnowledge(system, k),
      task, 0, warmth(k, model)),
    expectTokensIn: (k) => estimateSeatTokens(withKnowledge(system, k),
      task) }, async (k) => {
    const full = withKnowledge(system, k);
    door = await asked({ model, full, sent: withPassages(task, k),
      step: step ?? a.step });
    const j = door.got;
    if (j.is_error) throw new Error(`claude failed: ${j.result}`);
    markWarm(k.prefix, Date.now(), model);
    const served = Object.keys(j.modelUsage ?? {});
    const at = takenFrom(model, served);
    return { costUsd: j.total_cost_usd ?? 0, requestId: j.session_id,
      units: { tokensIn: (j.usage?.input_tokens ?? 0)
        + (j.usage?.cache_creation_input_tokens ?? 0)
        + (j.usage?.cache_read_input_tokens ?? 0),
      tokensOut: j.usage?.output_tokens,
      cacheRead: j.usage?.cache_read_input_tokens ?? 0,
      cacheWrite: j.usage?.cache_creation_input_tokens ?? 0 },
    text: j.result, model: at };
  }));
  // kept as proved only once its reader took it
  if (await accepts(reading, r.text)) door.accept();
  else if (reading) door.reject();
  door.returned();
  return r;
}

/** The command's answer, from the store where this request was paid: the
 * result as the command reports it, and `accept`, `returned`. */
function asked({ model, full, sent, step }) {
  return answered({ model, task: sent, system: full, step }, async () =>
    JSON.parse(await claude(model, full, sent)),
  (got) => Boolean(takenFrom(model, Object.keys(got.modelUsage ?? {}))));
}

/** A seat's own drafting (`--work`) is a generation: it runs the
 * five-step loop (LEDGER 4ty), every call through `oneCall`. The
 * draft is written to `--out`; the loop record to `<out>.loop.json`.
 * While the review is held (4ts) the draft is not final. */
async function generated(a, system, task, d = {}) {
  const cfg = loopConfig(d.root);
  // the work's own word ("support") is no service: the call names one
  const service = a.service ?? a.services?.split(",")[0]
    ?? process.env.MF_USAGE_SERVICE ?? cfg.workServices?.[a.work];
  const r = await generateWith({ actions: ACTIONS,
    id: `${a.job}:${a.step}`, kind: "text",
    service, task }, (c) => oneCall(a, { ...c,
    step: `${a.step}-${c.step}` }),
  { config: d.config ?? cfg,
    folder: { job: a.job, root: process.env.MF_JOBS_ROOT } });
  fs.writeFileSync(`${a.out}.loop.json`, JSON.stringify(r.record, null, 1));
  return r;
}

/** Why a seat's draft may not be shown, or null. A reply is client-
 * facing: it must keep the owner terms (tools/lib/owner-terms-gate.mjs). */
export function draftRefusal(work, text, given = [],
  service = "") {
  if (work !== "reply") return null;
  // what the call was given is where the client's own sums are (5ca)
  try { gateClientText(text, `reply:${service}`, given);
    return null; } catch (e) {
    if (e instanceof OwnerTermsRefusal) return e.message;
    throw e;
  }
}

/** Writes a draft to `--out`; a refused draft is never written: the
 * out file is removed and only the refusal is kept beside it. */
export function showDraft(a, text) {
  const given = a.task && fs.existsSync(a.task)
    ? [fs.readFileSync(a.task, "utf8")] : [];
  const why = draftRefusal(a.work, text, given,
    a.service ?? process.env.MF_USAGE_SERVICE);
  if (!why) { fs.writeFileSync(a.out, text); return; }
  fs.rmSync(a.out, { force: true });
  fs.writeFileSync(`${a.out}.refused.txt`, `${why}\n`);
  throw new Error(why);
}

/** The whole draft belongs to the filed run: with `--job` set, the
 * draft (and the loop record) is also written into the job's folder,
 * `drafts/<step>.md`, next to the usage lines that priced it. */
export function fileDraft(a, text, record, env = process.env) {
  if (!a.job || !env.MF_JOBS_ROOT) return null;
  const dir = jobDir(env.MF_JOBS_ROOT, a.job);
  if (!dir) return null;
  const to = path.join(dir, "drafts");
  fs.mkdirSync(to, { recursive: true });
  const f = path.join(to, `${a.step ?? "draft"}.md`);
  fs.writeFileSync(f, text);
  if (record) fs.writeFileSync(`${f}.loop.json`, JSON.stringify(record,
    null, 1));
  return f;
}

/** The one job the owner's arabic-gate scope covers (4vr). The scope
 * does not cross a process, so the seat that the gate starts enters it
 * itself, for this job only; every other job stays held. */
export const ARABIC_GATE_JOB = "INT-arabic-gate";

/** Whether a call is the gate's own: its job, a gate step, and no
 * `--work` drafting. The job is a flag, so the step and the kind of
 * call are held to the scope too: any other call of that job stays held. */
export const inGateScope = (a) => a.job === ARABIC_GATE_JOB
  && !a.work && /^gate-/.test(a.step ?? "");

export async function main(argv, d = {}) {
  const a = parse(argv);
  // the references the files name, before any call is made (4ny); for
  // the gate's own call they are checked inside its scope (4vr)
  const refs = () => ensureReferences({ files: [a.task, ...(a.system
    ? [a.system] : [])] }, a.work ? { seatWork: true } : {});
  if (!inGateScope(a)) { await refs(); return seat(a, d); }
  return withScope("arabic-gate", async () => {
    await refs();
    return seat(a, d);
  });
}

async function seat(a, d) {
  // `--work reply` names a seat's own drafting (LEDGER 4td), not
  // judging: only a step org/seat-work.json names passes the hold.
  if (a.work) {
    const why = seatWorkProblem(a.work, a.step);
    if (why) throw new Error(`seat work refused: ${why}`);
  }
  const system = a.system ? fs.readFileSync(a.system, "utf8") : "";
  const task = fs.readFileSync(a.task, "utf8");
  if (a.work) {
    const r = await generated(a, system, task, d);
    showDraft(a, r.held ? r.draft : r.content);
    fileDraft(a, r.held ? r.draft : r.content, r.record);
    console.log(`wrote ${a.out}; ${r.held ? HELD_NOTE : "final"}; cost `
      + `USD ${r.costUsd.toFixed(4)}`);
    return;
  }
  const r = await oneCall(a, { model: a.model, system, task });
  fs.writeFileSync(a.out, r.text);
  fileDraft(a, r.text);
  console.log(`wrote ${a.out}; cost USD ${r.costUsd.toFixed(4)}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exit(isSilence(e) ? SILENT_EXIT
      : e.account ? ACCOUNT_EXIT : 1);
  });
}
