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
2. Take the pages in the order given, about 1,500 lines at a time. For
   each page ask: would an agent that obeys this page do something the
   owner refused, or skip something he asked for? Say it in your own
   words; examples, templates and tables count as much as text.
3. Mend the source at once by the higher rule: the smallest change that
   makes it true. A clash no rule settles goes to the lead, not mended.
4. After each stretch write a row in `docs/verification/page-reading/`
   `<unit>.md`: page, what it said, what it says, the rule. A page with
   no fault gets its name only.
5. Never use search instead of reading. Never sign a page you skimmed.

Some pages hold faults put there on purpose, worded unlike the rules and
spread over the list. You are not told where or how many. A stretch in
which one was missed is read again by someone else, so an honest "I did
not finish" is worth more than a signed list.

## Bounds

Sources only, never `pool/` or a generated page. No paid call, no
sub-session, no pull request. UAE only; British spelling; 80 characters.
Merge the lead's branch `claude/adoring-rubin-ijyjx6` before the last
push, then `bash tools/lead/regen.sh`, `npm run -s pool:chk`,
`node tools/check-lines.mjs`, `node tools/check-names.mjs`.

Report by `send_message` to session_013JoX2gufpA9B8Vif9hnGGA: pages read
whole, faults found and mended, clashes, what you did not finish.
