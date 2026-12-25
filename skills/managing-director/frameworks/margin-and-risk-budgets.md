# Margin from conflicting records, and risk money under a hard budget

Verified: 2026-12-13

Use when two records of the same work disagree, or when more
mitigations are wanted than the budget pays for. When you need X, read
from: margin from conflicting time records, section 1; a risk portfolio
under a budget, section 2.

## 1. Margin when the time records disagree

Typical sources for one account and one month: the timesheet (hours
worked), the project tool (hours booked to tasks), payroll (cost per
hour) and the AI usage bill. Delivery margin is fees minus the cost of
the people and agents who worked on the account, over fees
([agency economics](agency-economics.md)).

1. Cost the work from the record nearest to the hours actually worked:
   the timesheet. The project tool shows scoped work only; the gap is
   unscoped work or booking errors, not a saving.
2. Compute both margins and show them side by side: timesheet hours and
   project-tool hours, each x blended hourly cost, plus the AI bill.
3. Report the lower margin as the figure and the higher as the best
   case. Mark it "provisional" while the gap is over 20% of timesheet
   hours [judgment].
4. Name the person who reconciles (the Operations Manager), the record
   that will hold the answer, and the date. Ask first whether the data is
   right (cut-off, wrong client, missing bookings) before looking at
   price, scope or quality.
5. Change nothing in price or scope on one month. Act when the margin is
   red on the account two months running.

Worked case (fictional): Al Rawda, fee F (no price set, 5ca); timesheet 140 h,
project tool 105 h, AED 120 an hour, AI bill AED 3,100. Timesheet:
16,800 + 3,100 = 19,900, margin (F - 19,900) / F. Project tool: 12,600 + 3,100 =
15,700, margin (F - 15,700) / F. Report the timesheet's margin provisional (35
hours, 25% of
timesheet hours, unreconciled); the tool's is the best case. Next step:
Operations
reconciles the 35 hours by Thursday, in the account's time export; any
unscoped work goes to the Account Manager for a new order.

## 2. A risk portfolio under a hard budget

1. List each risk with a probability for the year and an impact in AED.
   Expected loss = probability x impact. Mark inputs as estimates.
2. For each mitigation write its cost and how much of the expected loss
   it removes (effect, as a share).
3. Value = expected loss x effect. Rank by value per AED of cost.
4. Take first what law or the agency's rules force (data protection,
   licences, anything that stops the agency trading). These are not
   ranked; they are taken first (a new paid service needs the owner).
5. Fill the rest of the budget down the ranking. Do not part-fund a
   mitigation that works only whole. Leave a reserve of 10% for the
   unexpected [judgment].
6. Show what is left unmitigated and who accepts it: you, on the record.

Worked case (fictional, AED 60,000): five risks, six mitigations.
Data breach (forced): cost 12,000, taken. Platform ban: loss 150,000 at
20% = 30,000 expected; backup account steps cost 9,000, effect 60%:
value 18,000, ratio 2.0. Key person leaves: loss 120,000 at 25% =
30,000; cover plan 20,000, effect 50%: value 15,000, ratio 0.75.
Concentration: loss 200,000 at 10% = 20,000; reduction plan 18,000,
effect 40%: value 8,000, ratio 0.44. Taken: 12,000 + 9,000 + 20,000 =
41,000, leaving 19,000; after the 6,000 reserve 13,000 remains, short
of the 18,000 for concentration. It is left unfunded and you accept it
in writing, with a review in six months. Next step: the accepted-risk
line is filed by the end of the month.

## 3. A target the budget cannot reach, and a lost source

When a profit target needs more than the margin gives:
1. Put target and result on one base; never join a corrected base to a
   run-rate.
2. A saving is not margin: a cash or cost-line saving sits beside the
   profit gap and comes off it only as a decided, dated action.
3. Time cash by each payee's own terms (media on the supplier's dates).
4. If the price rule cannot reach the target, show the gap, leave the
   price, and choose scope or cost actions yourself; record them.
5. A lost source is gross profit over its full annual flow, beside agency
   profit (`scripts/agency-sums.mjs source-loss`).
Worked case: see [agency economics](agency-economics.md), "Targets,
savings and a lost source".

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

Verified: 2026-12-14. Tolerating risk against a stated appetite, and
reporting each risk with its indicator, follows [S15502]; the numbers
and thresholds are house rules [judgment].

- Two records disagree on one month. Method: Section 1, timesheet as the
  figure. Why: The nearest record to hours worked.
- Many mitigations, one budget. Method: Section 2, value per AED. Why: Spends
  where loss falls most per AED.
- A mitigation works only whole. Method: Fund whole or not at all. Why: Half a
  backup protects nothing.
- The law forces the control. Method: Buy it first, outside the ranking. Why:
  It is not optional.
- Target out of reach on price. Method: Section 3, show the gap. Why: Hiding
  it moves the loss.

## Traps

- Expected loss from a guess dressed as a number: mark each input as
  an estimate and re-score after each incident.
- Ranking by cost alone: a cheap mitigation of a small risk wins.
- Counting one mitigation twice on two risks it covers; credit it once.
- Spending the reserve in month one; it is for the unforeseen.
- A one-month margin used to change price. Act only after two red
  months on the same account (section 1, step 5).
- An accepted risk with no named person, no date and no review.
