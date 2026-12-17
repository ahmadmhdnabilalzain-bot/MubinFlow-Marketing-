ROLE: WORKER

# w-council-refill: the council refills instead of refusing

Report to the lead: session_013JoX2eddMELLGbc2YcgGe7 (send_message).
Branch from `claude/keen-hawking-l3f8cw`; push only to the branch in
your start message. No pull request. Time limit: 2 hours.

Read LEDGER 4lc, 4kg, 4fq, 4kl, 4mk, 4mm first. Every rule you add
has a test that fails when the rule breaks: plant the fault, record
the failure, remove it, see it pass. Lines at most 80 chars, files
about 300 lines, functions about 30. British spelling, UAE only, no
client names. Exports in packages start with marketing/Marketing/
MARKETING_.

## What went wrong (live, today)

The lead's family council run (`lab/lead-family-council/run/run.json`,
Neon, USD 1.31) was refused with "the backed drafts cannot make five
that are totally different". Each seat drafts
`MARKETING_COUNCIL_DRAFTS_MAX` = 2, so there were 6 drafts. The judge
of distinctness named three drafts sharing one hero mechanism (an
eight-part assembly for the eight sectors) and one draft whose scope
did not hold for the family. After the bans fewer than five were left,
and `distinctFive` in
`packages/marketing/src/marketing/services/council-run.ts` stops at
once. Nothing asks the seats for replacements.

## Goal

When the bans leave fewer than five, the council runs a refill draft
round instead of refusing:

1. Ask only the seats needed for replacement drafts (as few calls as
   possible, one concept each where enough), with the judge's `why`
   text and the banned drafts' central ideas given as "do not reuse
   this mechanism, scene or belief". The same fixed-fact checks as
   round 2 (`draftProblems`, dealt statements and screens) apply. A
   statement or screen deal must still keep the rule "no screen in
   more than two of the five".
2. Refills are ranked after the backed drafts (they had no review
   round): put them at the end of `ranked`, in drafter order.
3. At most 2 refill rounds per run, then the existing refusal. Record
   every refill in `run.json` (a `refills` list: round, asked seats,
   draft ids, the avoid text) so the owner can see it happened.
4. The brainstorm and draft prompts in `council-prompts.ts` add one
   line: for a family, the family's count of sectors is a fact for
   the page, not a picture to build the hero on; a concept whose hero
   is an N-part object standing for the N sectors shares its idea
   with any other that does the same. Keep the wording plain.

Tests (vitest, in `packages/marketing/tests/marketing/`): a fake
council where round 2 gives 6 drafts and the judge bans 2 must end
with five after one refill; a judge that keeps banning must end in
the refusal after 2 refills; a refill draft that breaks a fixed fact
is dropped. Plant each fault (refill skipped, cap removed, check
skipped) and see the test fail.

## Out of scope

Seat roster and models (`org/runtime.json`), Gemini caching or
thinking settings (w-gemini-cache owns `gemini-session.ts`,
`gemini-review.ts` and `org/gemini-limits.json`), prices, the
blind bench, pictures. No change to the contract other than an
optional `refills` field on the run record, if it lives there.

## Live proof

No paid call from you. When your tests pass, push and message the
lead with the commit; the lead re-runs the family council (Neon,
cap USD 1.50) from `lab/lead-family-council/` and files the result.

## Checks

`npx vitest run` in packages/marketing and packages/contract,
`NODE_OPTIONS=--max-old-space-size=6144 npx tsc --noEmit -p .` in
each package changed, `node --test tools/*.test.mjs`,
`npm run -s check:a`, `npm run -s gen:check`,
`node tools/check-lines.mjs` (read its output; do not pipe it to
tail). Report: commit, what changed, test counts, planted faults.
