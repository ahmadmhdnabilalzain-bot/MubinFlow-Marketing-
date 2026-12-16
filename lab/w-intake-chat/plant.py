# Plants one fault at a time in the intake chat's gates, runs the chat
# tests, records which tests failed, and restores the file.
#   python3 lab/w-intake-chat/plant.py > lab/w-intake-chat/faults-chat.txt
import subprocess, shutil, sys
D = "packages/marketing/src/marketing/services/"
FAULTS = [
 ("ready is accepted with a floor fact missing", "intake-chat-fields.ts",
  "if (missing.length > 0) out.push(", "if (false) out.push("),
 ("an upgrade needs no survey", "intake-chat-fields.ts",
  "marketingChatScenario(st) === \"upgrade\" && st.study === null",
  "false"),
 ("the survey also runs for a new site", "intake-chat-apply.ts",
  "study: none || f.site !== null ? null : st.study",
  "study: st.study"),
 ("the reviewer is not asked", "intake-chat.ts",
  "if (a.wantsReview) {", "if (false) {"),
 ("a no from the reviewer is treated as yes", "intake-chat.ts",
  "return { state: { ...st, review: r, ready: r.enough } };",
  "return { state: { ...st, review: r, ready: true } };"),
 ("confirm needs no reviewer yes", "intake-chat.ts",
  "if (st.status !== \"open\" || !st.ready || problems.length > 0) {",
  "if (st.status !== \"open\") {"),
 ("a stale yes (older brief) still counts", "intake-chat-fields.ts",
  "r.briefVersion === st.briefVersion", "true"),
 ("the yes of another scenario still counts", "intake-chat-fields.ts",
  "&& r.scenario === marketingChatScenario(st)", ""),
 ("hand-over signs without the reviewer's yes", "intake-chat-sign.ts",
  "if (!marketingChatReviewed(st)) {", "if (false) {"),
 ("hand-over without the client's confirmation", "intake-chat.ts",
  "marketingSignIntake(held.record, at)",
  "marketingSignIntake({ ...held.record, status: \"confirmed\",\n        confirmedAt: at }, at)"),
 ("ready needs no recorded brand source", "intake-chat-fields.ts",
  "if (st.brandSource === undefined) out.push(", "if (false) out.push("),
 ("an unconfirmed existing brand is accepted", "intake-chat-apply.ts",
  "if (!p.success || unsure) return", "if (false) return"),
 ("an upgrade may record no brand and ask for a logo",
  "intake-chat-fields.ts", "&& st.brandSource?.kind === \"none\"",
  "&& false"),
 ("a brief item is taken before the site is known",
  "intake-chat-apply.ts", "  return early ? [", "  return false ? ["),
 ("a brand with no logo origin is accepted", "intake-chat-apply.ts",
  "if (!p.success || unsure) return", "if (unsure) return"),
 ("an empty hint list is read as unknown, not no",
  "intake-chat-study.ts", "  const weak = hints[0];", "  if (hints.length === 0) return { logoFound: \"unknown\" };\n  const weak = hints[0];"),
 ("an og:image alone counts as a logo found",
  "intake-chat-study.ts",
  "readonly string[]).includes(h.hint);",
  "readonly string[]).includes(h.hint) || true;"),
 ("brand none on an upgrade needs no word from the client",
  "intake-chat-fields.ts", "      && st.noLogoConfirmedAt !== undefined)) {",
  "      )) {"),
 ("records before the client speaks are accepted", "intake-chat-apply.ts",
  "if (!spoke(st)) problems.push(", "if (false) problems.push("),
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
