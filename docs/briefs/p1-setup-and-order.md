# Phase 1: the set-up is the client's only part, and the order after it

ROLE: WORKER

Branch `claude/p1-setup`, made from the lead branch after
`claude/s4-as1` is merged into it (your kickoff message says when).
Time limit 150 minutes. `docs/briefs/p-common.md` binds you (how
you work, checks, rules, report). Report to the lead (the session
named in your kickoff message).

Read first: `docs/briefs/p-common.md` and what it names;
`LEDGER.md` 4at, 4az, 4ba; `docs/history/chat-owner-*` records 45 and 49;
`docs/briefs/s4-nb-a-client-with-no-budget-yet.md` and your own
answers to its decisions 7 and 8; `org/lifecycle/*.json`;
`org/product.json` (the client's screens);
`packages/engine/src/marketing/conditions.ts`;
`packages/marketing/src/marketing/services/queue-document.ts`;
`skills/client-onboarding/` (its playbooks for the brief).

## Why

The owner's design (`LEDGER.md` 4az, 4bd): a client signs up and
sets up once (platforms ticked, kinds of content or "the experts
decide", two budgets, access for each platform, who answers
comments), and from then on the agency works. Today a client brief
cannot start without a proposal document, which a self-serve
client never has; the strategy starts before the client has chosen
what to buy; and the client's choice of a tier changes nothing.

## Goal

A self-serve client's path runs: set-up, client brief from the
intake and the set-up, nine assessments and the research dossier,
the recommendation, the client's choice, and only then the
measurement plan and the strategy, with the choice written as the
budget.

## Decisions already made

1. **How the client came.** The profile says `cameBy`:
   `self-serve` or `proposal`. A client fact `came-by-proposal`
   follows from it. The client brief needs the proposal only when
   that fact holds; otherwise it starts once the intake is stored
   and the set-up is whole (the profile, the content choice and
   the settings exist; a budget may be absent). The onboarding
   pack says what the brief is built from in each case; change
   only the lines, the template and the example this forces, and
   validate the pack.
2. **A budget entered at set-up shapes the tiers.** Where the
   client has entered budgets, the recommendation's `standard`
   tier carries exactly those two sums, `lean` is below and
   `ambitious` above; the host refuses a recommendation that
   breaks this. Where none is entered, the tiers are free, as
   today.
3. **The choice writes the budget.** When the client chooses a
   tier, the period budget is written from that tier's two sums in
   the same move as the choice, entered by the client, and the
   stored scope is worked out again by the engine's rule. A choice
   of `none` writes nothing and the walk stops with a line that
   says the client chose to buy nothing. Choosing the tier that
   equals an entered budget changes nothing and says so.
4. **What waits for the choice.** The measurement plan and the
   marketing strategy each need the recommendation signed off and
   chosen. The research dossier and the access checklist do not.
   Every walk in the tests follows the new order; where a test's
   scripted client came by a proposal with no recommendation
   before, give it the stage rather than an exception.
5. **The plan's closure** (what may be worked before the plan is
   approved) holds the whole new path. Prove with the scripted
   walk for a self-serve client: no proposal anywhere, no budget
   at the start, the choice of `standard`, the budget and scope
   written, then the measurement plan and the strategy start.
6. **The pilot**: a decisions file with no `documents` works for a
   self-serve client; the page shows the choice and the budget it
   wrote.

## Out of scope

The set-up screens themselves (another unit builds the client's
application); the rule by which silence approves a piece (another
unit); targets (`claude/p1-targets`); `HANDOVER.md`, `LEDGER.md`.
