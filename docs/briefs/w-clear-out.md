ROLE: WORKER

# W-CLEAR-OUT: what was replaced is deleted (5cx)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

The owner, 24 December 2026: "you add rules, but you don't remove the old
part that is not applicable anymore ... the old thing should be deleted
totally from the code ... I don't want it anywhere. There's no point of
keeping junk". Rule 5cx: whatever replaces something deletes it: the old rule,
its cards, code, tests, settings, guides, briefs and every mention.

Branch claude/w-clear-out, base claude/adoring-rubin-ijyjx6. Push there only,
no pull request. Part 1 is 90 minutes and deletes nothing.

## Part 1: the list, and stop for the lead's word

1. `org/ledger-supersedes.json` holds 128 replaced rules; 19 are replaced
   whole and still stand in `LEDGER.md`. For each row find by meaning what
   still serves the old rule: ledger text, cards, `org/`, packs, agent files,
   prompts, packages, tools, tests, settings, briefs, docs. Never go by one
   word: read the place.
2. Then what no rule names: code nothing calls, settings nothing reads, tests
   of removed things, briefs of finished or dropped units, guides nobody is
   handed, two copies of one thing, `lab/` (1.2 GB) and `jobs/` (362 MB).
3. One table a subject in `docs/verification/clear-out/`: what, where, size,
   replaced by, proof that nothing uses it (callers, imports, the run that
   still passes without it), and `delete`, `mend` or `ask`. No sentence in
   it describes a weakness of the product: the repository is public.
4. Known first rows: the forced Inter pair (5cu, unit w-site-font-choice), a
   second picture maker for websites (5cv, w-site-one-picture-maker), staged
   interview questions (5by, 5cw, w-open-talk), template families
   (`docs/briefs/w-families-out.md`), publishing code for clients' sites (4qt).
   The units named delete their own; list what they would miss. The old
   pool goes subject by subject once the clean pool's subject is confirmed.

Never on the list without `ask`: spend records, the owner's own words and
files, the chat record, studies that were paid for, clients' material, the
competitor's study, licences, done records of joined units, anything another
open branch builds on, and anything outside this repository. Git's own
history is not rewritten.

## Part 2: after the lead's word, area by area

Delete, run the checks and the journeys touched, one commit an area, so each
can be taken back alone. A test goes only with the thing it tests, never to
get green. The replaced ledger text leaves `LEDGER.md`; `removed.md` and the
supersedes file go too once no check needs them.

## The check that keeps it so

A replacement names what it deletes: the check fails while a named old part
still stands anywhere in the tree, and fails a new ledger entry that replaces
another and names nothing. Extend `tools/lib/ledger-supersedes.mjs`; write no
second one. A planted old part must turn it red.

Report: hash, the tables, sizes, what you would delete first, what needs `ask`.
