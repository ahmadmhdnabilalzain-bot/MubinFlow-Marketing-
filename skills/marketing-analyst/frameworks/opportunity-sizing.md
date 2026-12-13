# Framework: size the prize before you chase it

## When to use
A question arrives as "how is it doing" or "where should we grow",
a plan needs a target, or two ideas compete for the same budget. Use
it before a deep dive, and again when a goal looks too high or too
low. It turns an opinion into a decision with an AED prize, a ranked
list and a stated confidence.

## What a senior does, in order
1. **Write the decision** ("move AED 5,000 a month from A to B", "can
   we reach 95 consultations a month"). Done when the owner of the
   decision agrees it.
2. **Size the ceiling top-down.** Demand available, then the share you
   can reach, then the rate at which reach becomes outcomes.
3. **Check it bottom-up** from the budget and the unit costs you
   actually pay. Done when both numbers exist.
4. **Triangulate.** If the two differ by more than about 30 per cent,
   the lower one binds and the gap is the first finding
   `[judgment]`. Never average them.
5. **Convert to AED on contribution**, not revenue
   (measurement pack, unit-economics.md); state the
   horizon and the margin used.
6. **List the options and score them** (below), rank, and name what
   would change the ranking.
7. **Write the range**, low, base and high, with the assumption that
   moves it most. A single figure is refused.

## The top-down chain
Prize per month = demand x reachable share x outcome rate x value per
outcome.

- **Demand.** Searches, local market size or audience in the area
  served. The source is a keyword planner export, a platform audience
  estimate, a public statistic or the client's own enquiry log; a
  person pulls the planner export and pastes it in. Name the source and
  date. Platform estimates are modelled and overlap; do not add them
  across platforms [judgment].
- **Reachable share.** The share of demand your budget and relevance can
  win (impression share, share of voice, delivery limit). Take it from
  the account's own impression share when it exists, else use a range.
- **Outcome rate.** Click to lead, lead to booking, booking to visit,
  visit to sale, from the client's own funnel
  ([cohort and funnel](cohort-ltv-funnel.md)).
- **Value per outcome.** Contribution per outcome over the horizon
  agreed, in AED, VAT stated ([UAE](../uae.md)).

## Impact-over-effort score
Score = (AED impact per month x confidence) / effort in working days.
Confidence is 0.3 (opinion), 0.5 (one source or one test), 0.7 (two
independent sources), 0.9 (replicated test) `[judgment]`. Effort
includes the people who must act, not only the analyst. Rank by score,
then show the top three with the cheapest next test.

## Sample-size arithmetic for the test behind an option
Per variant, at 80 per cent power and 5 per cent two-sided error:
n = 16 x p(1-p) / d squared, with p the average rate and d the lift to
detect [S98]; see the
measurement pack, test-statistics.md. A test that
needs more traffic than the page gets in eight weeks is not a test:
say so and choose a bigger lever or a proxy.

## UAE specifics
- Gulf Standard Time and AED on every input; VAT 5 per cent stated
  ([UAE](../uae.md)).
- Demand moves with the calendar: size Ramadan, Eid, summer and sale
  periods separately ([baselines](baselines-seasonality.md)).
- Arabic and English searches are separate demand pools; size each
  before merging. A target beyond the UAE is outside scope: pass it
  to the account manager.
- Offline response (radio, outdoor, press) is sized with
  the uae-media-buying pack (measurement.md); AI-search referral
  demand with the ai-search pack (measurement.md).

## Tools
- **Keyword planner, platform audience tools:** the demand figure. The
agent cannot log in; the client's account holder or the PPC specialist exports
  it.
- **Sheets:** the chain and score table
  ([spreadsheets](spreadsheet-methods.md)); the agent writes the
  formulas and the client's account holder pastes the data.
- **Market reports:** read only what the web fetch tool can open;
  otherwise mark `[unverified]` and ask the Account Manager.

## Common failures and how to catch them
- Top-down only: a huge market times a tiny share. Catch: no
  bottom-up figure beside it.
- Demand ceiling ignored: budget exceeds clickable searches. Catch:
  budget divided by cost per click above the click ceiling.
- Revenue instead of contribution. Catch: no margin line.
- A prize with no confidence. Catch: every row has a 0.3 to 0.9 value.

## Worked example: Sahaab Skin Clinic
Decision: can the clinic reach 95 booked consultations a month from 55
at AED 260 each, on AED 25,000 of media? Figures marked * are
illustrative inputs the client must confirm from the planner.
- Demand* 30,000 Dubai searches a month for the clinic's treatments.
- Reachable share* 6 per cent = 1,800 clicks.
- Click to booked consultation* 4 per cent = 72 bookings a month.
- Bottom-up: AED 25,000 at AED 9* a click = 2,778 clicks. That exceeds
  the 1,800 click ceiling, so about AED 16,200 can be spent in search
  at this cost; the rest needs another channel or is idle.
- Binding number: the ceiling. Need is 40 more bookings; search can
  give about 72 less the 55 already coming, so the target is reachable
  only if the 55 are largely from search and growth comes from share.
  Say that and ask for the planner export to firm it.
- Value: 72 per cent attend, patient value AED 4,200 over twelve
  months, 60 per cent margin (service business: gross margin as
  contribution, per the fixtures) = AED 1,814 per booked consultation.
  The 40 extra a month are worth about AED 72,600 of contribution over
  twelve months; range AED 50,000 to 90,000 for 0.7 to 1.2 times the
  base attend and value.
- Score: add call tracking (impact 12 bookings x AED 1,814 = 21,768 a
  month, confidence 0.7, effort 3 days) = 5,079; new landing page
  (impact 10 bookings, 0.5, 10 days) = 907. Do tracking first.
