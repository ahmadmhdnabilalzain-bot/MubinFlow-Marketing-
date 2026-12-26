ROLE: WORKER

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

# W-RULE-HUNT: from each rule to every page, by meaning

The line audit read every pool file whole, and still passed pages that
offer what the owner refused: a page whose own reading note says "Offers
liquid, retro and electric backdrops behind words" was marked with 0
faults, while his rule is that code never makes a picture. Reading file by
file did not hold each page against each rule. This unit goes the other
way: one rule at a time, the whole pool, by meaning.

You are given ONE family of rules (in the message that started you).

Read `docs/briefs/attachments/lean-rules.md` first (token use).

## Steps

1. List your family's rules whole: `org/owner-noes/*.json`, the answers in
   `org/settled/*.json` and `org/settled/README.md`, and the cards in
   `org/ledger-scope.json` (`card`, `more`) that belong to it. File the
   list in `docs/verification/rule-hunt/<family>.md`. No other source of
   rules; where two rules clash, stop on that one and tell the lead.
2. For each rule write, before looking, the ways a page could break it
   without using its words (offer a tool, show an example, name a default,
   give a starter, praise a study, set a number, ask for an account).
3. Candidates, three nets, all of them: the one-line reading note of every
   file in `docs/verification/line-audit/*.tsv` (last column; read them all
   for your family, do not only search them); word searches from step 2;
   tables, indexes, templates, evals and exam answers, code comments and
   generated pages, which readers skim.
4. Open every candidate and read it whole. Judge the meaning: would an
   agent that follows this page break the rule? An example of the web may
   stay when the page says what we do instead.
5. Mend the source in `skills/`, `evals/`, `org/` or the generator, never
   the copy in `pool/`. Smallest change that ends the clash. Take out no
   study: say what we take from it and what we do not.
6. For each rule, a check that fails when a page offers it again: extend
   `tools/settled-lines.test.mjs` or the tool the rule names. Code finds
   candidates; it never drops work on a word alone.
7. Prove the hunt: plant five breaks, worded without the rule's own words,
   in a scratch copy, give the copy to one fresh in-session reader (an
   agent inside your session, allowed here) with only this brief, and
   report how many were found. Under five of five, mend the method and
   repeat before you call the family done.

## Report

To the lead by `send_message` (session_013JoX2gufpA9B8Vif9hnGGA): a first
note at 45 minutes with the clashes found so far; at the end: rules hunted,
pages opened, clashes found and mended (page, what it said, what it says
now), clashes for the lead, planted breaks found, what is not covered.
Never write "audited" or "no conflicts": write what was looked for.

## Limits

Push only to the branch your message names; no pull request; time 180
minutes. No paid calls, no new packages. Never loosen or skip a test.
Lines up to 80 characters, British spelling, no client names. Generated
files through `bash tools/lead/regen.sh` only. Merge
`origin/claude/adoring-rubin-ijyjx6` before each push. Checks:
`node tools/check-lines.mjs`, `node tools/check-names.mjs`,
`node tools/weak-tests.mjs`, `npm run -s pool:chk`, and the tests of what
you change with `node --import tsx --test`.
