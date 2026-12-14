# Playbook: a plan on live models, with the rejected routes recorded

Verified: 2026-12-14

Read for a plan that names models and spends credits: from the brief to
the hand-in, with the watch step, the gap check and the block of
rejected routes.

## Steps

1. Read the brief and the reserve. Name the assets
   (`playbooks/write-the-generation-plan.md`).
2. Watch: for each maker named, read its changelog page, fill the watch
   table (`release-watch.md`), and run `scripts/release-watch.mjs` on the
   pack folders the plan leans on. Replace any model that has ended or
   ends before the job does.
3. Choose the model for each asset (`playbooks/choose-the-model.md`). If
   the route has a gap, name the tool outside the route and the price
   on the day, and mark "needs the owner" (`tools-outside-the-route.md`).
4. If an open model is considered, read its licence first
   (`sd-flux-workflows.md`, `../open-generation/open-weights-licences.md`).
5. Write the block of rejected routes for each asset
   (`alternatives-in-the-plan.md`).
6. Estimate, total, compare to the reserve; confirm before paid.
7. Hand in the plan with the watch table dated and the block.

## Quality gate

- Every model string in the plan appears in the watch table with the
  day it was read; none is ended or ends before the job.
- Every tool outside the route has a named gap and a price dated today.
- Every open model has its licence line read, or the plan says hold.
- Every asset has two rejected routes with a checkable fact.
- Total at or under the reserve; paid steps confirmed.

## Worked example 1 (invented): Hazm Tea House, three pours

Brief: three 6 s pours, 1080p, a Ramadan post in nine days, reserve
USD 6. Watch: the Gemini and Higgsfield pages read; the HappyWan row
holds; no end date in the job window. Gap check: none; no tool outside
the route. Plan: three assets at USD 1.20 each, total USD 3.60 against
USD 6. Rejected: open Wan (cold start, no break-even); a real pour
(no shoot day). Accepted at the first confirm.

## Worked example 2 (invented): Qasr Al Ward Perfumes, 60 clips

This run changes route.

Brief: sixty 5 s bottle-and-mist clips over six weeks, reserve USD 80.
Watch: the planned model's cost is fine, but the changelog row shows the
Gemini model string the plan used routes to another model from the day
the third week starts, at that model's rates. The plan moves to the
named replacement and recosts: USD 66 against USD 80. Gap check: the
mist look fails two tests on hosted models; the plan names a licensed
open model on a rented GPU. Licence read: revenue clause, hold until the
client's group revenue is confirmed; the run continues on the hosted
route at a lower look target and says so. Rejected: the open route
(licence hold); the first model (route change). Reopen when the
licence is confirmed.

## Rejected alternatives (for the playbook itself)

- Watch only at the end: the plan is built on names that may be gone.
- A tool outside the route chosen before the gap is written.
- One options memo for the whole plan: the per-asset block is read.

## Choosing

Pick the depth of the watch step by the plan's spend:

- A plan that spends credits and names models: the full watch step
  and the gap check, always.
- A plan on one model, one asset, under the reserve: the watch step
  only; skip the outside-tool search.
- A plan with an outside tool or an open model: read its price and
  licence today and keep both dated.
- A plan older than a week at signing: re-run the watch step.
- Near alternative: trust last month's table. A model that ended or
  changed fields fails at submit, after the plan is signed.

## Decision rule

If the watch table shows a model ended or ending before the job, the
plan changes before it is signed, not after.
