#!/usr/bin/env python3
"""Plants one fault per rule of the staged intake (LEDGER 4pj), runs the
tests that hold the rule, expects them to FAIL, restores the file and
expects them to PASS. Writes faults.txt. Run from the repository root:
python3 lab/w-intake-stages/plant.py"""
import subprocess, sys, os, datetime
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
MK = "packages/marketing/src/marketing/services/"
TESTS = {
  "mk": ("packages/marketing", ["npx", "vitest", "run",
         "tests/marketing/services/intake-stages.test.ts",
         "tests/marketing/services/intake-fields-parity.test.ts",
         "tests/marketing/services/intake-chat.test.ts"]),
  "tools": (".", ["node", "--test", "tools/intake-stages.test.mjs",
            "tools/visual-flow-intake.test.mjs"]),
  "runner": ("packages/runner", ["npx", "vitest", "run",
             "tests/intake-stages.test.ts"]),
}
F = [  # (rule, file, old, new, test)
 ("a missing required answer blocks the order (chat)", MK +
  "intake-chat-fields.ts", "required.filter((f) =>\n    st.floor[f] === "
  "undefined);", "required.filter(() => false);", "mk"),
 ("no reference sites and no direction blocks", MK +
  "intake-chat-fields.ts", "if (st.benchmarks.length === 0 && "
  "st.directionPicked === undefined) {", "if (false) {", "mk"),
 ("an unrecorded assets flag blocks", MK + "intake-chat-fields.ts",
  "if (st.assetsMissing === undefined) out.push(", "if (false) out.push(",
  "mk"),
 ("an unconfirmed deliverable list blocks", MK + "intake-chat-fields.ts",
  "return d !== undefined && d.confirmedAt !== undefined\n    && "
  "d.confirmedSha256 === marketingDeliverablesHash(d.list);",
  "return d !== undefined;", "mk"),
 ("a list changed after the confirmation blocks", MK +
  "intake-chat-fields.ts", "\n    && d.confirmedSha256 === "
  "marketingDeliverablesHash(d.list);", ";", "mk"),
 ("only the confirming word confirms", MK + "intake-chat-sets.ts",
  "norm(w) === norm(typed)", "true", "mk"),
 ("the confirmation is bound to the list's hash", MK + "intake-chat.ts",
  "confirmedSha256: marketingDeliverablesHash(list.list) },",
  'confirmedSha256: "0".repeat(64) },', "mk"),
 ("only one of the three directions is taken", MK +
  "intake-chat-scope.ts", "ids.includes(pick) ? []", "true ? []", "mk"),
 ("a reference site must be a web address", MK + "intake-chat-scope.ts",
  "if (!url) problems.push(", "if (false) problems.push(", "mk"),
 ("a web address the client did not type is refused", MK +
  "intake-chat-scope.ts", "!typedAsAddress(typed, bare(url))", "false",
  "mk"),
 ("a handle is never matched as an address", MK + "intake-chat-scope.ts",
  "(^|[^\\\\w@.-])", "(^|[^\\\\w.-])", "mk"),
 ("a handle must be one the client typed", MK + "intake-chat-scope.ts",
  "|| !said.includes(h)", "", "mk"),
 ("the gate takes a handle only with its platform (tools)",
  "tools/lib/intake-gate.mjs", "&& b.platform\n      && !b.url;",
  "\n      && !b.url;", "tools"),
 ("no page is captured for a handle", "tools/lib/client-benchmarks.mjs",
  "if (rec.handle) return", "if (false) return", "tools"),
 ("the exact list is read back before ready", MK +
  "intake-chat-apply.ts", "...(t.ready === true && !marketingScopeReadBack(",
  "...(false && !marketingScopeReadBack(", "mk"),
 ("a service takes only its own fields", MK + "intake-chat-apply.ts",
  "const known = marketingIntakeKnown(st.service).includes(f.field);",
  "const known = true;", "mk"),
 ("the contract mirrors the set (site flag)",
  "packages/contract/src/marketing-intake-stages.ts",
  '"website": {\n    site: true,', '"website": {\n    site: false,', "mk"),
 ("a field of a set matches the contract", "org/intake/organic-social.json",
  '"field": "cadence"', '"field": "cadenceX"', "mk"),
 ("the gate requires every required answer (tools)",
  "tools/lib/intake-gate.mjs",
  "for (const f of set ? requiredFields(set) : []) {",
  "for (const f of []) {", "tools"),
 ("the gate requires the sector (tools)", "tools/lib/intake-gate.mjs",
  "out.push(...intakeSectorProblems(s));", "", "tools"),
 ("the gate holds the three guardrails (tools)",
  "tools/lib/intake-gate.mjs",
  "if (set) out.push(...guardrailProblems(s, set));", "", "tools"),
 ("the gate binds the confirmation to the list (tools)",
  "tools/lib/intake-gate.mjs", "d.confirmedSha256 !== d.sha256",
  "false", "tools"),
 ("the gate checks the list's hash (tools)", "tools/lib/intake-gate.mjs",
  "d.sha256 !== listHash(d.list)", "false", "tools"),
 ("the visual flow takes a website intake only", "tools/lib/intake-gate.mjs",
  "r.json?.service === 'website' ? []", "true ? []", "tools"),
 ("the order keeps the client's sites and assets flag",
  "tools/lib/visual-flow-init.mjs", "...intakeFields(signed),", "",
  "tools"),
 ("captures stay out of this repository", "tools/lib/client-benchmarks.mjs",
  "if (inRepo || !inClone) {", "if (false) {", "tools"),
 ("the floor never reads client benchmarks", "tools/lib/floor-gate.mjs",
  "export function floorShownProblems(",
  "// reads benchmarks\nexport function floorShownProblems(", "tools"),
 ("missing photos use Nano Banana 3 only", "tools/lib/assets-plan.mjs",
  "model: PICTURE_MODEL, mark: true", "model: 'other', mark: true", "tools"),
 ("a made placeholder is marked", "tools/lib/assets-plan.mjs",
  "model: null, mark: true", "model: null, mark: false", "tools"),
 ("the reply tool takes only this service's fields",
  "packages/runner/src/intake-stages.ts",
  "field: { enum: [...marketingIntakeKnown(service)] },",
  "field: { type: \"string\" },", "runner"),
]

def run(t):
    cwd, cmd = TESTS[t]
    p = subprocess.run(cmd, cwd=os.path.join(ROOT, cwd), capture_output=True,
                       text=True, timeout=900)
    return p.returncode

def main():
    lines = ["Planted faults for LEDGER 4pj (lab/w-intake-stages/plant.py), "
             + datetime.date.today().isoformat(), ""]
    bad = 0
    for i, (rule, f, old, new, t) in enumerate(F, 1):
        path = os.path.join(ROOT, f)
        src = open(path).read()
        if src.count(old) < 1:
            lines.append(f"{i:2}. {rule}: SETUP ERROR, text not found in {f}")
            bad += 1
            continue
        open(path, "w").write(src.replace(old, new, 1))
        try:
            planted = run(t)
        finally:
            open(path, "w").write(src)
        restored = run(t)
        ok = planted != 0 and restored == 0
        bad += 0 if ok else 1
        lines.append(f"{i:2}. {rule}: planted in {f}: tests "
                     f"{'FAILED' if planted else 'passed (BAD)'}; "
                     f"removed: tests {'passed' if restored == 0 else 'FAILED (BAD)'}")
        print(lines[-1], flush=True)
    lines.append("")
    lines.append(f"{len(F) - bad} of {len(F)} faults seen to fail and the "
                 "fix seen to pass.")
    open(os.path.join(ROOT, "lab/w-intake-stages/faults.txt"), "w").write(
        "\n".join(lines) + "\n")
    return 1 if bad else 0

sys.exit(main())
