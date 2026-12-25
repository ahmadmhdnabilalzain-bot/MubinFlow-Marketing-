# Funnel and conversion diagnosis

Verified: 2026-12-14 (GA4 funnel exploration help read that day
[S19602]; speed lines keep their 2026-12-10 reading). Step 3b of the
[situation analysis](../playbooks/situation-analysis.md). The strategist
finds where demand is lost and sets the agenda; the PPC Specialist compares
ads, the web developer builds, the analyst measures.

## When to use

Always, before spending more on traffic. Money added above a leaking
step is wasted: fix the biggest leak first.

## The five places demand leaks

1. **Speed and stability of the page that ads and search land on.**
   Good Core Web Vitals, measured at the 75th percentile of visits:
   largest contentful paint within 2.5 seconds, interaction to next
   paint at or under 200 ms, layout shift at or under 0.1 [S58][S59].
   Lab tests are a hint; field data (CrUX, Search Console) decides.
   Check mobile first: most UAE social traffic is mobile [judgment].
2. **Page match.** Does the page repeat the ad's promise in the first
   screen, in the visitor's language, with proof and one action?
3. **The form or checkout.** Count fields and steps; list payment
   options a UAE buyer expects (card, wallet, cash on delivery, tabby
   or tamara where the client offers them); delivery date and fee shown
   early; guest checkout; Arabic and right-to-left layout that works.
4. **Call and chat handling.** Phone and WhatsApp are often the real
   conversion in the UAE. Measure missed calls, first-reply time and
   hours covered. Speed to lead matters: record time to first reply
   and set a target (minutes, not hours); the exact lift is
   `[unverified]` here, so set the target from the client's own data.
5. **Follow-up and show-up.** Booked is not attended: measure show-up
   (Sahaab 72 per cent, fixture) and no-shows; reminders by WhatsApp.

## Method

1. Take the funnel from the situation analysis step 3. Add one row per
   step above with rate, number of visits or leads, and source grade.
2. Estimate **value of a point** per step: if visit-to-lead rises one
   point, how many extra leads, and what is that worth at contribution?
   The largest value goes first.
3. Run the cheap checks yourself: a lab speed test, a mobile walk-
   through, a call mystery-shop and a WhatsApp reply-time test (the client
   places these; the agent writes the script).
4. List the fix per leak with owner, effort (hours or days), and the
   metric that proves it; send the speed and page items to the web developer,
   call handling to the client.
5. Set a **page agenda**: three to five fixes, each with its reason and a
   guardrail. Do not start paid scaling until the first two fixes ship
   or are scheduled. We run no split test on a website; the PPC Specialist
   may compare two ads, each leading to its own page (an ad test, paid ads).

## Value of a point: the arithmetic (illustration, not a client figure)

Value of one point = monthly entries to the step x 0.01 x the share
that goes on to the end of the funnel x contribution per end result.
Illustration, all inputs assumed and to be replaced from the brief:
2,000 mobile visits a month, a rise of one point in visit-to-booking
gives 20 more bookings; at 72 per cent show-up that is 14.4 shown; at
an assumed AED 300 contribution each, one point is about AED 4,300 a
month. Compute the same line for show-up (one point of 95 booked is
0.95 shown) and for the call step, then order the leaks by that
number. Any input not in the brief is labelled "Assumption:" and
replaced when the client gives it. Each page fix carries a guardrail
(for example, no fall in booking quality or in show-up).

## Building the funnel in GA4 (read 2026-12-14 [S19602])

The strategist writes the funnel; the analyst builds it. The settings
that change the answer:
- Up to 10 steps; up to 4 segments to compare [S19602].
- Open funnel: users may enter at any step. Closed funnel: users must
  enter at step 1. Use closed for "of those who started, how many
  finished" (ranking the leaks, a paid landing page); open for "where
  do people enter and what do they do from there" (sizing a step)
  [S19602]. A user who skips a step drops out of every later step.
  Never quote an open rate against a closed one. 
- Each step is "directly followed by" (nothing between) or "indirectly
  followed by" (other actions allowed); "Within" sets a time limit
  for the step [S19602].
- A user counts only in steps done in order, and only once per date
  range: the first run is reported [S19602]. Repeat buyers are
  therefore under-counted; read it as first-time conversion.
- A breakdown (for example device category) attributes the user to the
  first value seen, so a phone visitor who books on a laptop shows as
  phone [S19602].
- "Show elapsed time" gives the average gap between steps in the
  report [S19602]; use it for lead-to-booking delay.
- GA4 sees web events only. Calls and WhatsApp taps are not steps
  unless they are sent as events [judgment].

## Choosing

- Closed funnel: fits one landing page and one ad; does not fit a site
  where people arrive deep.
- Open funnel: fits learning where entry really happens; hides which
  step the ad should fix.
- Directly followed by: fits a tight checkout; too strict for a
  considered purchase over days.
- Indirectly followed by plus Within: fits a booking journey over days.
- No funnel tool: fits a site under a few hundred visits a month; use
  a call log and a weekly count.
Why not the others: a default funnel hides entry and repeat buyers.

## Failure modes

- Judging on bounce rate alone. Fix: use event conversion; GA4 now
  reads bounce as the share of sessions that were not engaged [S63].
- Fixing the homepage when ads land on a form. Fix: trace by landing
  page.
- Ignoring the phone. Fix: call tracking, if absent, is the first fix.
- Reading step drop-off as lost people when a step is an event that
  never fired. Fix: check the tag first (the measurement pack).
- Comparing an open and a closed funnel as if the same.

## Worked example: Sahaab Skin Clinic

Booking page on a phone: about 2.6 MB, largest element at 4.6 seconds
(over 2.5), layout shift 0.18 (over 0.1) (fixture). Leaks, in value
order: slow page (demand lost before the form), no call tracking, reply
time of the front desk unknown, show-up 72 per cent. Agenda: compress
the 1.9 MB hero and defer the 160 KB chat widget; measure again in the
field; add call and WhatsApp click tracking; set a reply-time target;
add WhatsApp reminders to lift show-up toward 80 per cent (target; the
Faisal team confirms).
