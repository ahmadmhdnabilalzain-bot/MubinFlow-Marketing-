# Social team capacity and client enablement

Verified: 2026-12-14

No file in the pack says how much work a month of social is. This file
gives a capacity model, and a way to train a client's in-house team.

## When to use, and when not

Use when a client asks for more posts, when a new platform is proposed,
when a calendar slips and when a client team will take over part of the
work. Do not use it to bill: the costing analyst prices; this file
counts hours.

The hours model is for the client's own team. Ours is agent runs, the
queue and an honest new date; we hire no one.

## Method

Hours per week = sum over formats (count x hours per piece) + inbox
(messages x minutes per message) + reporting + planning + meetings.
Load = hours divided by the productive hours of the people on the
account. Productive hours per person per week are a [judgment]: start
at 30 of a 40-hour week and fix them from the client's timesheets.

Starting hours per piece [judgment], to replace with the client's own
timesheets after four weeks: static post 1.5; carousel 3; reel 5;
story set 1; live 6 with rehearsal; creator post 2 of management time.
Inbox: 3 minutes per message. Weekly report 2. Planning 2.

`scripts/capacity.mjs` does the sums and flags a load over 85 per cent
or a month with no slack.

## Rules: rule, start, depart, trap

1. **Count the hidden work.** Start: inbox, approvals, rework. Trap:
   counting only the posts.
2. **Keep 15 per cent slack.** Depart: never, for a launch month use
   20. Trap: a plan at 100 per cent that breaks on one late approval.
3. **Replace the guesses with timesheets** after four weeks.
4. **A new platform costs its full set-up.** Run the
   [new-platform test](../j2/new-platform-test.md) first.
5. **Say no with a number.** "This adds 11 hours a week" ends the
   argument.

## Client enablement

To train an in-house team: a one-page brand voice, the
[caption rules](../f3/caption-rules.md), a pre-publish checklist, a
sign-off path, a weekly report template, and an hour of review on their
first five posts. Hand over one platform at a time. The agent writes the
material; the client's own people deliver it.

## Choosing

- **Agency does all** fits a client with no content staff; it does not
  fit a client wanting fast, daily, on-site content.
- **Hybrid (client shoots, agency edits and plans)** fits retail and
  events; it needs a clear approval path.
- **Client-run with agency review** fits a mature team; it does not fit
  a regulated sector without a named approver.

State in the brief why the choice fits and why the nearest does not.

## Quality gate

Hours per format from timesheets or flagged as a guess; slack stated;
load under 85 per cent; hand-over material listed.

## Run here

`skills/social-media-manager/scripts/capacity.mjs --reel 2
--static 3 --messages 40` printed `{"total":20.5,"load":68,"flags":[]}`;
its test passes. The hours per piece are starting guesses, not data.
