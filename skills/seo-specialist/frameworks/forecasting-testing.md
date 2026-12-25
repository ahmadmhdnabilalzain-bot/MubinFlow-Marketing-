# Framework: forecasting organic traffic and testing SEO changes

Verified: 2026-12-14.

Use when: a client wants a number for next quarter, or when deciding
whether a change worked. Not for: promising rankings.

## Forecasting honestly

Rule: produce ranges built from assumptions you list, never a single
number, and never a date for position one.

Method [judgment]:
1. Take the mapped clusters from the `keyword-map`. For each, record the
   current position for the target page and the volume (state the tool
   and export date).
2. Choose a click-through curve and label it an assumption. Public curves
   differ by study and layout (Sistrix, Backlinko, Ahrefs publish
   different figures on different samples), so use your client's own
   Search Console CTR by position band where at least 1,000 impressions
   exist; else use a conservative published curve and say which. [S87][S88]
3. Define three scenarios by position gain: low (page-two terms reach
   position 8 to 10), base (reach 4 to 6), high (reach 1 to 3).
4. Apply the curve to each cluster's volume, then discount: seasonality
   index, AI-answer or SERP-feature loss for informational terms
   ([zero-click](zero-click-ai.md)), and a delay of 3 to 6 months for
   content that must be written and indexed.
5. Convert clicks to leads using the client's own organic conversion
   rate, not an industry figure.
6. Show the range, the assumptions and the leading indicators that
   would prove it wrong.

Never forecast: rank for a competitive term by a date; traffic from
pages not yet written; the effect of a core update.

## Testing SEO changes

Controlled tests need many comparable pages. Choose the method by size:

- Fewer than about 50 similar pages: no valid test. Use before and after
  with a change log, and say it is not proof.
- A large template (hundreds of pages with traffic): split pages into
  control and variant, change only the variant, and compare against a
  forecast built from the control. Vendors of SEO testing platforms
  publish methods of this kind; their claims are the vendor's own.
  [S107]
- A single page or site-wide change: use a time-series causal model such
  as Google's open-source CausalImpact, which forecasts the
  counterfactual from control series and assumes the controls are not
  affected and the relationship stays stable. [S106]

Procedure:
1. Write the hypothesis, the metric (non-brand clicks to the page group)
   and the decision rule before launch.
2. Pick the control pages by matching traffic and seasonality.
3. Run at least 4 weeks and until the interval excludes zero or the
   agreed end date passes [judgment]. Titles can take days to weeks to be
   reprocessed. [S34]
4. Avoid overlap: do not change other things on those pages.
5. Record the result either way, including inconclusive.

Do not test during a core update rollout; wait until it ends plus a week.
[S32] A January 2027 core update is preannounced (checked 2026-12-24),
so check the dashboard first. [S123] See [the update
note](google-updates-december-2026.md).


## Settings read 2026-12-14

- Google's website-testing guidance: do not cloak test pages (cookies
  are not supported by Googlebot, so it sees the cookie-less version);
  use `rel="canonical"` on variant URLs rather than noindex; use 302
  not 301 for test redirects; JavaScript redirects are fine; end the
  test as soon as the data suffice and remove the variants [S14031].
- CausalImpact (Bayesian structural time series) estimates the
  counterfactual from control series and assumes the controls were not
  affected and the pre-period relationship holds; read its priors
  before trusting an interval [S14032].

## Advanced methods

Agents run no code: the estimates below need output supplied to the
task; without it, say `not measured`.

1. Matched-pair split. Rank pages by pre-period clicks, pair neighbours,
   and assign one of each pair to variant at random; this balances
   traffic and seasonality.
2. Ratio-of-ratios estimate. Lift = (variant post / control post) over
   (variant pre / control pre) minus 1, with a bootstrap over pages for
   the interval. Run here on synthetic data: 70 variant and 70 control
   pages, 8 weeks before and 6 after, a true 5 per cent lift gave an
   estimate of 6.5 per cent with a 95 per cent interval of 2.1 to
   11.1 per cent. Real data are noisier; treat this as a method check,
   not a result.
3. Pre-registration. Write hypothesis, metric, window, minimum effect
   and stop rule in the register before launch.
4. Placebo test. Run the same analysis on a past window with no change;
   if it shows an effect, the method or controls are biased.
5. A/A check. Split pages with no change for 4 weeks first to measure
   the noise floor.
6. Single-page or site-wide change: use CausalImpact with controls from
   other sites or markets not affected, and say what the controls are
   [S14032].

## Choosing

- Brief: 400 similar product pages with traffic. Matched-pair split
  test with ratio-of-ratios and bootstrap. Why not before and after.
- Brief: a new homepage. CausalImpact with unaffected control series,
  or before and after with a change log; say it is not proof.
- Brief: 30 service pages. No valid split; roll out with monitoring.
- Brief: a conversion test on a landing page. Use an A/B tool for
  users; follow Google's testing rules so search is unaffected
  [S14031].
- Brief: the client wants a quarterly forecast. Range from the three
  scenarios, with the assumption list; never a single number.

## Failure modes

- Declaring victory from a rise that matches seasonality. Detect: the
  control group rose too.
- Testing titles on 20 pages. Detect: traffic noise exceeds expected
  effect; treat it as a rollout with monitoring instead.

## Worked mini-example

Rimal has 140 product pages. Test: rewrite the title pattern on 70, keep
70 as control, matched by traffic. After 6 weeks, variant non-brand
clicks are 7 per cent above forecast with an interval that includes
zero; decision rule says keep for another 4 weeks, not roll out.
