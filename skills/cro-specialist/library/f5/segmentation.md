# Segmentation and cohort reading

Verified: 2026-12-14 on Google's segment builder page [S18115]: user,
session and event segments return different scopes of activity (a
session segment on purchase returns only that session's activity);
segments and audiences can show different user counts on purpose,
because an audience is not calculated retroactively and users leave
it over time.

Use when an average conversion rate hides the problem, before choosing
what to test, and when a test result must be read by who it helped.
Not a way to rescue a failed test by slicing it until something wins.

Decision rule: split by the question, not by the data: pick at most
four segments before looking, in a written list.

Map: the four cuts from "The cuts"; building them from "Building
segments"; test results from "Segments after a test"; choice from
"Choosing".

## The cuts

1. Device: phone, desktop, tablet. On UAE sites phones carry most visits
   and convert lower; read each on its own [judgment].
2. Source: paid search, paid social, organic, direct, WhatsApp, email.
   Intent differs more than any page change will.
3. New or returning: first visit versus a returning visitor; returning
   visitors often have already decided.
4. Landing page or entry point.
Also consider: language (Arabic or English), location (emirate), time
of day, and customer type (new or existing). Pick four, not ten.

Starting point: device by source. Depart: a lead-gen site with a
call-in route: use channel of contact. Trap: Simpson's paradox, where
the total rate rises while every segment falls because the mix moved
[judgment]; always show mix beside rate.

## Building segments

1. In GA4 a segment can be a user, session or event scope; the same
   condition returns different data under each [S5511]. Use session
   scope for "traffic from a campaign", user scope for "people who ever
   booked", event scope for one action.
2. Segments in Explorations are not the same as Audiences and can
   count differently [S5511]; state which was used.
3. Data thresholds can hide small rows; a segment under about 300
   sessions is direction only [judgment].
4. Name segments the same way each month so trend lines hold.
Done when each segment has a definition line, a scope and a size.

## Cohorts

1. Group users by first-visit week or first-purchase month.
2. Track return or repeat rate by week since the start.
3. Read the shape: a curve that flattens above zero means a retained
   core; one that falls to zero means no habit.
4. Compare cohorts across a change date; a new cohort that returns less
   than the old points to the change or to a worse traffic mix.
Starting point: 8 weekly cohorts. Depart: a low-frequency purchase
(furniture, a car service): use quarterly cohorts. Trap: comparing a
cohort still maturing with a complete one.

## Segments after a test

A pre-registered segment (written in the
[experiment plan](../../playbooks/experiment-plan.md)) can be read; any
other is a lead for a new test. Reading ten segments gives a false
winner about 40 percent of the time at the 5 percent level (1 minus 0.95
to the 10th power) [judgment, arithmetic]. If a segment moves the
opposite way from the total, test it as its own hypothesis.

## Choosing

- Device and source: fits first diagnosis of any site; always.
- New versus returning: fits sites with repeat buyers; not a lead-gen
  site with a one-time decision.
- Cohorts: fits subscription, repeat purchase, app; not a one-off
  property viewing.
- Behavioural segments (viewed price list, used search): fit a site
  with 10,000 or more sessions a month; below that sizes get too small.
- Customer-type segment from CRM: fits a client with a clean CRM
  ([lead quality](../../frameworks/benchmarks-and-lead-quality.md)).
Failure modes: segments that overlap and double count; reading rates
on segments of 40 sessions; tests designed around a segment never
sized. First check on a flat result: was the winning segment named in
advance?
