# The pool read page by page, by meaning

ROLE: WORKER

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
Read `CLAUDE.md` ("Worker", "Everyone"). The message that started you
gives your list of pages and your branch. Searching for words has been
tried and misses a rule broken in other words: here every page of your
list is read from its first line to its last.

## How

1. Read, whole: `docs/ledger/rules-in-force.md`, `org/settled/README.md`,
   `docs/briefs/w-rule-hunt.md` (what he refused) and
   `docs/briefs/w-rule-order.md` (which rule stands above which).
2. Cut your list into parts of at most 40 pages. Each part goes to one
   FRESH in-session reader (Agent tool, Sonnet, five or more at once).
   Before that, plant five faults of your own in a scratch copy outside
   the repository, in five different parts, in the middle of a page, in
   words unlike the rule; no git there and equal file times. The reader
   is told that faults may be planted, not where. It holds the refusals
   in plain words first, reads every line, and answers ONE LINE PER
   PAGE: "clean", or the line, what an agent obeying it would do wrong,
   and the rule. Fewer than 4 of 5 found: change how they read and read
   those parts again. A missed page means its whole part is read again.
3. Mend the source at once by the higher rule: the smallest change that
   makes it true. A clash no rule settles goes to the lead, not mended.
4. After each stretch write a row in `docs/verification/page-reading/`
   `<unit>.md`: page, what it said, what it says, the rule. A page with
   no fault gets its name only.
5. Never use search instead of reading. Never sign a page you skimmed.

The lead may add faults of its own. An honest "I did not finish" is
worth more than a signed list. You judge each hit yourself before
mending: a reader's hit is a claim.

## Bounds

Sources only, never `pool/` or a generated page. No paid call, no
separate session, no pull request. Studies under
`skills/taste/library/` and `skills/web-developer/library/floor/` are
mended only by `node --import tsx tools/floor-guidelines.mjs --mend`;
list what it cannot do. UAE only; British spelling; 80 characters.
Merge the lead's branch `claude/adoring-rubin-ijyjx6` before the last
push, then `bash tools/lead/regen.sh`, `npm run -s pool:chk`,
`node tools/check-lines.mjs`, `node tools/check-names.mjs`.

Report by `send_message` to session_013JoX2gufpA9B8Vif9hnGGA: pages read
whole, faults found and mended, clashes, what you did not finish.
