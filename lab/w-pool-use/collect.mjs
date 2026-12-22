// Files what the proof measured: scores and breaches counted (the judges'
// notes stay out: the repository is public), cost and tokens per call,
// the texts side by side, what each call was sent by heading, and the
// rules form (c) would no longer send. `node collect.mjs`.
import fs from "node:fs";
import path from "node:path";
import { CASES } from "./cases.mjs";
import { formsOf } from "./forms.mjs";

const WORK = process.env.PROOF_DIR, HERE = import.meta.dirname;
const read = (f) => JSON.parse(fs.readFileSync(path.join(WORK, f), "utf8"));
const names = fs.readdirSync(WORK);
const calls = names.filter((f) => /^\w+-[abc]\d\.json$/.test(f)).map((f) => {
  const [, id, form, n] = f.match(/^(\w+)-([abc])(\d)/), j = read(f);
  return { case: id, form, sample: +n, costUsd: j.costUsd, ...j.units,
    codeBansBroken: j.breaches.length };
});
const judged = names.filter((f) => /^judge-.*\.json$/.test(f)).map((f) => {
  const j = read(f);
  return { case: j.case, sample: +j.sample, pass: +j.pass, scores: j.scores,
    ranking: j.ranking, rulesBroken: Object.fromEntries(Object.entries(
      j.broken).map(([k, v]) => [k, v.length])) };
});
fs.writeFileSync(path.join(HERE, "results.json"), `${JSON.stringify(
  { note: "samples 3 and 4 tell the writer the judge's standard too",
    judged, calls }).replace(/\},\{/g, "},\n{")}\n`);
const heads = (t) => t.split(/^(?=#{2,3} )/m).filter(Boolean)
  .map((s) => `${String(s.length).padStart(7)}  ${s.split("\n")[0]
    .slice(0, 60)}`).join("\n");
for (const c of CASES) {
  for (const n of [1, 3]) {
    fs.writeFileSync(path.join(HERE, `${c.id}-sample${n}.txt`), ["a", "b",
      "c"].map((f) => `===== form (${f}) =====\n\n${read(
      `${c.id}-${f}${n}.json`).text}`).join("\n\n") + "\n");
  }
  fs.writeFileSync(path.join(HERE, `${c.id}-sent.txt`), ["a", "b", "c"]
    .map((f) => `===== form (${f}): characters, heading =====\n${heads(
      fs.readFileSync(path.join(WORK, `${c.id}-${f}.sent.txt`), "utf8"))}`)
    .join("\n\n") + "\n");
  const f = formsOf(c);
  fs.writeFileSync(path.join(HERE, `${c.id}-rules-not-sent.txt`),
    `actions: ${c.actions.join(" ")}\n${f.dropped.length} rule blocks, `
    + `characters and name\n${f.dropped.map((d) => `${String(d.chars)
      .padStart(7)}  ${d.name.slice(0, 70)}`).join("\n")}\n`);
}
const mean = (x) => (x.reduce((s, v) => s + v, 0) / x.length).toFixed(2);
for (const c of CASES) {
  for (const [from, to] of [[1, 2], [3, 4]]) {
    const j = judged.filter((x) => x.case === c.id && x.sample >= from
      && x.sample <= to);
    console.log(c.id, `samples ${from}-${to}`, ...["a", "b", "c"].map((f) => {
      const call = calls.filter((x) => x.case === c.id && x.form === f
        && x.sample >= from && x.sample <= to);
      return `${f}: score ${mean(j.map((x) => x.scores[f]))} broke ${mean(
        j.map((x) => x.rulesBroken[f]))} usd ${mean(call.map((x) =>
        x.costUsd))} tok ${mean(call.map((x) => x.tokensIn))}`;
    }));
  }
}
