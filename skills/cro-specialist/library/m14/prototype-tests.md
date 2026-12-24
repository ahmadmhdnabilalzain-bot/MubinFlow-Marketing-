# Testing in Figma and with unmoderated tools before you build

Verified: 2026-12-14; Figma's and Lyssna's help pages re-read that day
[S11308][S11309]: playing a prototype is on all plans, with Preview in
the editor and Present in a separate tab, and the design must sit inside
a frame; Lyssna lists test types from preference tests to prototype
tasks, with test logic and device targeting. Not read: plan prices and
panel sizes. Read when a page or flow does not exist yet,
when traffic is too thin for a live test, or when a redesign is
costly to build and a wrong guess would cost weeks. Tests of live
pages sit in the other files; this is the pre-build test.

## What the tools are

Figma prototypes replicate interaction so a design can be tested
before development; playing a prototype is available on all plans
[S11308]. Maze and Lyssna run unmoderated tests on prototypes:
Lyssna lists test types from preference tests to prototype tasks and
gives test logic and device targeting [S11309]; Maze's guide
advises a clear task per scenario, task-based or exploratory
tests, recruiting the real audience and an unmoderated link
[S11307]. We connect to no design tool (4ti): the client's designer
builds any prototype and our runs open the link given. A paid plan needs
the owner. We use no panel, recruit no one and hold no calls: the free
route is blind `task-visitor` runs on the prototype link.

## Method (rule)

1. Decide the question: can they complete the task, where do they
   look first, which of two layouts is clearer.
2. Build only the screens the task needs; fake nothing the user
   must read. Use the real copy in the languages the client chose and
   real prices.
3. Write the scenario as a story, one task each: "You need a
   cleaning appointment on Saturday; book it" beats "find the
   booking button" [S11307].
4. Plan 5 blind `task-visitor` runs a round; a model run is a lead
   until a second source agrees, never a number [judgment].
5. Measures: task success, time, first click, wrong paths, and one
   question on what they expected. A success count from a few runs is
   a direction, not a percentage to quote; give the count.
6. Arabic, where chosen: build the right-to-left prototype as its own
   file; do not
   mirror by flipping. Run it in Arabic at phone width.
7. Report: a ranked list of problems with the evidence and the fix,
   not an average score.

## Traps and when to depart

Trap: testing the prototype's gaps (a link that goes nowhere) as
user failure; leading tasks that name the button; a prototype
that looks finished so participants praise it. Depart when the
question is about price or demand: a prototype cannot answer that;
use an offer test on a live page or a pre-sale.

## Choosing

- New booking flow, no traffic. Fits: Figma prototype and 6
  `task-visitor` tasks. Does not fit: a live A/B test.
  Near alternative: a first-click test: only checks the first step.
- Menu relabelling for a logistics site. Fits: a tree test. Does not
  fit: a full prototype. Near alternative: a card sort: for
  grouping, not finding.
- Shop with 50,000 visits and a checkout idea. Fits: build and test
  live. Does not fit: a prototype only. Near alternative: both: a
  prototype to remove the worst options, then the live test.
