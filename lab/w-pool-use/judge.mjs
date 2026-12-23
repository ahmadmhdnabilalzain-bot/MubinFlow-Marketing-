// The blind judge: the three texts of one case and sample under letters
// in a shuffled order; the same standard for all three. `node judge.mjs
// <case> <n> <pass>`.
import fs from "node:fs";
import path from "node:path";
import { loopConfig, loopModels } from "../../tools/lib/gen-loop-config.mjs";
import { forCall } from "../../tools/lib/actions.mjs";
import { CASES } from "./cases.mjs";
import { formsOf } from "./forms.mjs";
import { ask, WORK } from "./run.mjs";

const ORDERS = ["abc", "cab", "bca", "cba"];
const LETTERS = ["X", "Y", "Z"];
const [id, n, pass = "1"] = process.argv.slice(2);
const c = CASES.find((x) => x.id === id);
const order = ORDERS[(Number(n) + Number(pass) + c.id.length) % 4]
  .split("");
const texts = order.map((f) => JSON.parse(fs.readFileSync(path.join(WORK,
  `${id}-${f}${n}.json`), "utf8")).text);
const standard = forCall({ declared: c.actions.map((a) => `judge:${a}`) })
  .block.split("\n").filter((l) => !/<guides>|taken off before/.test(l))
  .join("\n");
const message = [formsOf(c).rules, standard,
  `## The task the writers were given\n\n${c.task}`,
  ...texts.map((t, i) => `## Answer ${LETTERS[i]}\n\n${t}`),
  "## Your job\n\nYou know nothing of who wrote which. The bar is a top "
  + "company's own work; nothing may look machine-made. For each answer "
  + "give a score 1 to 10, and every rule above it breaks (short quote "
  + "of the answer and the rule in a few words; only real breaches). "
  + "Then rank them, best first, ties not allowed. Reply with one JSON "
  + 'object only: {"scores":{"X":0,"Y":0,"Z":0},"ranking":["X","Y","Z"],'
  + '"broken":{"X":[],"Y":[],"Z":[]},"why":"three sentences"}'].join(
  "\n\n");
const r = await ask({ role: "quality-reviewer", service: c.service,
  step: `judge-${id}-${n}-${pass}`, model: loopModels(loopConfig()).review,
  system: "You judge marketing work blind, strictly and fairly.",
  message });
const j = JSON.parse(r.text.slice(r.text.indexOf("{"),
  r.text.lastIndexOf("}") + 1));
const by = (o) => Object.fromEntries(order.map((f, i) => [f,
  o[LETTERS[i]]]));
const out = { case: id, sample: n, pass, shown: order.join(""),
  scores: by(j.scores), broken: by(j.broken),
  ranking: j.ranking.map((l) => order[LETTERS.indexOf(l)]).join(""),
  why: j.why, costUsd: r.costUsd, units: r.units };
fs.writeFileSync(path.join(WORK, `judge-${id}-${n}-${pass}.json`),
  JSON.stringify(out, null, 1));
console.log(id, n, pass, JSON.stringify(out.scores), out.ranking,
  order.map((f) => `${f}:${out.broken[f].length}`).join(" "), r.costUsd);
