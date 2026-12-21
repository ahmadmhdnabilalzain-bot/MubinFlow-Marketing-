ROLE: WORKER

# W-CAP-BUILD: make a built technique reachable from a client order

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
Your unit (rows and techniques) is in your kickoff message. The rows
are in org/rival-gaps/*.json; read only yours.

## The rule (owner, LEDGER 4vy, quoted)

"there is no single design of a website ... that Horizon X can do and
we can't ... The same applies to the social media content ... the
code builds is always first ... and then only once you're done and
everything is merged and green, that's when you actually start doing
judgment."

A row closes only when (1) the technique is built with passing tests
and a live proof, (2) a real client order reaches it (the order's
steps call it, the maker can ask for it, and the output shows it),
and (3) the row's aspect is the technique, not the look.

## Work

1. Build what is missing: an adapter, an order step, a catalogue
   entry or a seam, so the maker of a real order can call the
   technique with props the maker can give. The knowledge the maker
   reads reaches it only through the door (system text): add or
   change catalogue text through `node tools/pool.mjs ingest <file>
   --service <id> --segment <seg>`, never by hand.
2. Tests for every changed function; a test that fails when the
   order cannot reach the technique.
3. Live proof: one real order through the coded flow (order,
   lifecycle, step loop, flow tools; never a hand-made brief, 4lc)
   that uses the technique. Maker calls are allowed; a judged run
   (a seat or judge scoring the look) is not part of your unit.
   File the commands and output in docs/verification/<unit>.txt.
4. Close the rows that now meet all three conditions: status
   `closed-with-proof`, `proof` the verification file. Run
   `node tools/rival-gaps-index.mjs` after.

Rules: UAE only (4fq). British spelling. No claim of compliance. No
rival names or looks in the product. The UI bans (tools/lib/ui-bans*)
are never weakened to let a block through. Page runtime cap 450 KB
gzip. Arabic shown to clients only from a gated group (4me).

Done when the rows close or are reported with the condition each
fails, the touched suites pass, and `node tools/check-lines.mjs`,
`node tools/build-pool.mjs --check` and `node tools/pool.mjs
ingest-check` pass. Record your model spend.

Never LEDGER.md, HANDOVER.md, docs/briefs. No sub-sessions. Branch
`claude/cap-<unit>` (in your kickoff); merge
origin/claude/magical-wright-yhgtbn first and before you push; push
there only; no pull request. Time limit 150 minutes. Report to
session_01MHFn2qZfGw49HcEZ9PSRiG with send_message: rows closed,
rows left with the failing condition, tests, spend.
