# Phase 2: a tier is a plan, and the price list is real

ROLE: WORKER

Branch `claude/p2-tiers`. Time limit 180 minutes. First merge
`origin/claude/p1-setup` and `origin/claude/p1-targets` (both are
finished; they change the recommendation's tiers).
`docs/briefs/p-common.md` binds you (how you work, checks, rules,
report). Report to the lead (the session named in your kickoff
message).

Read first: `docs/briefs/p-common.md` and what it names;
`LEDGER.md` 4k, 4o, 4bd, 4be;
`packages/marketing/src/marketing/services/plan-sizing.ts` and
`toolhost-recommend.ts`; the engine's plan sizing and expectation
(`packages/engine/src/marketing/`); the contract's cost table,
default mix and operator settings with their fixtures; the price
tables in `packages/media-gen/src/prices*.ts`;
`skills/account-manager/` (the playbook, template and example for
the agency's recommendation) and
`skills/managing-director/checklists/` for signing it.

## Why

In the first run with real models the account manager wrote three
tiers, and each named the most pieces its sum could hold: at
AED 3,000 a month, 22 short films and 596 pictures a week. The
figures were true to the product's price list and absurd as a
plan. Six reviewers and the managing director refused to show
them to a client and asked the operator to correct the list; the
document was never signed. Two things were wrong. The price list
prices a piece at the raw cost of one generation times a
multiplier, which for a picture is a few fils. And a tier was
allowed to state a ceiling where a client needs a plan.

## Goal

A tier of a recommendation states a publishing plan a client can
read and an agency can deliver, and the cost of a piece in the
product is what a finished piece of the stated craft really costs
to make.

## Decisions already made

1. **A tier's pieces are a plan.** For each platform the tier
   uses: the kinds of piece and how many a week, each with its
   reason in one line (what the plan is for), chosen by the
   account manager from the assessments and, where they exist,
   the leaders' rhythm and the targets. The sizing is only the
   upper bound it must stay within.
2. **A rhythm no account keeps is refused.** A table of data
   holds, for each platform and kind, the most pieces a week a
   business account plausibly publishes (the worker fills it from
   the packs and the research notes, each row with its source and
   marked as judgement where it is); a tier above it is refused
   with the row named. A tier that holds no publishing action
   names no pieces, and says in one line what its sum buys.
3. **The cost of a finished piece.** The cost table gains, for
   each kind, a grade of craft (`single-picture`, `carousel`,
   `film-one-shot`, `film-multi-shot`, and what the roster's
   generation plan can express) and its parts, each a row with
   its source and date: generation (from the adapters' own price
   tables, at the attempts the rules allow), finishing (machine
   time, as a setting until measured), sound, the agents' own
   model cost for the piece (as a setting until measured from run
   records), and review. A part with no source is a setting the
   operator must enter, never a guess; the table refuses to size
   when a part is missing or stale and says which.
4. **The multiplier stays an operator setting** and is not
   changed here. How the agency charges for work that makes no
   piece (counting set up, search work, a claims sheet) is the
   owner's decision and is not built here: the recommendation
   says in one line that such work is priced by the operator's
   price screen, and the tier's sum is not forced to equal pieces.
5. **Carousels** have a cost row like every other kind (the first
   run found none).
6. **Proof, scripted**: a tier at the ceiling is refused; a tier
   with a plan passes; a tier with no publishing action and no
   pieces passes; sizing with a missing part of the cost is "not
   available" with the part named; the pilot's no-budget walk
   uses a plan.

## Then report, do not build

What the first real figures should be measured from (which run
records give the agents' cost of a piece, which records the
machine time), so that the settings of decision 3 can be replaced
by measurements.

## Out of scope

The multiplier; a price for work that makes no piece; the
adapters' price tables themselves; `HANDOVER.md`, `LEDGER.md`.
