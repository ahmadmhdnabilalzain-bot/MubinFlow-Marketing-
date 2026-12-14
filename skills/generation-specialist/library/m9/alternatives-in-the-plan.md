# Alternatives rejected: how the generation plan records them

Verified: 2026-12-14

When you need X, read from the line of Y:
- Write the rejected routes into a plan: "Rule" and "The block".
- Review a plan someone else wrote: "Review".
- Which alternatives to list for which brief: "## Choosing".

## What it is

`templates/generation-plan.md` holds one model per asset and the risks.
It has no place for the model that was not chosen. A reader asks why
not the cheaper, or the newer, or the one the client named. A plan that
cannot say loses the argument and the cost. This block fills the gap
(map topic T68); the plan keeps its layout and the block sits under
each asset or once for the whole plan.

## Rule

Rule: for each asset list the two nearest routes not taken, each with
one checkable fact against it, and say whether a test was run.
Start: choose from the model families, the hosted route against the
open route, generate against composite against shoot
(`playbooks/composite-or-generate.md`); the fact is a price, a limit,
a licence line, a test score or a date (`release-watch.md`).
Depart when: only one route exists (a client-named model with no other
fit); say so and stop.
Trap: "rejected as lower quality" with no test; run one cheap attempt or
mark "not tried". Trap: a rejected model that is shut down on a stated
day; put the date; a live alternative may be needed later.

## The block

    Asset <id>. Chosen: <model, host> because <fact>.
    Rejected 1: <model or route>. Why: <fact>. Tried: yes (<score>) / no.
    Rejected 2: <model or route>. Why: <fact>. Tried: yes / no.
    Reopen when: <price, date, licence or test that would change it>.

## Worked example (invented): a 6 s pour for Hazm Tea House

Chosen: hosted HappyWan at 1080p because the 6 s clip costs USD 1.20 at
USD 0.20 a second on the price read today, inside a USD 2 cap.
Rejected 1: open Wan on a rented GPU. Why: a 6 s clip at one attempt does
not repay the cold start and the setup (the open-models file's cost per
accepted clip formula adds a share of both). Tried: no.
Rejected 2: composite a real pour on a green screen. Why: no shoot day
before the Ramadan post date. Tried: no.
Reopen when: the programme grows past 40 clips or a shoot day is booked.

## Review

- Every asset has Chosen, two Rejected, Reopen.
- Each Why is a fact with its date; "cheaper" has both prices beside it.
- A Rejected route on the shutdown list is marked with its date.
- Tried: no rows are fewer than half of all rejected rows; or the plan
  says why not.

## Choosing

- Fits every plan with a paid run: the block is short and cuts review.
- Fits a series: one block for the series model, one for each look.
- Does not fit a plan with a client-fixed model and a fixed route; one
  line says so.
- Near alternative: a long options memo: not for a paid run under a
  cap; the block is read, the memo is not.
