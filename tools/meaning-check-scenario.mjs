// The rule read in each service, on the real loop and the real pool
// sections, with stand-in models (no paid call, LEDGER 5br):
//   node --import tsx tools/meaning-check-scenario.mjs
import 'tsx';
import { loopConfig } from "./lib/gen-loop-config.mjs";
import { generate, PieceBlocked } from "./lib/gen-loop.mjs";
import { SERVICES } from "./lib/knowledge-pool.mjs";
import { isRuleRead, ruleAnswer } from "./lib/rule-read-standin.mjs";

const HARMLESS = "Live music where people live; watch it live.";
const BADGE = "Our system, marked live, for brokers.";
const cfg = { ...loopConfig(), reviewHold: { held: false } };

/** The stand-in cites a line of the batch on readiness marks. */
function ruleLine(batch) {
  let file = null;
  for (const l of batch.split("\n")) {
    if (l.startsWith("### ")) file = l.slice(4);
    const m = /^(\d+)\| .*(coming soon|readiness)/i.exec(l);
    if (file && m) return { file, line: Number(m[1]) };
  }
  return null;
}

const answer = (mends) => async (c) => {
  const say = (text) => ({ text, model: c.model });
  if (isRuleRead(c)) {
    const draft = c.task.split("--- the draft ---\n")[1].split("\n")[0];
    const j = JSON.parse(ruleAnswer(c.task));
    const at = draft.includes("marked live") && ruleLine(c.system);
    if (at) j.findings = [{ ...at, words: "marked live",
      why: "a readiness mark on a product (5bk)", fix: "take it out" }];
    return say(JSON.stringify(j));
  }
  if (c.step === "review") return say(JSON.stringify({ adjustments: [],
    checked: c.segments.map((s) => ({ segment: s.id, reason: "ok" })) }));
  if (c.step === "adjust") {
    const n = JSON.parse(c.task.split("--- adjustments ---\n")[1]).length;
    const outcomes = Array.from({ length: n }, (_, index) => ({ index,
      status: "applied" }));
    return say(JSON.stringify({ outcomes,
    text: mends ? BADGE.replace(", marked live,", "") : BADGE }));
  }
  return say(c.job.scenario);
};

async function one(service, title, scenario, mends) {
  const job = { id: `${service}-${title}`, kind: "text", service,
    task: "write the line", scenario };
  try {
    const out = await generate(job, { config: cfg, model: answer(mends) });
    const r = out.record.rules;
    console.log(`${service} | ${title} | ${r.status} | reads ${
      r.rounds + 1} | batches ${r.batches} | ${(r.chars / 1e6).toFixed(2)}`
      + `M chars | files ${r.sections.map((s) => s.files.length)
        .join("+")} | notes ${r.answers.length} | "${out.content}"`);
  } catch (e) {
    if (!(e instanceof PieceBlocked)) throw e;
    console.log(`${service} | ${title} | ${e.record.status} | refused: ${
      e.record.findings.map((f) => `${f.file}:${f.line} "${f.words}"`)
        .join("; ")}`);
  }
}

for (const service of SERVICES) {
  await one(service, "harmless live", HARMLESS, true);
  await one(service, "mark, mended", BADGE, true);
  await one(service, "mark, kept", BADGE, false);
}
