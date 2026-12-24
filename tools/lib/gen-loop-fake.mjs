// A fake model command for the loop's live scenario and tests (LEDGER
// 4kg): stands in for `claude` through `useSpawn`, in this process. It
// answers by the loop's step, as the real command would, and keeps a
// log of every call (model, step). No model is called, no money spent.
import { ruleAnswer } from "./rule-read-standin.mjs";
import { standInBar } from "./sector-bar-standin.mjs";
import { readFileSync } from "node:fs";
import { answerDirector } from "./picture-direction-testkit.mjs";
import { EventEmitter } from "node:events";
import { PassThrough } from "node:stream";

/** The words a task says the prompt must hold, as a writer that does as
 * told appends them to what it wrote. */
export function withFixed(task, text) {
  // the command line may carry the task as JSON text: its breaks too
  const plain = String(task).replace(/\\n/g, "\n");
  const got = /The prompt holds these words exactly:\n([\s\S]*?)(\n\n|"|$)/
    .exec(plain);
  const lack = (got?.[1].split("\n") ?? []).filter((l) => !text.includes(l));
  return lack.length ? `${text} ${lack.join(" ")}` : text;
}

export function stepOf(system) {
  // the creative director's direction of a picture, and their judging
  if (/You direct one picture/.test(system)) return "director";
  if (/You judge takes/.test(system)) return "takes";
  if (String(system).includes("Rule read. You did not write")) return "rules";
  // (the sections follow it in the system text, after the stable mark)
  if (/Review (against the same segments|this reply)/.test(system)) {
    return "review";
  }
  if (/Apply every adjustment/.test(system)) return "adjust";
  return "draft";
}

const passed = (t) => JSON.stringify({ adjustments: [], checked:
  [...t.matchAll(/## segment ([\w/.-]+)/g)].map((m) => ({ segment: m[1],
    reason: "read" })) });

/** The words of a stream-json message, as the fake command reads it. */
const saidIn = (t) => [JSON.parse(t.trim()).message.content].flat()
  .map((c) => c.text ?? c).join("");

/** Every take stands: the fake judge of the takes. */
const stands = (t) => JSON.stringify({ differ: true, takes:
  [...t.matchAll(/(take-\d+) \(/g)].map((m) => ({ id: m[1], stands: true,
    ordinary: "", machine: "", change: "" })) });
const words = (t) => (t.startsWith("{") ? saidIn(t) : t);

const ANSWER = {
  director: (t) => answerDirector(words(t)),
  takes: (t) => stands(words(t)),
  rules: (t) => ruleAnswer(saidIn(t)),
  draft: (t) => `DRAFT v1 for: ${t.slice(-60).replace(/\s+/g, " ")}`,
  // a made thing passes its judge; a written sheet gets two changes
  review: (t) => (t.includes("--- the made thing ---")
    ? passed(t) : JSON.stringify({ adjustments: [{ what: "shorten the "
    + "opening line", where: "line 1", rule: "quality-bar" }, { what:
    "name the brand once", where: "line 2", rule: "quality-bar" }],
  checked: [] })),
  adjust: () => JSON.stringify({ outcomes: [{ index: 0, status:
    "applied" }, { index: 1, status: "refused", reason: "the brand is "
    + "already named in the brief (quality-bar)" }],
  text: "ADJUSTED v2 (opening shortened)" }),
};

function obeyed(step, task, text) {
  if (step === "draft") return withFixed(task, text);
  if (step !== "adjust") return text;
  const j = JSON.parse(text);
  return JSON.stringify({ ...j, text: withFixed(task, j.text) });
}

/** A fake `claude`: pass to `useSpawn`; `log` collects the calls. */
export function fakeClaude(log) {
  return (_cmd, args) => {
    const p = new EventEmitter();
    p.stdout = new PassThrough(); p.stderr = new PassThrough();
    p.stdin = new PassThrough();
    let task = "";
    p.stdin.on("data", (d) => (task += d));
    p.stdin.on("end", () => {
      const alias = args[args.indexOf("--model") + 1];
      const model = alias;
      const at = args.indexOf("--system-prompt");
      const file = args.indexOf("--system-prompt-file");
      const sys = file >= 0 ? readFileSync(args[file + 1], "utf8")
        : args[at + 1] ?? "";
      const step = stepOf(sys);
      log.push({ model, step });
      const result = obeyed(step, task, ANSWER[step](task))
        + standInBar(`${sys}\n${task}`);
      const body = { result, total_cost_usd: 0.01, session_id: "fake",
        modelUsage: { [model]: {} }, usage: { input_tokens: 10,
          output_tokens: 10 } };
      const stream = args.includes("stream-json");
      p.stdout.end(stream ? `${JSON.stringify({ type: "result",
        ...body })}\n` : JSON.stringify(body));
      p.emit("close", 0);
    });
    return p;
  };
}
