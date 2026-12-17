// Plants one fault at a time in the family-fit rules (LEDGER 4ih, 4lc),
// runs the tests that guard them, files what fails, restores the file
// and runs them again. Usage: node lab/w-family-fit/faults/run-faults.mjs
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const S = "packages/marketing/src/marketing/services";
const C = "packages/contract/src/marketing-council.ts";
const T = "tools/lib/visual-flow-council.mjs";
const VT = "tests/marketing/council-family.test.ts";
const FLOW = "tools/council-family-flow.test.mjs";
const faults = [
  { id: "F1-s1-may-name-one-product", file: `${S}/council-family.ts`,
    from: "  if (missing.length > 0) {", to: "  if (false) {" },
  { id: "F2-live-product-without-statement-allowed",
    file: `${S}/council-family.ts`,
    from: "    if (!own) out.push(", to: "    if (false) out.push(" },
  { id: "F3-live-product-without-screens-allowed",
    file: `${S}/council-family.ts`,
    from: "live(f).filter((p) => !owned(p))", to: "[]" },
  { id: "F4-out-of-scope-concept-kept", file: `${S}/council-run.ts`,
    from: "    off.forEach((x) => banned.add(x.pick));\n", to: "" },
  { id: "F5-scope-not-asked-of-a-family", file: `${S}/council-run.ts`,
    from: "const kin = isFamily(i) ? i.family : undefined;",
    to: "const kin = undefined;" },
  { id: "F6-record-accepts-concept-out-of-scope", file: C,
    from: "if (r.distinct?.rounds.at(-1)?.scope?.some((s) => !s.holds)) {",
    to: "if (false) {" },
  { id: "F7-single-product-brief-treated-as-family",
    file: `${S}/council-family.ts`,
    from: "p.live).length ?? 0) > 1;", to: "p.live).length ?? 0) > 0;" },
  { id: "F8-statement-may-quote-old-site", file: `${S}/council-run.ts`,
    from: "...reworkStatementProblems(input),", to: "" },
  { id: "F9-concept-may-quote-old-site", file: `${S}/council-gates.ts`,
    from: ", ...reworkDraftProblems(d, i));", to: ");" },
  { id: "F10-packet-may-carry-the-study", file: `${S}/council-run.ts`,
    from: "      ...reworkPacketProblems(input)];", to: "    ];" },
  { id: "F11-study-sent-to-members-on-a-rework", file: `${S}/council-prompts.ts`,
    from: "i.rework !== undefined\n", to: "false\n" },
  { id: "F12-five-word-run-not-seen", file: `${S}/council-family.ts`,
    from: "    if (runs.has(run)) return run;", to: "" },
  { id: "F18-fact-names-counted-as-quotes", file: `${S}/council-family.ts`,
    from: "const k = keep.map(norm).sort(", to: "const k = [].map(norm).sort(" },
  { id: "F19-members-not-told-the-page-is-the-family",
    file: `${S}/council-prompts.ts`, from: "    + `\\n${FAMILY_RULE}`)]),",
    to: "    )]),", },
  { id: "F13-flow-sets-no-family", flow: true, file: T,
    from: "...(products.length > 1 ? {", to: "...(false ? {" },
  { id: "F14-flow-sets-no-rework", flow: true, file: T,
    from: "const rework = order.scenario !== 'upgrade' &&",
    to: "const rework = false &&" },
  { id: "F15-flow-keeps-current-website-sections", flow: true, file: T,
    from: "const brief = scope.rework ? withoutOldSite(raw) : raw;",
    to: "const brief = raw;" },
  { id: "F16-flow-runs-a-rework-without-old-copy", flow: true, file: T,
    from: "if (input.rework?.oldCopy.length === 0)", to: "if (false)" },
  { id: "F17-flow-ignores-the-strategist-statements", flow: true, file: T,
    from: "said.length >= 5 ? said :", to: "false ? said :" },
];

const test = (flow) => {
  try {
    const o = flow ? execFileSync("node", ["--import", "tsx", "--test",
      FLOW], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] })
      : execFileSync("npx", ["vitest", "run", VT, "--testTimeout=2500"],
        { cwd: "packages/marketing", encoding: "utf8",
          stdio: ["ignore", "pipe", "pipe"] });
    return { pass: true, out: o };
  } catch (e) { return { pass: false, out: `${e.stdout}${e.stderr}` }; }
};
const lines = (o) => o.split("\n").filter((l) =>
  /FAIL|Tests |^not ok|^# (pass|fail)/.test(l)).map((l) => l.trim())
  .join("\n");

const out = [];
for (const f of faults) {
  const src = fs.readFileSync(f.file, "utf8");
  if (!src.includes(f.from)) { out.push(`${f.id}: PLANT FAILED (text gone)`);
    continue; }
  fs.writeFileSync(f.file, src.replace(f.from, f.to));
  const broken = test(f.flow);
  fs.writeFileSync(f.file, src);
  let fixed = test(f.flow);
  if (!fixed.pass) fixed = test(f.flow);
  out.push(`## ${f.id}\nfile: ${f.file}\nplanted: ${f.from.slice(0, 70)}`
    + ` -> ${f.to.slice(0, 40)}\nwith the fault: ${broken.pass
      ? "TESTS PASSED (no test catches it)" : "TESTS FAIL"}\n`
    + `${lines(broken.out)}\nfault removed: ${fixed.pass ? "TESTS PASS"
      : "STILL FAILING"}\n`);
}
fs.writeFileSync("lab/w-family-fit/faults/faults.md", out.join("\n"));
console.log(out.join("\n"));
