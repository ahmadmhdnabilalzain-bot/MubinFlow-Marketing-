ROLE: WORKER

# W-ARABIC-MOVE: move Arabic still written in code into the gated store

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
Your groups are named in your kickoff message: headings of section C
of docs/verification/arabic-gate-queue.md ("Still written in code").

## Rule (LEDGER 4me, 4vr, 4vx)

A client sees Arabic only once its group has a passing gate record
(org/client-arabic/gated.json). Until then the client reads the
English. Arabic written straight in code skips the gate: it is a side
door (4lc). The owner lifted the judging hold for scope arabic-gate
with no cap (4vr, 4vx): the gate's seat tier runs on the session (no
API key, 4us). Record and report the spend.

## Work

1. Move every string of your groups out of code into the store.
   - A group read only by server or flow code: its own file
     org/client-arabic/groups/<group>.json (en and ar), registered
     where the guide groups are (packages/contract/src/
     marketing-client-groups.ts), as ads-order and guide-* are.
   - A group read in a browser or a built site (packages/site-runtime,
     built pages): add it to org/client-arabic/ar.json and en.json,
     read with clientLine() from org/client-arabic/lines.ts.
   - The code then reads the line from the store. Before the gate
     passes, the client gets the English: show it with a test.
   - Large site sets are gated per site, not per string (the queue
     says which).
2. `node tools/arabic-queue.mjs` must no longer list your strings
   under section C, and `node --test tools/arabic-bypass.test.mjs`
   must pass.
3. Run the gate for each new group: the tools tier (env from
   `bash tools/arabic-tools-setup.sh`; ARABIC_TOOLS_PYTHON=
   /opt/arabic-tools/venv/bin/python, CAMELTOOLS_DATA=
   /opt/arabic-tools/camel_data), then
   `node tools/arabic-gate.mjs run client:<group> --job INT-arabic-gate`.
   Fix real faults in the line. A checker misfire is allow-listed
   with a reason in tools/arabic-tools-cleared.json, never by
   weakening the gate. Two rewrites at most per line; a line still
   held after that is reported, not forced.
4. Do not edit org/client-arabic/gated.json by hand; run
   `node tools/arabic-gate.mjs gated` after your records pass.

Rules: UAE only (4fq): Gulf or Modern Standard Arabic only, no other
dialect, country or market. Platform names stay in Latin letters.
British spelling. No claim of compliance. No Gemini for Arabic.

Done when your groups are in the store, gated or reported held per
line, the tests of every package you touched pass, `node --test
tools/arabic*.test.mjs` passes, and `node tools/check-lines.mjs`
passes.

Scope: your groups' source files, their tests, org/client-arabic,
tools/arabic-tools-cleared.json, marketing-client-groups.ts (append
only). Never LEDGER.md, HANDOVER.md, docs/briefs. No sub-sessions.
Branch `claude/w-arabic-move-<n>` (n in your kickoff); merge
origin/claude/magical-wright-yhgtbn first and before you push; push
there only; no pull request. Time limit 120 minutes. Report to
session_01MHFn2qZfGw49HcEZ9PSRiG with send_message: groups moved,
gated count, held lines with the fault, tests, spend in USD.
