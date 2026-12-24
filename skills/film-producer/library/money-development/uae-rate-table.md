# The UAE rate table: how to build and keep one

Advice only: not a service we sell (until talent signs up).

Verified: 2026-12-14. T21. The pack holds no UAE crew rate: none was
found in a primary source (see the `costing-analyst` pack, library/g5,
"UAE crew and permit rates", which reached the same finding). So this
file teaches how to build a dated table from quotes. It carries no
figure. [judgment]

## When to use, and when not

Use when a new client asks "what does a shoot day cost" or when two
quotes for the same job differ. Do not use to answer from memory; the
answer is the table's row, dated, or "ask two houses".

## The table

One row per role and per kind of unit. Columns:

| Role | Unit | AED | Day | OT | On-costs | Source | Date | Valid |

1. **Unit.** Day, half day, hour, item or week. A role may have
   several rows (kit included, kit excluded).
2. **Source.** A named supplier quote with its reference. A rate
   with no source is not entered.
3. **Date and validity.** A row older than its validity is greyed
   out and must be re-quoted before a client sees it.
4. **Day length and overtime.** Entered as quoted; a rate with a
   missing day length is incomplete.
5. **Range.** Keep every quote; show the lowest and highest, and use
   the higher for a first estimate (the field-work card rule in the
   `costing-analyst` pack) until a quote replaces it.

## Method: building it

1. List the roles on the cost report (see `budget-lines.md`).
2. Send the same crew list, day length and location to two houses.
   Ask for rates before and after their on-costs.
3. Enter both, with dates.
4. After each job, enter the actual paid rate as a third row.
5. Read the rows each quarter; discard what has expired.

## Rules

1. **Never from memory.** No figure enters a client document without
   a row.
2. **Same job rule.** Compare quotes only for the same scope, day
   length and kit; otherwise the difference is the scope.
3. **Gap rule.** A role with no row is marked "no UAE quote yet" and
   gets one before it is priced. A foreign rate is never a stand-in.
4. **Fee-stack rule.** A rate for a freelancer and a rate for a
   house's employee are different rows.
5. **Usage rule.** Talent usage fees are not crew rates. Their
   terms are in `talent-and-buyout-terms.md`.

## Trap

Averaging two quotes of different scope and calling it a market
rate. The table shows each quote, not an average.

## Choosing

- **Two-house quote** fits any first estimate. It does not fit a
  repeat job from one house, where a framework agreement is cheaper.
- **Framework rates from one house** fit a client with many small
  shoots. They do not fit a one-off, where a competing quote keeps
  the price honest.
- **Open tender to many houses** fits a large film. It does not fit a
  job of two days, because the time to compare costs more than the
  saving.
- **Phone tier with no crew** fits a brief with a small budget and no
  need for a crew rate; see `video-production/budgets-and-roles.md`.

## Worked example (invented)

Daleel Home Care asks for a one-day shoot. The producer sends the same
list (director of photography, sound, gaffer, runner, make-up) to two
houses, gets two dated quotes, enters both. House B is lower for camera
and higher for sound; the producer shows both and uses the higher row
in the first estimate, then replaces rows when the client picks a
house.

## Run here

Nothing was run. No outside price was read.
