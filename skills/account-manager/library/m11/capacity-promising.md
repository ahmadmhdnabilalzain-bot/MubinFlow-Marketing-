# Promising with the Project Manager: utilisation-aware dates

Use when a client asks "can you do it by Thursday" and the answer
depends on the team's load. Not for who owns what between you and the
Project Manager (see
[working with the PM](../../frameworks/working-with-pm.md)).

Decision rule: never promise from a plan alone. Promise from the plan,
the load on the people named, and a buffer for the client's own delay.

Map: three checks from "Three checks"; the buffer from "Buffer"; the
script from "Run it"; choice from "Choosing".

## Three checks

1. Hours: the work's estimate, in hours, per person, from the Project
   Manager. Not days.
2. Load: hours already booked for the same people in the same window
   as a share of their available hours. Above about 85 per cent booked
   there is no slack for a revision [judgment].
3. Dependencies: what the client owes (copy, approval, access) and
   by when. A client dependency moves the date; say so in writing.

## Buffer

Starting point: add 20 per cent to hours for work with a client
approval round, 10 per cent for repeat work [judgment]. When to
depart: a first job for a client, a job that needs Arabic review or
regulated sign-off, or a Ramadan or Eid week with shorter hours
(check the UAE calendar in [UAE considerations](../../uae.md)): add
more and say why.
Trap: padding a promise and then telling the client the padded date
is the estimate.

## What to say

- A date with its conditions: "Thursday 5 pm if copy arrives by
  Monday noon and approval by Wednesday noon."
- A choice if the load is high: a smaller scope this week, or the full
  scope on a later date. Never both promised.
- A no is a date: "not this week; the first free slot is the 9th."

## Run it

`node skills/account-manager/scripts/capacity-check.mjs` takes the
hours needed, the people's available and booked hours, a buffer and the
client's due days, and says whether the date can be promised and with
what condition.

## Choosing

- Promise the date: fits booked load under about 85 per cent and the
  client's dependencies dated; does not fit a first job.
- Offer a smaller scope: fits a fixed date that the client cannot
  move; does not fit a client who values the full scope.
- Offer a later date: fits a full scope with a flexible date.
- Refuse: fits load over 100 per cent with no one to add; the
  Operations Manager decides on adding resources, not you.

## Failure modes

- A date promised in a hallway before the plan. Detect: the Project
  Manager learns it from the client.
- The same person booked on three promises. Detect: the script shows
  over 100 per cent.
