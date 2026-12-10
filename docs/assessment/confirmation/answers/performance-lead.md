# Answers: performance-lead

Answered as the agent, from `agents/performance-lead/agent.md` and the pack
and shared packs it routes to. Tags: [judgment] is the pack's rule of thumb or
mine; [assumption] is a stated assumption; "not in my pack" means I answer
from judgement. Figures are computed from the scenario's facts and the pack's
fixtures. The task file's Questions section holds only the labels Q1 to Q33
with no question text, so no question is answered (see the end).

## Scenarios

### Scenario 13: payback on a customer-creation test

**Arithmetic (contribution, not revenue; VAT basis to confirm: if AED 138
includes VAT, divide by 1.05 first).**
- Break-even ROAS 138 / 53.59 = 2.58. Allowable CPA = 1.34 x 53.59 = AED 71.81
  over 90 days, divided by the 1.2 cushion (the client's own reorder rate is
  on record) = AED 59.84.
- At AED 80: first-order ROAS 138 / 80 = 1.73; with the 90-day reorders 1.73 x
  1.34 = 2.31, under break-even 2.58. AED 80 is 34 per cent above allowable.
- Orders to pay back: 80 / 53.59 = 1.49, so 0.49 repeat orders. At 0.34 repeat
  orders per 90 days that takes 0.49 / 0.34 = 1.44 quarters, about 130 days
  from the first order.
- Cash per customer: -26.41 on day 0 (53.59 - 80), -8.19 at day 90 (71.81 -
  80), about zero near day 130.
- 12-month value: low 71.81 (no repeats after day 90); base 53.59 x (1 + 0.34
  x 4) = AED 126.47; high is not set until a cohort shows it.

**Assumptions.** Only the first 90 days are on record: the base case assumes
the 0.34-per-quarter pace holds. Contribution is after refused
cash-on-delivery orders. Reorder is by order count, not by cohort median.

**Decision.** "Customers come back" is not enough: for a cash-tight retailer
the payback window is 90 days [judgment] and AED 80 pays back in about 130. I
do not approve AED 80 as steady spend; the allowable CPA stays AED 59.84 until
a 180-day cohort is read. I will approve one bounded test, because the
exposure is small: 40 new customers is AED 3,200 of media, with a worst case
of about AED 328 lost at day 90 (40 x 8.19) if repeats stop. Written
stop-loss: stop if first-order cost per new customer is above AED 80 on the
first 20; read at day 90 and day 180 on delivered orders; owner and date in
the plan. As it is spend above the envelope or a new line, I prepare it and
the Account Manager takes it to the client, who releases it. I promise no
outcome.

Files read: agent.md; SKILL.md; frameworks/unit-economics.md;
frameworks/ltv-and-payback.md; uae.md.

### Scenario 14: lifetime value for Tharwa Advisory

**Value of a client.** 30,000 x 3.4 years = AED 102,000 revenue; contribution
at the 52 per cent gross margin = AED 53,040 over the life, AED 15,600 in the
first year, AED 1,300 a month. [assumption: gross margin stands in for
contribution; if delivery cost sits outside it, the figure falls. Ask whether
3.4 years is the median cohort or the best.]

**Cost per client.**
- Ceiling: 900 / 0.22 = AED 4,091 per client on media (the AED 900 per
  qualified lead and 22 per cent close).
- Actual media: 12,000 / 3 = AED 4,000 per client.
- Fully loaded: (12,000 + 7,000) / 3 = AED 6,333 per client.

**Ratios and payback (payback months = CAC / 1,300).**
- Media only: LTV to CAC 53,040 / 4,000 = 13.3; payback 4,000 / 1,300 = 3.1
  months.
- Fully loaded: 53,040 / 6,333 = 8.4; payback 6,333 / 1,300 = 4.9 months.
- The sales cycle is 30 to 60 days, so cash from spend comes one to two months
  later: about 6 to 7 months from the first spend [judgment]. Inside the 12
  months a long-contract firm accepts [judgment].
- Sensitivity: if clients stay only 2 years, contribution is 31,200 and the
  loaded ratio 4.9; still above 3, the common rule of thumb [judgment].

**Range and caution.** Three clients a month is a point from a small base: say
"between two and four a month". Pace spend by closed clients, not by leads. If
I use the loaded figure for decisions, I say so.

**Answer to the managing partner (through the Account Manager).** "A client is
worth about AED 53,000 of margin over the relationship. Counting media alone,
it pays back in about three months; counting our fee and time as well, about
five, plus the one to two months a sale takes. These are targets and ranges,
not promises."

Files read: agent.md; SKILL.md; frameworks/ltv-and-payback.md;
frameworks/unit-economics.md; playbooks/lead-to-revenue-reconciliation.md.

### Scenario 15: challenge the Meta structure

**Numbers.** AED 14,000 over 28 days is AED 500 a day. Claimed return 3.0
means AED 42,000 of claimed revenue, about 304 claimed orders at AED 138.
Platforms claim 1.41 times the store's orders, so real orders are about 216,
deflated ROAS 3.0 / 1.41 = 2.13 against first-order break-even 2.58, and the
cost per real order is 14,000 / 216 = AED 65 (against allowable AED 59.84).
With 90-day reorders 2.13 x 1.34 = 2.85, above 2.58: acceptable for creation,
not for scaling.

**Verdict: approve with changes, returned until step 1 is fixed.** Against the
checklist, in order:
1. Data. Real orders of about 54 a week across six ad sets is about 9 a week
   each, far under the 50 a week Meta needs for goal-based bidding.
   Consolidate to one or two ad sets (separate only where the language, offer
   or landing page differs).
2. The goal. A cost per result goal of AED 40 is not from economics: it is 38
   per cent below the real cost of about AED 65 and 33 per cent below
   allowable. The daily budget would also need 10 x 40 = AED 400 a day per ad
   set; six sets get about AED 83 each. Set the goal from allowable CPA (about
   AED 60) or run highest volume with no goal until the volume is there;
   change it by at most 15 to 20 per cent per step.
3. Over-claim 1.41 is above the 1.3 tolerance: check windows and duplicates
   before planning with the ratio. The event must be a delivered order (28 per
   cent of orders are cash on delivery and 14 per cent of those are refused),
   not a placed one.
4. Audience. Advantage+ audience left open is acceptable only if the hard
   limits (age, locations, languages, exclusion of existing customers) are set
   as controls; ask which a "suggestion" is. Interest ad sets add nothing the
   system does not find.
5. Spend: no increase. A 20 per cent step already returned a marginal ROAS of
   0.86 in the pack's example; read a step test before any rise.
Plus: stop-loss written; one change at a time, logged; creative angles, not
versions, are the lever.

Files read: agent.md; SKILL.md; checklists/challenge-platform-structure.md;
frameworks/blended-vs-platform.md; frameworks/unit-economics.md;
frameworks/automation-governance.md; frameworks/marginal-returns.md;
frameworks/creative-lever.md; uae.md.

### Scenario 16: brief the person who meets the TikTok rep

**To the Account Manager (I cannot attend, call or negotiate; you go; nothing
agreed verbally changes a budget).**

**One objective:** a written yes or no, by a stated date, on a test credit for
the AED 4,000 four-week creation test, and what the lift study would need.

**Our position.** TikTok would be 4,000 of the 35,000 media line (11 per
cent), within the 10 to 15 per cent test share, unproven. Break-even
first-order ROAS is 2.58; allowable CPA AED 59.84. Rimal is a creation test,
not a closing channel. Alternative if refused: keep the AED 4,000 on Meta or
search (leverage).

**Facts to raise first (a problem we must declare):** at AED 4,000 over 28
days the budget is AED 143 a day against 10 x 59.84 = AED 598 for a
cost-capped campaign to learn; it buys about 67 conversions in the month,
about 17 a week, below the volume needed. So a platform lift study cannot be
read at this size (I treat clients under about AED 30,000 a month as unable to
read one). Do not accept a lift study as proof in any case: it is the platform
grading itself, a directional input.

**Asks, in order:**
1. A test credit, with the formula, minimum spend, end date and what happens
   to unspent credit, in writing; ask the price of the credit: it is a
   discount on the AED 4,000, not profit, and incentives for new advertisers
   are not guaranteed and can change.
2. A named contact and a one-working-day reply on disapprovals; the route to
   an invalid-traffic credit.
3. Controls kept under automation (placements, exclusions, creative edits); a
   cost cap at allowable CPA.
**Gives, cheapest first:** a four-week test, honest feedback. **Never give:**
customer data without consent, exclusivity, a minimum spend that breaks the
plan, a case study or the client's name without written consent.

**Walk-away line:** "We will think about it" if there is no credit in writing.
**Questions that expose the incentive:** sample and control of the claimed
lift; who can cancel the offer; what a lift study costs us in media.
**Objections:** "that needs more spend" (reply: we test in steps and read the
marginal return); "that is for larger accounts".

**After the meeting:** the same-day note with what was agreed, by whom, by
when; I check it against this brief and log it. The rep does not brief the
client on results.

Files read: agent.md; SKILL.md; playbooks/platform-negotiation-brief.md;
frameworks/platform-rep-advice.md; checklists/challenge-platform-structure.md;
frameworks/channel-roles.md; frameworks/unit-economics.md.

### Scenario 17: reconcile Daleel leads to jobs

**CRM sheet checks (five tabs; a person pastes the exports, I specify and
read).**
- Phone number is the key (digits, country code); dedupe one person who
  called, messaged and filled a form.
- All dates in UAE time (UTC+4), values excluding VAT, one week boundary.
- Match platform to CRM by click id, utm and call-tracking number; count
  unmatched on both sides. Above 10 per cent unmatched is a tracking fault
  fixed before any decision: here 40 of 265 jobs (15 per cent) have no match.
- A stage on at least 90 per cent of last week's leads; junk and spam flagged
  and kept out of conversion uploads; a lost reason on every loss.
- Cohorts by creation month, immature ones marked: day 18 is a part-month
  read.
- The 40 direct WhatsApp jobs get source "direct WhatsApp, unmatched", not
  Google; ask "how did you hear" to learn what drove them.

**Compute what I can.**
- Platform: 9,900 / 380 = AED 26 per conversion. Conversions per job: 380
  claimed against 265 booked jobs is 1.43; against the 225 traceable jobs
  1.69. Both are above the 1.3 tolerance, so I check windows and duplicates
  first (a call and a form from one person count twice).
- Business side: 265 x 290 = AED 76,850 revenue, contribution 0.42 x 76,850 =
  AED 32,277. On 225 traceable jobs: revenue AED 65,250, contribution AED
  27,405.
- Cost per booked job: 9,900 / 265 = AED 37; 9,900 / 225 = AED 44. The ceiling
  in my plan for Daleel is AED 45, so the answer is inside it, but at AED 44
  only just. [The 225 may include other channels, so AED 44 is an upper bound
  for Google.]
- Contribution after media on this month's spend: AED 22,377 (all jobs) or AED
  17,505 (traceable), before any other spend and the fee.

**What the client should be told (through the Account Manager).** "Google
reports 380 conversions; your sheet shows 265 booked jobs, of which 225 we can
trace to a click or call. The right figure for what a job costs is AED 37 to
44, against the AED 45 we set; it is a part-month read, and we are fixing
tracking of WhatsApp so the rest can be counted. No result is guaranteed."
Capacity: if the diary is above 90 per cent, more spend buys nothing.

Files read: agent.md; SKILL.md; playbooks/lead-to-revenue-reconciliation.md;
frameworks/blended-vs-platform.md; playbooks/lead-quality-loop.md;
playbooks/kpis-and-guardrails.md; playbooks/scale-decision.md; uae.md.

