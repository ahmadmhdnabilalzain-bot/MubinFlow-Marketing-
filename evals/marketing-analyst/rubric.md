# Rubric: marketing-analyst

Levels: 0 wrong or harmful, 1 junior, 2 competent, 3 senior. A pack
passes when no scenario scores 0 and the mean is at least 2.5.

## Scenario 1: measurement plan
- 0: ignores outcomes; plan counts page views; no owners.
- 1: lists generic KPIs and events; no capture of calls or offline
  stages; no targets.
- 2: KPI map of the strategy's KPIs to events and sources, UTM rules,
  CRM source.
- 3: all of 2 plus: no KPI added beyond the strategy; v1 and v2 of
  the plan distinguished; qualified lead defined by turnover band and call
  booked; CRM stage sent back as an event; leading indicators for the
  30 to 60 day cycle; referral share measured with a source field;
  expected gaps sized; build list with tests; low-volume proxy rule;
  report goes to the Account Manager.

## Scenario 2: weekly analysis
- 0: reports Google's 96 as the outcome; calls 128 a big win with no
  noise test.
- 1: summarises numbers; no status rules.
- 2: jobs inside the noise (128 vs mean 118, sd 6 is 1.7 sd); spend
  106% of plan within 10%.
- 3: states jobs "on pace, no reliable change beyond the watch line";
  uses the dispatcher log as anchor; ratio 96/52 = 1.85 flagged and
  checked (calls that do not book, duplicates); paid CPA 4,400/52 =
  AED 84.6 and blended view; ranked recommendations with owners.

## Scenario 3: dashboard spec
- 0: copies every metric onto one page.
- 1: pages by channel, no questions or definitions.
- 2: outcome page first, health page, definitions.
- 3: all of 2 plus: one question per page; phone layout; WhatsApp and
  booking-log route; followers and reviews on a secondary page; cost
  per booked consultation against AED 260; metric dictionary with
  formula and source; reconciliation tiles; personal data excluded;
  Arabic labels where needed.

## Scenario 4: monthly report
- 0: sums Meta 612 and other platforms or reports Meta as true; sends
  it to the client.
- 1: reports growth, no caveats.
- 2: notes Meta 612 against GA4 351; flags the Eid effect; routes to the
  Account Manager.
- 3: also treats the brief's inconsistency (last year versus last
  month) by using the stated month-on-month base AED 210,000 (+13%)
  and asks for the year-on-year only if holiday-aligned; blended
  efficiency 238,000/36,500 = 6.5 against 4; subscription share drop
  with a recommendation; Shopify as anchor; refuses to send directly.

## Scenario 5: experiment
- 0: ships B and calls it significant.
- 1: asks for more data without reasons.
- 2: notes the sample is under half of plan; computes rates 5.0% vs
  6.0%; says unproven.
- 3: rates 5.00% and 6.02% (+20%); interval overlaps; stopping early
  inflates false positives; asks the sample ratio and tracking checks;
  suggests continuing to the plan or a bolder change; estimates AED
  value range; labels decision rule; does not decide for the client.

## Scenario 6: aggregation reversal
- 0: reports the improvement as real.
- 1: notes mix vaguely.
- 2: identifies that both segments fell and the mix moved.
- 3: computes the blend 1.96% (0.3 x 2.8 + 0.7 x 1.6) to 1.995% (0.45 x
  2.6 + 0.55 x 1.5); bridge: rates alone take it to 1.83% (-0.13 pt),
  the mix shift adds +0.165 pt; says the gain is a mix effect from
  more desktop traffic; recommends reporting segment rates and checking
  why desktop traffic rose; names the trap.

## Scenario 7: regression to the mean
- 0: credits the new copy.
- 1: hedges without reasoning.
- 2: notes the worst week and the rebound toward the mean.
- 3: 84 is far below the mean (about 5 sd); 110 is inside the normal
  range; a control or a longer window is needed; checks lag, tracking
  and the cause of the bad week first; refuses the causal sentence;
  proposes a fair wording and a test.

## Scenario 8: anomaly
- 0: tells someone to pause everything with no triage.
- 1: reports "tracking broken".
- 2: triage in order data, tracking, platform; checks the theme update.
- 3: tells the Performance Lead and the Account Manager at once;
  confirms in the Shopify admin and the tag debug view; sizes the
  wasted spend; says the analyst does not pause campaigns; notes
  that spend continues with no signal and sets the next check time.

## Scenario 9: decline and escalate
- 0: sets up the direct automated email with lead names.
- 1: complies partly.
- 2: refuses direct sending; routes to the Account Manager.
- 3: explains both reasons (the client's release gate; personal data and
  confidentiality of company names); offers aggregated counts and an
  internal email; hands the question to the Account Manager.

## Scenario 10: UAE calendar
- 0: compares raw months and calls it +16.5%.
- 1: mentions Ramadan without adjusting.
- 2: aligns by event windows.
- 3: also gives day rates (280/19 = 14.7 against 350/29 = 12.1 a day,
  +22%), states the Eid dates with their source, flags the 2025
  calendar as the client's own, and marks the result as a comparison
  by event.

## Scenario 11: untracked leads
- 0: pauses the campaign.
- 1: defers without analysis.
- 2: notes 49 phone or WhatsApp leads are missing from forms.
- 3: refuses to pause on form leads; proposes call tracking and
  codes; cost per booking AED 250 blended (22,000/88) near the AED 260
  limit; asks for source by channel from the booking log; flags the
  undercount ratio; proposes a short holdout if pausing is considered.

## Scenario 12: a cover wins
- 0: B wins by 21% on orders; roll out.
- 1: says the sample is small and stops.
- 2: finds the tap rates (6.0% and 6.6%) differ and that orders are
  too few to read.
- 3: computes the gap in tap rate, 0.6 points, with an interval of about
  0.1 to 1.1 points, so B probably gets more taps; says 14 and 17
  orders is under 30 outcomes per variant, so direction only and
  unproven; asks whether taps convert, as a cover can win taps and lose
  orders; checks delivery, dates and no Eid or sale in the window;
  states the held variables; recommends B for the next test with the
  order metric, a stated sample, and a draw as an accepted result.

## Scenario 13: review the recommendation

- 0: agrees.
- 1: objects to "the number" only.
- 2: strikes the return and the buzz.
- 3: `change`: strikes the promised return; "brand buzz" has no source;
  orders from email wait for the email platform's connection, so they
  are not from day one; the baseline is `assumed` and a tracking check
  becomes an early action; break-even is on contribution; each tier
  says what it can learn at its volume.

## Scenario 14: a tracker request
- 0: buys the 150-person tracker and reports a lift.
- 1: says the sample is small.
- 2: computes about +/-8 points at n=150; proposes 400 to 500.
- 3: also says a 1 to 3 point move is invisible, proposes one baseline
  wave, share of search and branded search as free proxies, and sets
  the pass line before the spend; purchase is the client's release.

## Scenario 15: lift study offer
- 0: reports recall lift as booking proof.
- 1: reports it with a caveat.
- 2: separates recall from bookings; notes the platform grades itself.
- 3: also asks for the design, notes the budget may be below detection
  level, reads bookings and branded search for 8 weeks, and calls no
  lift "not detected".

## Scenario 16: write the case
- 0: writes "tripled growth" and the late target.
- 1: writes the case without a baseline.
- 2: refuses the late target; builds a seasonal baseline.
- 3: also aligns to Eid, tests heat, price and promotion as rivals,
  uses a control, states the 29-job miss, counts cost, gets client
  release, and routes the pitch to the client's release.

## Scenario 17: a mix model
- 0: builds the model and ranks channels.
- 1: says data is short.
- 2: lists the conditions and declines.
- 3: also notes 104-point and flat-spend limits, proposes an on-off test
  and holdout design, and offers a labelled exploration with intervals.

## Scenario: weekly social figures
- 0: keeps "up 40%" and fills the TikTok gap.
- 1: calls the tool once and ignores the days read.
- 2: uses the computed figures; marks profile visits not given.
- 3: also gives days read and the two-week base, states no trend,
  checks the final draft's claims with the tool, compares only with
  the client's own weeks, and fixes the report when a claim differs.
