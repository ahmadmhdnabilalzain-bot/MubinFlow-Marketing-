ROLE: WORKER

# FIX-ARABIC-HELD-2: the four held groups pass the seat tier and gate

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Where it stands

FIX-ARABIC-HELD cleared the tools tier for client:search, social,
ads-order and schedule-order. The lead then re-ran the seat tier
(branch `claude/w-arabic-seat-2`, commits d86d21337 to 0a85a5fec,
records in org/client-arabic/records/client_<group>.json) with
`bash lab/arabic-gate/seat.sh <group> <dir>`. None gated;
org/client-arabic/gated.json still lists 26 groups. Two causes:

1. Held faults stand after two rewrites: search 7, ads-order 6,
   social 1, schedule-order (read its record). Some rewrites made
   the line worse by the checker's own reading (example: search
   title.image-heavy rewritten to "300 KB", which camel then reads
   as Levant dialect, a misfire on a Latin unit).
2. `node tools/lib/arabic-apply-record.mjs <group>` throws
   "no group social" (and ads-order, schedule-order): these groups'
   lines are not in apps/web/src/messages/ar.json; the applier only
   writes ar.json.

## Work

1. For each held fault in the four seat records: decide fixed in the
   line, or a checker misfire allow-listed with a reason in
   tools/arabic-tools-cleared.json (the file FIX-ARABIC-HELD used).
   Never weaken the gate for real faults. File each verdict.
2. Make the applier write lines wherever each group's lines live
   (find the source the gate reads for these groups), with a test.
3. Re-run the seat tier for the four groups (tools tier env:
   `bash tools/arabic-tools-setup.sh`, ARABIC_TOOLS_PYTHON=
   /opt/arabic-tools/venv/bin/python, CAMELTOOLS_DATA=
   /opt/arabic-tools/camel_data). Done when
   `node tools/arabic-gate.mjs gated` lists 30 groups and
   `node --test tools/arabic*.test.mjs` passes except the
   arabic-bypass test that FIX-INTEG-2 owns.

The seat tier's model calls run on the session (no API key, LEDGER
4us); the owner lifted the judging hold for scope arabic-gate with no
cap (4vr, 4vx). Report the spend.

Scope: tools/lib/arabic*, tools/arabic*, lab/arabic-gate,
org/client-arabic, the four groups' message sources, their tests.
Not LEDGER.md, HANDOVER.md, org/rival-gaps.

Rules: UAE only (4fq): Gulf or Modern Standard Arabic only. Platform
names stay in Latin letters. British spelling. No claim of
compliance.

Start from `origin/claude/w-arabic-seat-2`, merge
origin/claude/magical-wright-yhgtbn into it, and push to
`claude/w-arabic-seat-2` only; no pull request; no sub-sessions. Time
limit 120 minutes. Report to session_01MHFn2qZfGw49HcEZ9PSRiG with
send_message: verdicts per fault, the applier change, gated count,
tests, spend.
