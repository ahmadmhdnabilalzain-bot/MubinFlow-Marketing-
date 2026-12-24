# Playbook: a marketing mix model engagement, brief to hand-in

Verified: 2026-12-14. Read when a client with several channels asks
where the next dirham should go. Method: [MMM in practice][mmm];
calibration: [experiments at scale][exp]. Hand-in: `mmm-readout`, a
document the client's finance lead can read.

## Brief (from the client, written)

1. The decision the model will change and the date it is due.
2. Outcome series and its definition (sales, qualified leads), with
   the source system and who owns it.
3. Channels and spend by week for at least the history the tool
   needs, from platform exports and invoices (not dashboards).
4. Known events: promotions, price changes, stock-outs, launches,
   tracking changes, Ramadan and Eid dates, with dates.
5. Past lift tests or geo tests, with results and sample sizes.
6. Who signs the data and who signs the result.

## Steps

1. Feasibility: rows, variables, history and outcome checked against
   [S11340] and [S11342]. Output: go, no-go, or "test first".
2. Data build: one table, one row per week, a data dictionary, and
   a tie-out of media spend to invoices within 2 per cent [judgment].
3. Ask the client's analyst for two fits: a Robyn run and a Meridian run
   (or one tool and a simple regression with the same controls); read them
   and compare the stories.
4. Calibrate with the lift tests; where none exist, say which channel
   needs one and write the test (see experiments at scale).
5. Out-of-sample check on the last 8 to 12 weeks; record the error.
6. Scenarios: current plan, shift of 10 per cent, shift of 20 per cent,
   with a range for each.
7. Write the readout; a second agent checks the numbers.

## Hand-in: `mmm-readout`

One page of answer (what to move, how much, expected range, what to
test next), then: data and its limits; the models and settings; the
checks; the ranges; the scenarios; the tests to run; what the model
cannot say. No single ROI per channel without its range.

## Quality gate

- [ ] The decision and date are stated; the answer addresses them.
- [ ] History and rows meet the tool guidance, or "test first" is
      the answer.
- [ ] Spend ties to invoices; the holiday table is the UAE one.
- [ ] Two fits agree on the sign of the main channels, or the
      disagreement is written down.
- [ ] Out-of-sample error is shown.
- [ ] Every channel with no test has a wide range and a planned test.
- [ ] Recommendations stay inside the spend range seen in the data.
- [ ] A second agent checked it; the client's finance lead has read
      the data section.
- [ ] No compliance or accuracy claim beyond the checks shown.

## Choosing

- Retailer, 3 years of weekly data, 9 channels. Fits: this playbook
  in full. Does not fit: a two-week "quick model". Near alternative:
  lift tests only: slower, per channel.
- Start-up, 8 months, 2 channels. Fits: a geo or holdout test plan.
  Does not fit: this playbook. Near alternative: platform lift
  studies: platform-graded, so cross-check with a holdout.

[mmm]: mmm-in-practice.md
[exp]: experiments-at-scale.md
