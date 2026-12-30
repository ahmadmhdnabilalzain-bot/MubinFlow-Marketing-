# Finished parts that are in no version yet

Branch from the lead's head. Your message names the branches to bring in.
Each was made after 25 December and never read by the lead.

For each, in the order given: read its commits; join it (`git merge`, or the
named commits); read every clash by meaning. The machinery of step 2 (talks,
held rows, clocks, stores) wins over an older making of the same thing; a
newer order in LEDGER.md wins over both. If step 2 already does what a
commit does, leave the commit out and say so with the place. If a branch
calls itself "NOT FOR JOINING", take only what its last commits say stands.

After each: typecheck of what it touches, its own tests, the package tests
round it, one scenario run that shows the thing working. Then the next.
Finish with the tests that read lists or the tree (`docs/briefs/next-lead/
2-proof.md` section 3) and `npm run check:a`.
