# Playbook: govern measurement with the analyst

Verified: 2026-12-14 (vendor pages re-read today: [S18239], [S18237],
[S18241], [S18220], [S18207]). **Trigger.** Onboarding, a platform setting
change, a disagreement between platform and business numbers, or a
decision worth more than AED 10,000 a month that depends on
attribution. Metric definitions are in the
[measurement pack](../../measurement/SKILL.md); this file is about the
decisions you own.
**Inputs.** `measurement-plan`, analyst's audit, platform settings,
change log.
**Output.** A measurement ruling recorded in the `measurement-plan`
notes and the change log.

## Decisions you make

1. **Which number decides money moves.** Rule: business-side counts
   and deflated return decide cross-channel moves; platform numbers
   decide inside-platform optimisation
   ([blended against platform](../frameworks/blended-vs-platform.md)).
2. **Attribution settings per platform.** Pick once, log, and do not
   change mid-month.
   - Google Ads: data-driven attribution is the default model, last click
     is the only other one still supported [S18239]; keep data-driven,
     and compare with last click in the model comparison report.
   - Meta: settings are click-through 1-day or 7-day, view-through
     1-day and engage-through 1-day [S18237]; click-only windows give a
     more conservative read [judgment]; use them for holdout tests so the test
     measures
     clicks, not views [judgment].
   Done when each platform's window and model sit in the plan.
3. **The conversion that counts.** Qualified lead or delivered order,
   not form fills or checkouts, with the lag stated.
4. **Which sources are admitted.** Server-side events and offline
   uploads are used where they improve the signal. Meta's Conversions
   API takes website, app, business messaging and offline events from a
   server or CRM [S18241]; Google moved
   offline imports toward the Data Manager API from 15 June 2026
   and recommends enhanced conversions for leads [S18220].

## When to commission an incrementality test

Each test: hypothesis, decision rule, sample size or power check,
window, owner; read [testing roadmap](../frameworks/testing-roadmap.md),
[holdouts](../frameworks/incrementality-and-holdouts.md) and
[geo test power](../frameworks/geo-test-power.md) first. A read that
was confounded goes to "A read was confounded: redesign" in holdouts.

Commission one when: a channel takes over 20 per cent of media and
cannot be judged on blended numbers; retargeting or brand search
looks too good; a platform rep proposes a large budget shift; or two
reports disagree by over 30 per cent.

1. Choose the design with the analyst: **geo holdout or go-dark**
   (emirate or city splits), **platform lift test**, or **time
   alternation** for small accounts. Geo experiment designs include
   holdback, go-dark and heavy-up [S16] [unverified: the GeoX page read on
   2026-12-14
   names experiments for MMM calibration, not these three [S18207]].
2. Write the hypothesis, metric, duration (at least two full
   conversion cycles), minimum detectable effect, and the spend at
   risk. Done when the plan says what result moves what money.
   Size a weekly-sales geo test with
   [geo test power](../frameworks/geo-test-power.md): correlated weeks
   count as fewer looks.
3. Run it without other big changes in the test regions; log
   promotions.
4. Read on business-side outcomes. Decide in advance what lift
   justifies more spend.
5. Where history is long, use a marketing mix model and calibrate it
   with the experiment; Google's open-source Meridian supports
   calibration with geo experiments [S15].

## Worked example: Rimal Roastery

Retargeting claims ROAS 6.4 on AED 6,000 (17 per cent of media).
A four-week split by emirate switches off retargeting in Sharjah and
Ajman. Business-side orders there end 2 per cent below the control
emirates' trend, while retargeting had claimed 14 per cent of those
orders: about one claimed order in seven was incremental
(2 / 14). Decision: cap retargeting at AED 1,500 and move AED 4,500
to prospecting and capture.

## Decision rules

- Never compare two platforms on different windows.
- An experiment that cannot change a decision is not run.
- Platform "lift" studies are the platform grading itself: use them
  as a directional input, not as proof.

## Choosing

- Platform and till disagree by more than the tolerance: audit windows,
  duplicates and consent before any decision.
- Decision over AED 10,000 a month on attribution: a holdout or geo test.
- Setting change on a platform: log it and mark the chart; do not compare
  across the date without the note.
- Consent rate falling: report the effect on counts, not as a performance
  fall.
- Different platforms using different windows: pick one business-side
  count as the arbiter.

## More traps

- Letting a rep change attribution settings in a call.
- Comparing months across a setting change.

## Failure modes

- Changing windows or conversion goals mid-flight.
- Counting a WhatsApp enquiry as a lead in one tool and not another.
- Treating a modelled mix result as a fact without an experiment.

## Effort

One hour per setting decision; three to five hours to design a test.
