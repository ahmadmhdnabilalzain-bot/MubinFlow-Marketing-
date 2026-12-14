# Alternatives rejected: how the composite pass records them

Verified: 2026-12-14

When you need X, read from the line of Y:
- Write the rejected routes into a pass: "Rule" and "The block".
- Judge a pass someone else wrote: "Review".
- Which routes to list for which brief: "## Choosing".

## What it is

A composite pass names the route that was chosen. A reader six weeks
later, or a vendor, asks why not the other. A pass without the rejected
routes cannot be reviewed, and the same dispute returns. Add this
block to the pass (`templates/composite-pass.md` holds the rest).

## Rule

Rule: for every pass, list the two nearest routes you did not take, each
with the one fact that decided against it. The fact is a number, a limit,
a licence line or a client rule, not a taste.
Start: choose from the list "composite, regenerate, reshoot, do nothing"
(`playbooks/when-not-to-composite.md`), then the method inside the route
(key, roto, AI matte, clean plate, track, 3D).
Depart when: the pass has one route only because the client's file
forces it (say that and stop).
Trap: "rejected because worse"; it tells the reader nothing. Trap: a
rejected route that was never tried; say whether a test was run.

## The block

    Chosen: <route> because <fact>.
    Rejected 1: <route>. Why: <fact>. Tried: yes (<result>) / no.
    Rejected 2: <route>. Why: <fact>. Tried: yes / no.
    Reopen when: <what would change the choice> (a price, a date, a
    file, a client rule).

## Worked example (invented): a date-syrup bottle, Sidr Gate Foods

Chosen: AI matte plus hand clean-up, because the bottle has no
transparent label and the plate's edge test passed (a matte-quality
score of 8 of 10 on the six hard frames).
Rejected 1: keying. Why: the backdrop is a cream wall, not a screen;
spill on the amber glass cannot be taken out. Tried: yes (3 frames).
Rejected 2: regenerate the shot. Why: the label text and the cap
thread must be exact and the model changed both. Tried: yes (4 runs).
Reopen when: a green screen day is booked.

## Review

- Does every pass carry Chosen, two Rejected, Reopen? A missing line
  is a failed pass (`checklists/review-check.md`).
- Is each Why checkable? "Cheaper" must have a quote beside it.
- Did a Rejected route get tried where the test is cheap?

## Choosing

- Fits every composite pass; the two rejected routes are picked from the
  nearest in method.
- Fits a vendor brief: list what you rejected so the vendor does not
  propose it again.
- Does not fit a task with one possible route; say so in one line.
- Near alternative: a long options memo; not for a short job: the
  block is faster and is read.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Fusion is the node page inside DaVinci Resolve (node tree; merge, insert,
  mask, adjust, fine-tune animation), GPU accelerated, with FBX and Alembic
  import; the page lists Resolve free and Resolve Studio 21 at $295, a page
  price read today, quote it only as that [S16451].
- Natron: documentation for 2.5.0, CC BY-SA 4.0; only the cover page read
  today, the command-line options stay on their earlier read [S16453].
