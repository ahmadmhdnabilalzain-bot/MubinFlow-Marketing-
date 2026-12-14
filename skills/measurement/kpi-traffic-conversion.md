# KPIs: traffic and conversion

Verified: 2026-12-14. Analytics products rename metrics often; re-check
the cited page before quoting.

Use to define sessions, engaged sessions, click-through rate, the
conversion-rate variants and lead-quality metrics. Companion files:
[reach and engagement](kpi-reach-engagement.md),
[cost, revenue and retention](kpi-cost-revenue-retention.md).

## Map

- Lines 22-60: sessions, users, engaged sessions.
- Lines 61-82: clicks and click-through.
- Lines 83-102: conversion rate.
- Lines 103-141: which conversion rate.
- Lines 142-159: lead quality.
- Lines 160-168: site experience metrics.
- Lines 169-176: what to do when figures differ.
- Lines 177-188: what usually goes wrong.

## Traffic (Google Analytics 4 definitions)

- **Session**: a period of user activity; 30 minutes without activity
  ends it by default [S56].
- **Total users** = unique users who triggered any event. **Active
  users** = unique users with an engaged session or a first visit-type
  event; this is the "users" in standard reports. **New users** =
  first visit or first open [S57].
- **Engaged session** = a session that lasts longer than 10 seconds, or
  has a key event, or has two or more page or screen views [S55].
  `first_visit`, `first_open` and `session_start` are excluded when
  engaged sessions are counted, even as key events [S31401].
- **Engaged-session rate** = engaged sessions / sessions. GA4 labels
  it "engagement rate"; the dictionary calls it engaged-session rate so
  it cannot be confused with the social engagement-rate variants (see
  [reach and engagement](kpi-reach-engagement.md)). **Bounce rate** =
  1 - engaged-session rate, the inverse [S55]. Do not compare with the old
  Universal Analytics bounce rate, which was single-page sessions.
- **Key event**: an event marked as important to the business. It is the
  renamed "conversion" inside analytics; "conversion" now means an action
  used for ad measurement and bidding [S58]. Count once per event
  (recommended) or once per session (legacy); a change applies going
  forward only [S59].
- **Average engagement time** counts time the page is in focus
  (the page read on 2026-12-14 defines user engagement, not the average
  formula; see below) [S14343].
- **Channel**: assigned by the default channel group rules from source
  and medium. Direct = source "(direct)" with medium "(not set)" or
  "(none)"; Organic Search = a listed search site or medium "organic"
  [S66]. Wrong or missing UTMs push traffic into Direct or Unassigned
  (see [UTM convention](utm-convention.md)).
- **Direct** is a residual: links without tags, redirects that strip
  parameters, shorteners, typed URLs, documents, and ad blockers can all
  land there [S87]. **(not set)** appears when Ads is not linked,
  auto-tagging is off, UTMs are incomplete or the session start event
  is missing [S88].

Reports also hide small rows with data thresholds, which cannot be
adjusted [S83], and use sampled data when an exploration exceeds the
query quota (10 million events on standard properties) [S84]. Standard
reports are not sampled.

## Click metrics

- **Clicks** (Google Ads): counted when someone clicks the ad, even if
  the visitor never reaches the site [S124]. A gap between ad clicks
  and analytics sessions is normal: explain it when it exceeds 20
  percent [judgment].
- **Click-through rate (CTR)** = clicks / impressions. Name the click
  type. Meta's link CTR is link clicks divided by impressions
  [S16514]; "clicks (all)" adds clicks on the Page name, likes,
  comments, shares, profile visits and photo or video expansion, so
  a CTR (all) is higher than link CTR for the same ad [S16515].
  Use link-click CTR for traffic and conversion work.
- **Search Console CTR** = clicks / impressions for organic results; a
  click is a visit from Google to the site, an impression a result
  appearing [S32]. Average position is the topmost result averaged [S32].
  Anonymised queries are missing from query tables but included in
  totals unless a query filter is used [S33].
- **Impression share** (Google Ads) = impressions / total eligible
  impressions [S91].
- **Landing page view** (Meta) = the page actually loaded; link clicks
  minus landing page views is the load-failure gap. A gap above 20
  percent signals slow pages or a redirect problem [judgment].
- **LinkedIn clicks** are the chargeable clicks for the objective [S18].

## Conversion

- **Conversion** (agency term) = a completed action that the business
  values and that is recorded as a key event (see
  [event taxonomy](event-taxonomy.md)). Say whether a figure counts
  primary conversions only. In Google Ads, primary conversion actions
  feed bidding and the Conversions column; secondary ones are
  observation only and appear in "All conv." [S75].
- **Counting**: Google Ads "Every" counts each conversion after a click
  (use for sales); "One" counts one per click (use for leads) [S67].
  Counting "Every" on a lead form inflates lead counts and cost per lead
  is understated.
- **Conversion rate (Google Ads)** = conversions / eligible interactions
  (clicks) [S90]. **View-through conversions** = the person saw but did
  not interact, then converted; "All conversions" adds secondary and
  view-through [S90].
- **Windows**: Google Ads click-through default 30 days (up to 90),
  engaged-view default 3 days (1 to 30), view-through default 1 day
  [S68][S37004]. Meta
  windows are in [attribution](attribution.md).

### Conversion-rate variants

All divide a count of conversions by a base. Name the base.

**Default for client reports**: session conversion rate for the site
and landing pages (sessions with the primary conversion / sessions);
show click conversion rate only beside paid results, labelled as the
ad platform's rate. Use user conversion rate for long-consideration
businesses when asked.

1. **Session conversion rate** = sessions with the conversion /
   sessions. The analytics default for site performance.
2. **User conversion rate** = users who converted / users, over a
   period. Better for long consideration (clinic, advisory).
3. **Click conversion rate** = conversions / ad clicks. The ad
   platform's rate; it measures the ad-to-conversion path, not the site.
4. **Visit-to-lead and lead-to-sale rates**: stage rates in the funnel;
   multiply them to get the end-to-end rate (see
   [funnel metrics](funnel-metrics.md)).
5. **Micro-conversion rate**: add to cart, click to call; leading
   indicators, never reported as the result.

Worked example (Daleel Home Care, fictional month): 5,200 ad clicks;
4,600 landing page views; 3,900 sessions; 3,400 engaged sessions; 410
form leads; 140 click-to-call taps; 95 WhatsApp starts.
- Click-to-landing-view = 4,600 / 5,200 = 88.5 percent (11.5 percent
  loss).
- Engaged-session rate = 3,400 / 3,900 = 87.2 percent.
- Form conversion rate = 410 / 3,900 sessions = 10.5 percent.
- All lead actions = 410 + 140 + 95 = 645; per session 16.5 percent.
- Reporting only the form conversion rate hides 36 percent of leads
  (235 of 645). Count every lead channel as a conversion and
  de-duplicate when one person uses two.

When the standard move is wrong: do not optimise for the form
conversion rate on a business that takes most leads by phone and
WhatsApp; track those or the landing page will be judged on a minority
of results.

## Lead quality

- **Qualified lead** = a lead meeting criteria agreed with the client
  and written in the measurement plan. Examples from the fixtures:
  Tharwa: company with turnover of at least AED 3 million that has
  booked a discovery call. Sahaab: a booked consultation by a person in
  the service area with a valid phone number.
- **Qualified-lead rate** = qualified leads / leads.
- **Show rate** = attended appointments / booked appointments.
- **Lead response time** = minutes from submission to first human
  contact. A cost per lead gain is wiped out by slow response
  [judgment]; set an alert at the client's service standard.
- **Spam and duplicate rate** = junk leads / leads; above 10 percent
  signals form or traffic-source problems [judgment].
- **Lead-to-customer rate** and **time to close**: from the CRM, via
  offline import where the ad platform needs them (see
  [tracking stack](tracking-stack.md)).

## Site experience

- **Core Web Vitals**: Largest Contentful Paint 2.5 seconds or less,
  Interaction to Next Paint 200 milliseconds or less, Cumulative Layout
  Shift 0.1 or less, each at the 75th percentile of page loads, split by
  mobile and desktop [S40]. The targets were read again on web.dev
  on 2026-12-14: 2.5 seconds, 200 milliseconds and 0.1 [S19506].
- Speed matters to conversion, but the size of the effect is from case
  studies, not a law; do not promise a lift from a speed fix.

## When two figures disagree

Before comparing figures from two reports, follow [reconciling
reports](reconciling-reports.md): same definition, period, zone,
scope, window and counting rule first; totals of unique counts (reach,
frequency) never add up across levels. Tolerances are in the
[data-quality checklist](data-quality-checklist.md).

## Failure modes and first checks

- Conversion rate drops overnight: check tracking first (tag removed,
  consent banner change, thank-you page changed), then traffic mix,
  then page changes. See
  [data-quality checklist](data-quality-checklist.md).
- Rate rises while leads fall: the base fell faster than conversions;
  look at sessions.
- A very high click conversion rate (above 25 percent for leads):
  duplicate firing or a thank-you page reloaded [judgment].
- Engaged-session rate collapses to near zero: the tag fires on a single
  event; session start or page view is missing [S88].

## Engagement, read again on 2026-12-14

Google's engagement pages [S14343][S14344]:
- User engagement is the time a page is in focus or an app screen is
  in the foreground. The time is stamped in `engagement_time_msec`
  and added to the next collected event; it is sent when the visitor
  moves away from the page, closes the tab, goes to the background or
  the app crashes. If there was no engaged time since the last event
  the parameter is left out [S14343].
- An engaged session lasts over 10 seconds, or has a key event, or
  has 2 or more page or screen views; engagement rate is the share of
  sessions that are engaged and bounce rate is its opposite
  [S14344]. An `is_engaged_session` marker was added to all events to
  make the figures more accurate [S14344].
- Most reports do not show engagement rate and bounce rate by default;
  an Editor or Administrator adds them to a detail report [S14344].
- Average engagement time per active user: Google's metric list
  defines it only as the average time the app was in the foreground
  or the site had focus, and prints no division [S19505]. Treat it
  as total engaged time over active users, and check it against an
  export before quoting a formula to a client [judgment].

## Choosing

- Content or blog page: engagement time and scroll depth; bounce rate
  alone misleads, since a one-page read that satisfies counts as
  engaged only after 10 seconds.
- Lead page with a short form: key event rate per session, not
  engagement time.
- Comparing with old Universal Analytics bounce: do not.
- WhatsApp-first site: sessions that end on a tap to WhatsApp are
  engaged only if the tap is a key event; define it first.

## Traps

- Cutting a "10 second" visit as a bounce when the page answered the
  question in 6 seconds and a call followed.
- Reporting average engagement time of a page that auto-plays video.
- Using engagement rate as a conversion proxy.
