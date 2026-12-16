# Plants one fault at a time in the intake chat's gates, runs the chat
# tests, records which tests failed, and restores the file.
#   python3 lab/w-intake-chat/plant.py > lab/w-intake-chat/faults-chat.txt
import subprocess, shutil, sys
D = "packages/marketing/src/marketing/services/"
FAULTS = [
 ("a turn may be ready with fields missing", "intake-chat-apply.ts",
  "for (const p of open) problems.push(`not ready: ${p}`);", ""),
 ("two questions in one turn pass", "intake-chat-apply.ts",
  "return q > 1 ?", "return q > 99 ?"),
 ("a finding may be resolved before it was put", "intake-chat-apply.ts",
  "else if (f.put === undefined || !answeredSince(st, f.put)) {",
  "else if (false) {"),
 ("the legal default is not applied", "intake-chat-fields.ts",
  "const alias = spec.aliases?.[key];", "const alias = undefined;"),
 ("confirm does not need ready", "intake-chat.ts",
  "st.status !== \"open\" || !st.ready || problems.length > 0",
  "st.status !== \"open\""),
 ("open findings do not stop the hand-over", "intake-chat-fields.ts",
  "if (open.length > 0) {", "if (open.length > 99) {"),
 ("hand-over signs without the client's confirmation", "intake-chat.ts",
  "marketingSignIntake(held.record, at)",
  "marketingSignIntake({ ...held.record, status: \"confirmed\",\n        confirmedAt: at }, at)"),
]
def run():
    r = subprocess.run("cd packages/marketing && npx vitest run "
      "tests/marketing/services/intake-chat.test.ts 2>&1", shell=True,
      capture_output=True, text=True).stdout
    return [l.strip() for l in r.splitlines() if l.strip().startswith("×")], r
for name, f, old, new in FAULTS:
    p = D + f
    src = open(p).read()
    if old not in src:
        print(f"SKIP {name}: text not found"); continue
    shutil.copy(p, p + ".orig")
    open(p, "w").write(src.replace(old, new, 1))
    try:
        failed, raw = run()
    finally:
        shutil.move(p + ".orig", p)
    print(f"FAULT: {name}\n  file: {f}\n  tests failed: {len(failed)}")
    for l in failed: print("   ", l)
ok, raw = run()
print("RESTORED: failing tests =", len(ok))
