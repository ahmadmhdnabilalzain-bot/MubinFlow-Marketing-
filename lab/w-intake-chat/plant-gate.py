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
 ("an unrecorded brand source passes", "tools/lib/intake-gate.mjs",
  "} else if (b?.source !== 'none') out.push(", "} else if (false) out.push("),
 ("an unconfirmed existing brand passes", "tools/lib/intake-gate.mjs",
  "if (!b.logo || !(b.colours?.length > 0) || b.confirmedByClient !== true) {",
  "if (false) {"),
 ("an upgrade with no logo found is signed with brand none",
  "tools/lib/intake-gate.mjs", "&& s.websiteStudy?.logoFound !== 'no') {",
  "&& false) {"),
 ("a step runs on an order with no intake", "tools/visual-flow.mjs",
  "if (!order.intake) {", "if (false) {"),
]
def run():
    r = subprocess.run("node --test tools/visual-flow-intake.test.mjs "
      "tools/visual-flow-send.test.mjs 2>&1", shell=True,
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
