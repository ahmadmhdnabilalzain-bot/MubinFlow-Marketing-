// Live proof: a text with planted faults through the real gate (real
// checkers, Claude editor and writer, Gemini second reviewer). Run from
// the repo root: cp this file to tools/_bad.mjs, node tools/_bad.mjs.
const { register } = await import("tsx/esm/api"); register();
import fs from "node:fs";
const gate = await import("../packages/arabic-gate/src/index.ts");
const R = process.cwd();
const o = (step) => ({ repo: R, role: "arabic-editor", step, job: "INT-w-arabic",
  jobsRoot: `${R}/lab/w-arabic/jobs`,
  onCall: (c) => fs.appendFileSync(`${R}/lab/w-arabic/live/spend.jsonl`, JSON.stringify({ subject: "bad-text", ...c }) + "\n") });
const lines = [
 { id: "x1", ar: "اضف السجل ثم احفظ التغيير.", en: "Add the record, then save the change." },
 { id: "x2", ar: "شو تبي تسوي الحين, اختر {domain}.", en: "What do you want to do now? Select {domain}." },
 { id: "x3", ar: "هذا الخطوة سهله وتستغرق 48 ساعة.", en: "This step is easy and takes 48 hours." }];
const r = await gate.marketingArabicApproved({ subject: "bad-text", lines }, {
  editor: gate.marketingClaudeSeat("arabic-editor", o("bad")),
  second: gate.marketingGeminiSeat("second-reviewer", o("bad")),
  writer: gate.marketingClaudeSeat("writer", { ...o("bad"), role: "copywriter" }) });
fs.mkdirSync("lab/w-arabic/live/bad-text", { recursive: true });
fs.writeFileSync("lab/w-arabic/live/bad-text/record.json", gate.marketingArabicRecordJson(r.record));
console.log(r.approved ? "APPROVED" : "HELD", r.record.rounds.length, "rounds");
for (const l of r.lines) console.log(l.id, l.ar);
