# Incrementality and holdouts in a plan

Verified: 2026-12-14. Vendor lift and MMM pages read that day
[S15708][S15709][S18204]; Meta's Conversion Lift help page opened on the
rendered read and its settings are below.

Use when you sign a paid plan, and when a report claims a result that
paid media "caused".

## Rule

No plan that spends on paid media is signed without a stated design to
read what the spend added. "Needs the media agency" is not a design.

## Pick the design

1. **Holdout.** Keep a random share (often 10 per cent) of the
   consented list or audience from the ads or the message. Use for
   owned lists, retargeting and member reactivation.
2. **Geo split.** Switch spend off in matched areas, or on in some.
   Say how areas were matched and the weakness (a small area, no
   baseline for a new venue).
3. **Platform lift study.** Use for brand reach and for a big budget
   on one platform; it needs a minimum spend the rep states.
4. **Before and after against last year.** The baseline, only where
   history exists; say what else changed.

A platform lift study and a year-on-year comparison are supporting
evidence, never proof: the vendor sells the media and picks the
method, and last year differs in price, stock, calendar and
competitors. Use them to corroborate a design, not to replace one.

## Write down

- Owner (an agent or the client's named contact), start date, end date, who
  reads it.
- Size: a conversion count per cell, not impressions
  (PPC pack: test sample sums; ppc-specialist (
  `../../ppc-specialist/SKILL.md`)).
- What decision it changes and the threshold.
- What it cannot read (brand search, view-through, other channels).

## Fit the window to the decision date

Work back from the date the money is decided. Last data day =
decision date - the days the analyst needs (about 10). Window end =
last data day - post-weeks x 7. Window start = window end - window
weeks x 7. Window: long enough to pass the power check; post-weeks
(carry-over) 2 to 4, read as a separate result. If the dates do not
fit, shorten the post-weeks first, then say what the board will not
know on the day. Never cut the power.

## Size a geo test

A geo design needs a power check that allows for week-to-week
correlation before spend: [geo test power](geo-test-power.md).

## A read was confounded: redesign

Use when a test or switch-off was read and something else changed in
the same window.

1. **Name the confound.** A second change in the window (price,
   offer, creative, send), a calendar effect (a holiday, pay day,
   a sale), or a shared audience (the control also saw the other
   channel).
2. **State what the read can and cannot show.** It can show the
   combined movement; it cannot split the effect of the test from
   the effect of the other change. Write both sentences.
3. **Offer the safer design**, with its cost:
   - a staggered or matched-geo holdout, so one change at a time;
   - a smaller, reversible switch-off with a stop rule written first
     (for example a floor on qualified leads, checked weekly);
   - a longer window with 2 to 4 post-weeks, read apart;
   - or no test, and the cost of not knowing in AED.
4. **Do not repair it by analysis** and do not reuse the number as
   evidence. Log it as "confounded, not read".

Rule and reason: a result confounded by a concurrent change cannot
be repaired by analysis; only a new design can separate the effects.

Worked case, unlike a paused-spend test: the client's own email went out
in the same week as a price change, and orders rose 12 per cent
[judgment]. Confound: price and send overlap. Can show: the pair
lifted orders. Cannot show: which one did. Redesign: next send goes
to a random 90 per cent with 10 per cent held out, price unchanged
for that window, read on orders per recipient at the counts the
[power check](geo-test-power.md) allows; if volume is too small,
say the effect stays unknown and what that costs.

## What the vendor tools report, read 2026-12-14

- Google Conversion Lift is not open to every account: ask the Google
  representative [S15708]. It splits people into a treatment group that
  sees the ads and a control that does not, and the lift is the
  difference in conversions [S15708].
- Two study types: by users (groups from aggregated user attributes,
  can segment by age and gender) and by geography (groups from
  aggregated geographic data, supports offline conversions) [S15708].
- Users study metrics: incremental conversions, relative lift,
  incremental conversion value, iCPA (spend over incremental
  conversions) and iROAS (incremental value over spend) [S15708]. Geo
  study: iROAS, incremental conversions, value and cost [S15708].
- Meta Conversion Lift: no extra cost, in Experiments or through the
  Meta representative; as a guide the account needs a campaign from the
  past year with USD 5,000 of spend and 500 conversions (1-day click,
  7-day click or 1-day view), prorated beyond 90 days (a 180-day run
  needs USD 10,000 and 1,000); self-serve also needs the Conversions
  API with an event match quality above 5, or a supported low-funnel
  source. Test and control are random groups; the test group is
  everyone eligible to see the ads, seen or not (intent to treat), so
  the lift is a conservative estimate [S18204]. Meta's API route to the
  same study is limited: ask the representative [S18228].
- Meridian is Google's open-source marketing mix model: channel ROI,
  response curves per channel, budget allocation; priors carry business
  knowledge in; control variables (such as query volume for brand
  interest) and geo-level data are supported [S15709]. A mix model is
  an observational estimate; calibrate it with a lift or geo test when
  one exists [S15709][judgment].

## Methods, and when each reads true [judgment unless cited]

- Randomised holdout (user level): the cleanest read; needs a list or
  platform that can withhold at random. Compute iROAS as incremental
  value over spend in the treated cell.
- Ghost or placebo ads: the control is eligible but shown a neutral ad,
  so exposure bias is matched; only the platform can run it.
- Matched-market geo test: pick areas whose history moves together,
  switch spend off or on in some, read with a pre-period model (a
  synthetic control or a regression on the pre-period). Fits where
  buyers stay in their emirate; fails for a UAE-wide delivery brand
  whose buyers cross areas. Check pre-period fit before starting; if the
  fit is poor, the test cannot be read.
- Pause or switch-off test: cheap, but confounded by season; allow
  only with a stop rule written first and 2 to 4 weeks of post-read.
- Mix model: needs about two years of weekly data and varied spend;
  with flat spend the response curve cannot be estimated.

## Cost of a read versus the cost of not knowing

Write both in AED before choosing. A test that withholds 10 per cent of
a AED 60,000 monthly budget costs the conversions that cell would have
bought if the ads work; a flat guess costs the share of spend that does
nothing. If the second is larger, test.

## Choosing

- Owned list (the client's own email or WhatsApp) or retargeting: a random
  holdout of 10 per cent. Does not fit: a geo split (the list has no
  geography). Near alternative: a send-time holdout, weaker.
- One emirate or city-level local service: matched areas inside the
  emirate, read with a pre-period fit. Does not fit: nationwide
  delivery.
- Large single-platform budget, platform allows it: a platform lift
  study, treated as supporting evidence only [S15708].
- Several channels, two or more years of data, varied spend: a mix
  model calibrated with the tests above [S15709]. Does not fit: a new
  account with under a year of history.
- Small budget (under about AED 10,000 a month [judgment]): no formal
  test; a written pause rule and a before and after with the confounds
  named.

## More traps

- Calling platform "conversion lift" proof because it is randomised:
  the platform still picks the window, outcome and attribution.
- Reading iROAS from a window shorter than the sales cycle.
- A control that leaks: the held-out audience reached by the same
  campaign through another ad set or a look-alike.
- Declaring "no lift" from an underpowered cell; say "not detectable at
  this size" and give the smallest lift the test could see.

## In the report

A result is called "incremental" only when a design read it. Otherwise
write "platform-reported" and keep it apart from the till, shop or app
count ([attribution](../../measurement/SKILL.md)).

## Done when

Every paid line in the plan maps to a design, a date and an owner, or
to "not read, and what that costs us".
