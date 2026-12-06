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

## Triage order when a result looks odd
1. Data quality ([checks](data-quality-checks.md)).
2. Time window and lag.
3. Mix shift.
4. Outlier or one-off.
5. Real cause.

## Worked mini-example
Daleel's cost per booked job rose from AED 41 to AED 53. Re-cut: Abu
Dhabi AED 40 to AED 42; Al Ain AED 44 to AED 46. Both barely moved,
but Al Ain's share of spend went from 20% to 55% after a budget shift:
the blend rose through mix, not performance. The decision is about the
budget split, not the ads.
