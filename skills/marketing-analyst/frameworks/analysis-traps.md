# Framework: analysis traps

## When to use
A result looks too good, too bad or odd; before any claim of cause;
when a total and its parts disagree.

## Trap 1: reversal on aggregation (Simpson's paradox)
- A relationship in the whole population can vanish or reverse when
  the population is split into subgroups [S58].
- Example: Rimal's mobile conversion rate rose and desktop's rose, yet
  the total fell, because traffic shifted to mobile, which converts
  lower. Same pattern across campaigns, languages, new vs returning.
- Detect: when a total moves one way, re-cut by the largest mix factor
  (device, channel, language, new vs returning, product). If sign flips,
  the mix is the story.
- Fix: report rates within segments and a mix-shift bridge: change due
  to rate (within segment) and change due to mix.
- Never average rates across rows; divide summed outcomes by summed
  base.

## Trap 2: regression to the mean
- An extreme result is usually followed by a more typical one [S59].
- Example: the week after a record bad week looks like recovery after
  "our fix". Without a control, the fix cannot take the credit.
- Detect: was the pre-period an outlier beyond three standard
  deviations ([signal vs noise](signal-vs-noise.md))? Compare against a
  control or the longer mean.
- Fix: choose the baseline from the long mean; ask what a no-action
  forecast would have been.

## Trap 3: survivorship bias
- Looking only at items that passed a filter, ignoring those that did
  not [S60].
- Example: judging creatives by the ones still running; the losers
  were switched off. Judging customers by those still subscribed.
- Detect: ask "what is missing from this table?" Check counts at the
  start of the period against the end.
- Fix: include all started items; report attrition.

## Trap 4: last-click and credit bias
- Last click favours bottom-funnel channels (brand search, retargeting,
  direct) and starves awareness. GA4 reporting no longer offers
  first-click or position-based views [S10]; use CRM first-touch fields
  and lift tests; see the
  [attribution playbook](../playbooks/attribution-incrementality.md).
- Platform self-attribution counts view-through credit that is
  partly coincidence.

## Trap 5: the denominator moved
- A rate fell because the base grew (a viral reel brought low-intent
  traffic). Look at numerator and denominator separately.

## Trap 6: multiple comparisons
- Test ten cuts and one will "win" by chance. Pre-state cuts; treat
  late findings as hypotheses.

## Trap 7: lag and incompleteness
- Recent days understate lagged outcomes; compare complete with
  complete. Google Ads reports conversions on the click date, so the
  newest days are revised upward [S116].

- No prior period supplied: say so ("earlier figure not given") and
  never describe a trend or call a rate "steady", "up" or "down". A
  single reading is a level, not a movement.
- Praise only what the input shows: do not credit a "clear first
  line" or a method that was not given.

## Trap 8: correlation, then causation
- Post volume correlates with reach because the team posts more in good
  months. Look for a mechanism, a time order, and a control.

## Trap 9: averages hiding distributions
- Average order value up because one AED 3,000 corporate order landed.
  Use median and a trimmed view.

## Trap 10: base-rate and small numbers
- +100% from 2 to 4. Always show the counts.

## Trap 11: peeking and stopping rules
- See [signal vs noise](signal-vs-noise.md) for the false-positive
  inflation from peeking [S57].

## Trap 12: a leaked discount code and the order mix
- Orders held but revenue fell: split orders by code and no code
  before saying demand moved. Average order value is a blend, so a
  rise in code share lowers it with no change in either group.
- Worked, Rimal: 400 orders; code share 20% to 35%; code orders
  average AED 110, others AED 160. Before 0.2 x 110 + 0.8 x 160 =
  AED 150; after 0.35 x 110 + 0.65 x 160 = AED 142.5. Mix alone
  costs AED 7.5 an order, AED 3,000 on 400 orders.
- Size the leak: extra code orders 140 - 80 = 60; a 25% code gives
  away 110 x 0.25 / 0.75 = AED 36.7 an order, so AED 2,200 of
  discount, before asking how many would have paid full price.
- Margin impact needs the code's depth and the cost of goods:
  "Not known" until the merchandising owner gives them.
- The code is a business issue for the merchandising owner to cap,
  not a channel win.

## Triage order when a result looks odd
1. Data quality ([checks](data-quality-checks.md)).
2. Time window and lag.
3. Mix shift.
4. Outlier or one-off.
5. Real cause.

## Worked mini-example
Daleel's blended cost per booked job rose with total spend flat at AED
18,000. Table (spend in AED, booked jobs):
- Period A: Abu Dhabi 14,400 and 360 jobs (AED 40.0 each); Al Ain
  3,600 and 80 jobs (AED 45.0). Blend 18,000 / 440 = AED 40.9.
- Period B: Abu Dhabi 8,100 and 200 jobs (AED 40.5); Al Ain 9,900 and
  220 jobs (AED 45.0). Blend 18,000 / 420 = AED 42.9.
Within each city the cost barely moved (+0.5 and 0.0), yet the blend
rose AED 1.95. Al Ain's share of spend went from 20% to 55%. Mix
bridge: hold B's spend split at A's city costs: 8,100/40 + 9,900/45 =
422.5 jobs, blend AED 42.6. Mix explains +1.69 of the +1.95; the rate
change explains +0.26. The decision is about the budget split, not
the ads.
