# Playbook: analyse a funnel

Verified: 2026-12-14 against Google's GA4 funnel exploration page
[S13524]; settings below are that page's.

Trigger: you need to know where people leave and who they are.
Output: the funnel section of a `cro-audit`, or a standalone note to
the performance-lead. Effort: 2 to 4 hours.

## Inputs

Analytics access ([analytics for CRO](../frameworks/analytics-for-cro.md)),
event list, the ad-group map, the last 8 weeks of data.

## Steps

1. Define steps from the visitor's view, five to eight at most, such
   as landing, service view, form start, form submit, qualified. Done
   when each step is a tracked event or page condition.
2. Test each event on a live visit. Done when every step fires once.
3. Build the funnel in GA4 exploration (settings in "GA4 funnel
   settings" below): open or closed as the journey requires, up to 10
   steps and four segment comparisons at a time [S37][S13524]. Done
   when step counts reconcile with the raw events to within 5%
   [judgment].
4. Compute step rates and absolute losses. Rank steps by visitors
   lost times the value of the next step, not by percentage alone.
   Done when the top two leaks are named.
5. Segment the top leak by device, language, source, campaign, new or
   returning, time of day. Look for the segment whose rate is far
   below the rest. Done when one or two segments explain the leak,
   or you record that none does.
6. Check for artefacts: low counts and thresholding [S39],
   consent loss, cross-domain breaks, bots, duplicate fires. Done when
   each is ruled out or noted.
7. Attach the question the data cannot answer (why) and route it to
   [user research](user-research.md).
8. Report: funnel table, leak ranking, segment finding, caveats, next
   action. Quality gate: every rate shows its numerator and
   denominator.

## GA4 funnel settings that change the numbers [S13524]

- Open or closed: in a closed funnel users must enter at step 1; in an
  open funnel users may enter at any step. A user is counted in a step
  only if the steps were done in the stated order; skip one and they
  drop out of all later steps. Use closed for "of those who started, how
  many finished"; open when people can land mid-journey (a link to the
  form page) and you still want every entrant.
- A user enters once: if they complete the steps twice in the date
  range, only the first run counts. Repeat buyers are not shown by a
  single funnel; use a longer range or a second funnel.
- Each step: "indirectly followed by" lets other actions happen between
  steps; "directly followed by" needs the next step at once. Default to
  indirect; use direct only for a tight sequence (form start then
  submit with no other click).
- "Within" sets a time limit between steps. Set it to the real decision
  time: minutes for a form, days for a considered purchase.
- Steps are built from events and dimension values, not metrics: you
  cannot make "revenue over AED 500" a step except through an event
  parameter such as the purchase value.
- Breakdown attributes a user to the first value they showed: a visitor
  who starts on a phone and finishes on a laptop counts as mobile in
  every step. Device splits therefore flatter mobile entry and understate
  cross-device finishers; say so when comparing.
- "Show elapsed time" averages the time between steps over users who
  reached the step, first run only; read it as a median guide, not as a
  spread.
- "Next action" shows the five most common things done after a step.
  "(no next action)" is not always an exit: with page title as the
  dimension it can mean the title did not change.
- Limits: 10 steps, 4 segments. Save the funnel as a funnel report to
  reopen it quickly [S13524], and write the date range and the open or
  closed choice beside every figure you hand over.

## Open or closed: the numbered check [S33011]

1. Write the question. "Of those who started, how many finished?" is
   a closed funnel. "Where do people enter, and what do they do from
   there?" is an open funnel.
2. Run both for the same dates. Closed counts a user at step 1 only
   from the first instance of step 1 in their stream; open puts a user
   in at the first step they qualify for.
3. Compare the total entrants. Open counts everyone who did any
   step; closed only those who did step 1. A large gap (over a fifth
   of the open total [judgment]) means people do not begin at step 1:
   fix the entry before the steps.
4. Leak ranking uses the closed funnel; sizing a step uses the open
   funnel. Never quote one rate against the other.
5. Write "open" or "closed", the date range and the step order beside
   every figure.

Worked case (Google's own five-user example, steps A, B, C): user 1
does A, B, C; user 2 B, C; user 3 A, C; user 4 C; user 5 B, A, B, C.
Closed: users 1, 3 and 5 enter, giving A = 3, B = 2, C = 2 (user 3
skipped B, so drops out). Open: all five enter, user 5 at B on the
first qualifying action, giving A = 2, B = 3, C = 4. Entrants 3
against 5; step A is lower in the open count, so never compare step 1
alone.

## Decision points

- Segments under 100 events: say "too small to read".
- A leak at step one (landing to next step) is usually match, speed
  or traffic fit; at the form it is friction; after the form it is
  follow-up speed or lead quality.
- If phone and chat dominate, the web funnel is a small part: add
  them ([counting](../frameworks/conversion-counting.md)) before
  declaring the site broken.

## Worked mini-example

Daleel: 4,200 sessions, 9% tap WhatsApp, 1.1% submit the quote form,
mobile 82% of traffic. Form starts 190, completes 46 (24%). The loss
is at completion; mobile completes 18%, desktop 41%. Hypothesis:
the 14-field form on a phone. Evidence grade A for the drop, C for
cause; next step recordings of the form on mobile.

- Closed versus open gives different top-step counts: quote which one,
  or two analysts will disagree on the same data.
- If one step's loss is under 5 percentage points of the funnel's total
  loss [judgment], leave it; fix the step that holds most of the lost value.

## Failure modes

- Treating page exits as failures when the visitor called the number.
- Comparing funnels built on different definitions.
- Overlapping segments counted twice.
- Reading a breakdown by device as if every user stayed on one device.
- Funnel steps taken from pageviews on a single-page site, so every
  step is the same "page": use events or virtual page events.
- A time window left at the default for a purchase that takes a week.
- Consent loss: visitors who decline are missing from every step, so a
  healthy-looking funnel can be a sample of the consenting. Note the
  consent rate beside the funnel.

## Choosing

- Lead-gen site, 3,000 sessions a month, form plus WhatsApp. Fits: a
  GA4 funnel exploration with the WhatsApp tap and form submit as two
  end steps, read as two funnels. Does not fit: one funnel that treats
  WhatsApp as a loss. Near alternative: a tool's own funnel report:
  fewer steps, different definitions.
- Shop with a long considered purchase and repeat buyers. Fits:
  warehouse-level funnels from the raw export (see the performance-lead
  BigQuery file) with sessions stitched by user. Does not fit: the
  exploration alone (first run only). Near alternative: a cohort view:
  loses step detail.
- Need to know why people leave the form. Fits: session recordings of
  that step plus a form field report ([forms](forms-and-lead-flows.md)).
  Does not fit: more funnel cuts (they show where, not why). Near
  alternative: a five-second or first-click test.
- Under 100 events in a segment. Fits: "too small to read" and a wider
  date range. Does not fit: a segment verdict. Near alternative: combine
  two similar segments and say so.

## Check first when numbers look wrong

Tag firing on a test visit; internal traffic filter; date range;
sampling and thresholds.
