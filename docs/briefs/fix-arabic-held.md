ROLE: WORKER

# FIX-ARABIC-HELD: clear the faults that hold four Arabic groups

Goal: the Arabic gate (4me, 4vr) gated 26 client groups. Four are
held: client:search (84 faults left after 2 rewrites), client:social
(6), client:ads-order (6), client:schedule-order (6 or fewer). No
Arabic reviewer exists or will (owner ruling): the gate's own
checkers are the reviewer. Each held fault is either a real fault in
the line, or a checker that is wrong for that line.

For each held group:
1. Run the tools tier only, with the vendored tools set up:
   `bash tools/arabic-tools-setup.sh`, then with
   ARABIC_TOOLS_PYTHON=/opt/arabic-tools/venv/bin/python and
   CAMELTOOLS_DATA=/opt/arabic-tools/camel_data, run
   `node tools/arabic-gate.mjs run client:<group> --tier tools`.
   List every finding.
2. Sort each finding:
   - Real fault (grammar, agreement, spelling, a bidi mark missing or
     doubled, a placeholder such as {total} broken): fix the line at
     its source (org/client-arabic/ar.json or the group's record in
     org/client-arabic/records/), keeping the meaning of the English
     line in org/client-arabic/en.json.
   - Checker wrong (a brand or platform name, a placeholder, a
     transliterated product name): add it to the checker's own
     allow list with a one-line reason, the way existing entries do.
     Never allow-list a real word misspelt. Never blanket-allow a
     group.
3. Re-run the tools tier until the group has no finding left. If a
   finding can be neither fixed nor fairly allowed, stop on that one
   line and name it in your report.

Do not run the seat tier (it is the lead's paid step). Do not mark
any group gated by hand: gated.json changes only through the tool.

Done when: the tools tier passes for all four groups, `npm run
arabic`, `node --test tools/arabic*.test.mjs`, `node
tools/check-lines.mjs` and `node tools/pool.mjs ingest-check` pass
(two arabic tests already fail on the base, #69 vendored dictionary
and #589 "AI" wording, owned by another unit: name them, do not fix
them), and docs/verification/fix-arabic-held.txt lists every finding
with its verdict (fixed or allowed, and why).

In scope: org/client-arabic/**, the checkers' allow lists under
tools/lib/arabic*, the verification file. Out of scope: everything
else, LEDGER.md, HANDOVER.md, org/rival-gaps.

Branch: claude/fix-arabic-held, from
origin/claude/magical-wright-yhgtbn. Push there only; no pull
request. Time limit 90 minutes. Report: per group, findings before
and after, the lines changed, the allow-list entries added, spend
(expected USD 0).
