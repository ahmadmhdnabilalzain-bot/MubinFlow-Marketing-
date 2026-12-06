# Brief: stage 2, unit E2: fixes after the review of the workflow rules

ROLE: WORKER

Branch: `claude/s2-e` (continue on it). Lead: the session that started
you. Time limit: 60 minutes. Open no pull request.

## Goal

An independent reviewer attacked unit E and judged it sound after a
must list. The core rules held; the gaps are inputs that fail open,
one dead end, one hole between agents and people, and tests that do
not bite. Close each item below, test first, each with a test that
fails without the fix.

Before you start: `git fetch origin claude/zen-fermi-i987q2 && git
merge --no-edit FETCH_HEAD`. The contract package there now holds all
53 artifact schemas, and `MARKETING_LIFECYCLE[id].release` (a
boolean: this kind of document has a `Release` line and may be
released) arrives on that branch shortly: do items 1 to 9 first, then
merge again for item 10. If it is not there when you reach item 10,
say so and stop on that item only.

## Must

1. `marketingDecideAction` validates its request before any rule: an
   amount that is not the contract's `Money`, a level that is not 0,
   1 or 2, flags that are not a list of `MarketingNeverId`, a missing
   `today`. Refusal code `invalid-request`. It never throws.
2. A class whose cell is `standing`, whose kind is `paid`, and whose
   record carries a cap: an absent amount is refused.
3. `marketingApplyMove` validates the move before any rule (a schema
   per move kind: names, roles and proof non-empty, verdict one of
   the three, level 0 to 2, dates real ISO dates, no unknown key).
   Refusal code `invalid-move`. After that validation, an accepted
   move always yields an envelope that parses: keep the proof, and
   make its generator produce invalid payloads too.
4. No date in a move is before any earlier step: reviews, sign-off,
   approval, client approval, and the client approval carried by the
   release itself. Tests for each, not only the sign-off.
5. A release is made by a person: `by` that is an agent id is
   refused (`not-a-person`).
6. Versions: when an artifact's lifecycle row has `needsV2`, and its
   current version is 1 and signed off, and the version-2 needs are
   met, `marketingNextSteps` proposes `start` with `version: 2`
   (steps carry a version). The reviewer's case must open the
   roadmap: client brief released and client-approved, access
   checklist signed off, measurement plan v1 signed off, strategy
   released and client-approved, budget allocation signed off,
   dossier signed off.
7. `requiredReviewers`: when the facts omit it, every catalogue
   reviewer is required; when given, it must be a subset of the
   catalogue's reviewers (else `invalid-move`). `marketingNextSteps`
   takes the same fact and agrees with `marketingApplyMove`.
8. A release that names a standing release: the facts must carry the
   record (`MarketingStandingRelease`); it is refused unless the
   record's id is the one named, its client is the envelope's, its
   status is `active`, `today` is within its dates and its level is
   not above the move's level. Only then does `unless-standing` drop
   the client approval.
9. `marketingCanStart` and `marketingNextSteps` use, for each
   artifact, the latest version that is not superseded, whatever the
   order of `have`; document moves come out in the order of
   `MARKETING_ORDER`.
10. `release` is refused (`not-releasable`) for an artifact whose
    lifecycle row has `release: false`; `marketingNextSteps` proposes
    `release` by `person` for a signed-off document (client-approved
    where the row asks) whose row has `release: true`, and treats a
    signed-off document with `release: false` as finished.

Decided, not to change: whether a strategy is major stays a fact the
host passes. State in the JSDoc of `marketingApplyMove` that the host
must store it once with the document and pass the same value for
every move, and export a helper `marketingFactsAgree` only if you
find a cheap way to detect a change (an approval present with
`major: false`); otherwise leave it.

## Tests that must bite

- Every class of the policy x every level x its owner: the decision
  equals the class's cell (alone, or standing with a fitting record,
  or a person). The reviewer made level 0 read the level-1 column and
  all tests passed: this test must fail on that change.
- A level-2 record used at a level-1 client is refused.
- The property test of releases must reach the `standing` basis:
  bias its generator so that a fitting record is built for a share
  of the runs, and assert that the share is not zero.
- A no-signer document that is already released or superseded cannot
  be released again.
- Codes: a malformed date gets `invalid-move`, not `date-in-future`.

## Limits

`packages/engine/` and `pnpm-lock.yaml` only. If the contract lacks
something, report it. The rest as in the unit E brief.

## Checks

`pnpm install --frozen-lockfile`, `pnpm -r typecheck`, `pnpm -r test`,
`node tools/check-lines.mjs`, `npm run check`.

## Report

Send the lead a message, and repeat it as your final message:
`s2-e2: pushed <sha>`; each check's result and test counts; per item
1 to 10 and per test: done, or not done and why; the refusal codes
now; deviated and why. End commit messages with:

```
Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01CnH9wovZJdPmdViWVeyKpU
```
