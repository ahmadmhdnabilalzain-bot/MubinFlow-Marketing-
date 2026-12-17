// Plants one fault at a time in the council's code, runs the council
// tests, files what fails, then restores the file and runs them again.
// Usage: node lab/w-council/faults/run-faults.mjs
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const S = "packages/marketing/src/marketing/services";
const C = "packages/contract/src/marketing-council.ts";
const T = "tools/lib/visual-flow-council.mjs";
const faults = [
  { id: "F1-schema-accepts-over-limit", file: C,
    from: "  if (r.elapsedMs > r.limitMs) {", to: "  if (false) {" },
  { id: "F2-no-time-check-between-rounds", file: `${S}/council-run.ts`,
    from: "  if (overLimit(r)) stop(`past the limit of ${r.limitMs} ms in "
      + "${round}`);", to: "" },
  { id: "F3-limit-can-be-raised", file: `${S}/council-round.ts`,
    from: "const limitMs = Math.min(o.limitMs ?? MARKETING_COUNCIL_LIMIT_MS,\n    MARKETING_COUNCIL_LIMIT_MS);",
    to: "const limitMs = o.limitMs ?? MARKETING_COUNCIL_LIMIT_MS;" },
  { id: "F4-no-timeout-abort", file: `${S}/council-run.ts`,
    from: "setTimeout(() => r.ctl.abort(), r.limitMs)",
    to: "setTimeout(() => undefined, r.limitMs)" },
  { id: "F5-ai-gate-removed", file: `${S}/council-gates.ts`,
    from: 'if (AI.test(d[k])) out.push(`the ${k} says AI`);', to: "" },
  { id: "F6-bench-loss-not-refused", file: `${S}/council-run.ts`,
    from: 'if (w.bench.result === "lost") stop(',
    to: 'if (false) stop(' },
  { id: "F7-self-back-counted", file: `${S}/council-gates.ts`,
    from: "if (!hit || hit.draft.drafter === r.member) return;",
    to: "if (!hit) return;" },
  { id: "F8-drafter-shown-to-reviewers", file: `${S}/council-prompts.ts`,
    from: "draft: { id: _i, drafter: _d, ...c } }) =>",
    to: "draft: c }) =>" },
  { id: "F9-bench-prompt-names-the-set", file: `${S}/council-bench.ts`,
    from: '"You judge two sets of five landing-page concepts for a UAE business",',
    to: '"You judge the council\'s set against the owner\'s set for a UAE business",' },
  { id: "F10-concept-contract-not-run", file: `${S}/council-concepts.ts`,
    from: "    checkConceptBreadth(l, [], ctx);\n", to: "" },
  { id: "F11-one-vendor-allowed", file: `${S}/council-run.ts`,
    from: "  if (new Set(left.map((s) => s.vendor)).size\n    < MARKETING_COUNCIL_VENDORS_MIN) {",
    to: "  if (false) {" },
  { id: "F13-core-hash-not-required", file: `${S}/council-run.ts`,
    from: "if (note.core !== coreId(i)) {", to: "if (false) {" },
  { id: "F14-pack-read-not-required", file: `${S}/council-run.ts`,
    from: "if (!files.some((f) => f.startsWith(`${MARKETING_COUNCIL_PACK}/`))) {",
    to: "if (false) {" },
  { id: "F32-part-read-of-the-core-allowed", file: `${S}/council-run.ts`,
    from: "if (lacks.length > 0) {", to: "if (false) {" },
  { id: "F15-record-accepts-seat-without-core", file: C,
    from: "if (s.core?.hash !== r.coreHash) {", to: "if (false) {" },
  { id: "F16-record-accepts-no-guide-read", file: C,
    from: "} else if (s.core.readsPacks && !s.core.filesRead.some((f) =>",
    to: "} else if (false && !s.core.filesRead.some((f) =>" },
  { id: "F17-core-hash-not-checked", file: `${S}/council-run.ts`,
    from: "if (!coreHolds(input.core)) stop(", to: "if (false) stop(" },
  { id: "F18-unknown-cite-allowed", file: `${S}/council-gates.ts`,
    from: "if (!i.core.ruleIds.includes(c)) {", to: "if (false) {" },
  { id: "F19-core-left-out-of-the-prompt", file: `${S}/council-prompts.ts`,
    from: "item ids are cited\", i.core.text),",
    to: "item ids are cited\", \"\"),", },
  { id: "F20-cheap-seat-on-a-client-job", file: `${S}/council-run.ts`,
    from: "if (CLIENT_JOB.test(input.job) && cheap.length > 0) {",
    to: "if (false) {" },
  { id: "F21-draft-may-drop-the-brand", file: `${S}/council-gates.ts`,
    from: "const out: string[] = marketingConceptBrandProblems(",
    to: "const out: string[] = [].concat(" },
  { id: "F22-five-may-drop-the-brand", file: `${S}/council-concepts.ts`,
    from: "marketingConceptBrandProblems({ id: `council-${i + 1}`,",
    to: "(() => [])({ id: `council-${i + 1}`," },
  { id: "F23-unconfirmed-brand-allowed", file: `${S}/council-run.ts`,
    from: "if (bad.length > 0 || kept === null) {",
    to: "if (kept === null) {" },
  { id: "F24-refused-council-is-recorded", file: T,
    from: "if (run.status !== 'accepted') {", to: "if (false) {",
    flow: true },
  { id: "F25-record-skips-the-flow-gates", file: T,
    from: "if (bad.length > 0) return fail(bad);\n  order.records.push",
    to: "order.records.push", flow: true },
  { id: "F26-council-may-run-twice", file: T,
    from: "if (order.records.some((r) => r.artifact === 'council-record')) {",
    to: "if (false) {", flow: true },
  { id: "F27-a-website-role-without-the-guide", file: "tools/build-agents.mjs",
    from: "'project-manager', 'quality-reviewer', 'seo-specialist'];",
    to: "'project-manager', 'quality-reviewer'];", flow:
      "tools/website-guide-roles.test.mjs" },
  { id: "F28-refused-council-filed-on-the-host", file: `${S}/council-step.ts`,
    from: 'if (run.status !== "accepted") {', to: "if (false) {",
    vt: "tests/marketing/council-step.test.ts" },
  { id: "F29-council-may-run-twice-on-the-host", file: `${S}/council-step.ts`,
    from: "if (had.records.length > 0) {", to: "if (false) {",
    vt: "tests/marketing/council-step.test.ts" },
  { id: "F30-input-of-another-job-accepted", file: `${S}/council-step.ts`,
    from: "if (i.input.job !== i.jobNumber) {", to: "if (false) {",
    vt: "tests/marketing/council-step.test.ts" },
  { id: "F31-a-cheap-seat-in-the-product-list",
    file: "packages/runner/src/council-members.ts",
    from: 'model: "claude-sonnet-5-5"', to: 'model: "claude-haiku-5-5"',
    vt: "tests/council-members.test.ts", cwd: "packages/runner" },
  { id: "F33-two-concepts-may-share-a-statement", file: `${S}/council-gates.ts`,
    from: "|| c.statement === d.statement", to: "" },
  { id: "F34-near-identical-beliefs-allowed", file: `${S}/council-gates.ts`,
    from: "|| similar(c.leadBelief, d.leadBelief)", to: "" },
  { id: "F35-fewer-than-five-statements-allowed", file: `${S}/council-run.ts`,
    from: "if (input.statements.length < MARKETING_COUNCIL_PICKS) {",
    to: "if (false) {" },
  { id: "F36-a-named-pair-is-not-dropped", file: `${S}/council-run.ts`,
    from: "said.pairs.forEach(([, b]) => banned.add(ids[b] as string));",
    to: "" },
  { id: "F37-the-judge-is-ignored", file: `${S}/council-run.ts`,
    from: "if (said.pairs.length === 0) return five;", to: "return five;" },
  { id: "F38-record-accepts-an-uncleared-five", file: C,
    from: "if (r.distinct?.rounds.at(-1)?.pairs.length !== 0) {",
    to: "if (false) {" },
  { id: "F39-an-extra-key-refuses-a-review", file: `${S}/council-prompts.ts`,
    from: "const Backs = z.object({ backs:",
    to: "const Backs = z.strictObject({ backs:" },
  { id: "F40-a-draft-off-its-given-statement-is-kept",
    file: `${S}/council-run.ts`,
    from: "...(c.statement === given", to: "...(true || c.statement === given" },
  { id: "F41-one-statement-dealt-to-two-slots",
    file: `${S}/council-assign.ts`,
    from: ".slice(0, need);",
    to: ".map(() => \"S1\").slice(0, need);" },
  { id: "F42-a-draft-may-show-another-slots-screen",
    file: `${S}/council-run.ts`,
    from: "const off = own.length === 0 ? [] :", to: "const off = true ? [] :" },
  { id: "F43-one-screen-dealt-to-two-slots",
    file: `${S}/council-assign.ts`,
    from: "pool.slice((n * perMember + k) * each,",
    to: "pool.slice(0 * each," },
  { id: "F44-gateway-timeout-not-asked-again",
    file: "packages/media-gen/src/council-member.ts",
    from: "/HTTP 5\\d\\d/.test(r.message)", to: "false",
    vt: "tests/council-member.test.ts", cwd: "packages/media-gen" },
];

const test = (flow = false, vt = "tests/marketing/council.test.ts",
  cwd = "packages/marketing") => {
  try {
    const o = flow ? execFileSync("node", ["--test",
      flow === true ? "tools/council-flow.test.mjs" : flow], { encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"] })
      : execFileSync("npx", ["vitest", "run",
        vt, "--testTimeout=2500"],
      { cwd, encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"] });
    return { pass: true, out: o };
  } catch (e) { return { pass: false, out: `${e.stdout}${e.stderr}` }; }
};
const lines = (o) => o.split("\n").filter((l) => /FAIL|Tests |^not ok|^# (pass|fail)/.test(l))
  .map((l) => l.trim()).join("\n");

const out = [];
for (const f of faults) {
  const src = fs.readFileSync(f.file, "utf8");
  if (!src.includes(f.from)) { out.push(`${f.id}: PLANT FAILED (text gone)`);
    continue; }
  fs.writeFileSync(f.file, src.replace(f.from, f.to));
  const broken = test(f.flow, f.vt, f.cwd);
  fs.writeFileSync(f.file, src);
  let fixed = test(f.flow, f.vt, f.cwd);
  // a file restored in the same second can be read stale: look again
  if (!fixed.pass) fixed = test(f.flow, f.vt, f.cwd);
  out.push(`## ${f.id}\nfile: ${f.file}\nplanted: ${f.from.slice(0, 70)}`
    + ` -> ${f.to.slice(0, 40)}\nwith the fault: ${broken.pass
      ? "TESTS PASSED (no test catches it)" : "TESTS FAIL"}\n`
    + `${lines(broken.out)}\nfault removed: ${fixed.pass ? "TESTS PASS"
      : "STILL FAILING"}\n`);
}
fs.writeFileSync("lab/w-council/faults/faults.md", out.join("\n"));
console.log(out.join("\n"));
