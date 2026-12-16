# Plants one fault at a time in the visual-flow intake gate, runs its
# tests, records the failures, restores the file.
#   python3 lab/w-intake-chat/plant-gate.py > lab/w-intake-chat/faults-gate.txt
import subprocess, shutil
FAULTS = [
 ("a client job may use the stand-in brief", "tools/lib/intake-gate.mjs",
  "if (!own) return", "if (false) return"),
 ("no intake at all is accepted", "tools/lib/intake-gate.mjs",
  "if (!intake && !standIn) {", "if (false) {"),
 ("a stand-in file that does not exist is accepted",
  "tools/lib/intake-gate.mjs", "return ok ? [] :", "return true ? [] :"),
 ("an unconfirmed intake passes", "tools/lib/intake-gate.mjs",
  "if (!s.clientConfirmedAt)", "if (false)"),
 ("an intake needs no recorded yes", "tools/lib/intake-gate.mjs",
  "if (!r || r.enough !== true || r.by !== FIELDS.reviewer) {",
  "if (false) {"),
 ("an upgrade needs no website study", "tools/lib/intake-gate.mjs",
  "if (s.scenario === 'upgrade' && !s.websiteStudy) {", "if (false) {"),
 ("a missing floor fact passes", "tools/lib/intake-gate.mjs",
  "if (!s.floor?.[f]?.value)", "if (false)"),
 ("an unconfirmed existing brand passes", "tools/lib/intake-gate.mjs",
  "b.confirmedByClient !== true) {", "false) {"),
 ("an upgrade with no logo found is signed with brand none",
  "tools/lib/intake-gate.mjs", "&& s.websiteStudy?.logoFound !== 'no') {",
  "&& false) {"),
 ("init takes the brand from the options, not the intake",
  "tools/lib/visual-flow-init.mjs",
  "const src = signed?.brandSource ?? optionBrand(opts);",
  "const src = optionBrand(opts) ?? signed?.brandSource;"),
 ("a contradicting --brand is accepted", "tools/lib/visual-flow-init.mjs",
  "if (fromOpts.kind !== fromIntake.kind) {", "if (false) {"),
 ("a contradicting --brand-file is accepted",
  "tools/lib/visual-flow-init.mjs",
  "return bare || isDeepStrictEqual(fromOpts, fromIntake) ? []",
  "return true ? []"),
 ("an intake brand that is not the contract's shape passes",
  "tools/lib/intake-gate.mjs", "out.push(...sourceShapeProblems(b));",
  ""),
 ("a step runs on an order with no intake", "tools/visual-flow.mjs",
  "if (!order.intake) {", "if (false) {"),
]
def run():
    r = subprocess.run("node --test tools/visual-flow-intake.test.mjs "
      "tools/visual-flow-send.test.mjs tools/brand-source.test.mjs 2>&1", shell=True,
      capture_output=True, text=True).stdout
    return [l.strip() for l in r.splitlines() if l.startswith("not ok")]
for name, p, old, new in FAULTS:
    src = open(p).read()
    if old not in src: print("SKIP", name); continue
    shutil.copy(p, p + ".orig"); open(p, "w").write(src.replace(old, new, 1))
    try: failed = run()
    finally: shutil.move(p + ".orig", p)
    print(f"FAULT: {name}\n  file: {p}\n  tests failed: {len(failed)}")
    for l in failed: print("   ", l)
print("RESTORED: failing tests =", len(run()))
