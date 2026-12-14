# Playbook: tying organic search to leads, pipeline and revenue

Trigger: a client asks "what is SEO worth?"; a new client with page-view
tracking only; a quarterly forecast; a finance or board review. Inputs:
`measurement-plan`, `client-brief`, Search Console, GA4, the CRM or lead
sheet, `budget-allocation`. Output: an attribution map, a Looker Studio
or sheet dashboard spec, and a forecast range for the `ranking-report`.
Read [forecasting and testing](../frameworks/forecasting-testing.md) and
[KPIs](../frameworks/kpis-share-of-search.md); KPI names come from the
`measurement` pack. Verified: 2026-12-14.

## What a senior does

Connect four counts that live in four systems: search clicks (Search
Console), sessions and events (GA4), leads (form, call, WhatsApp), and
closed revenue (CRM or the owner's sheet). Agree the definition of a
qualified lead in writing first (Tharwa: a company with at least AED
3 million turnover that booked a discovery call). Report outcomes, then
visibility; never revenue claimed from sessions alone.

## Step 1: define events and the lead

1. List the conversion events: form sent, call click, WhatsApp click,
   booking, checkout. Mark the ones that matter as key events in GA4.
   [S135] Test each yourself. Done when a test lead appears in GA4 and
   in the CRM.
2. A WhatsApp click is an intent signal, not a lead; count the lead when
   a conversation starts and a person logs it. Say so in the report.
3. Qualified lead rule and stage names agreed with the client; no
   reporting before sign-off ([first 90 days](first-90-days.md)).

## Step 2: carry the source into the CRM

1. Capture at the form: landing page, first referrer, UTM values if
   any, the GA4 client ID and session ID as hidden fields, held under
   the client's consent rules (`cookies-and-tracking.md` and
   `data-protection.md` in compliance). Done when a test lead record
   shows the source fields.
2. Phone: dynamic number swapping per channel, or a separate tracking
   number for organic, as a secondary number only; log call outcomes.
3. WhatsApp: a tagged link per source where the platform allows, and a
   field in the lead log for "how did you find us".
4. Rule: organic leads are those whose first or last non-direct visit
   was Organic Search in GA4 and, for calls and WhatsApp, the logged
   source; state the model in the method note. Brand and non-brand are
   split by landing page and query
   ([KPIs](../frameworks/kpis-share-of-search.md)).

## Step 3: send offline outcomes back

When the CRM knows which leads qualified or closed, send those events
into GA4 so reports show organic quality, not only volume:
- Measurement Protocol sends server or offline events with the client
  ID and measurement ID. [S137]
- Event data import uploads a CSV of offline events; an event with no
  matching session shows as "(unassigned imported)", and data takes up
  to 24 hours to appear. [S136]
Done when a qualified lead imported from the CRM appears under the right
landing page and channel. Consent applies; send only what the consent
state allows; consent banners reduce measured sessions, so compare with
Search Console clicks. [judgment]

## Step 4: the dashboard

Looker Studio (a free dashboard tool) connects to Search Console through
two tables: Site Impression (by property) and URL Impression (by page);
they aggregate differently, so keep them in separate data sources and do
not add them. [S134] Anonymised queries do not appear in query rows. [S134]
Spec (the agent writes it; a person builds or the app's dashboard
holds it):
- Row 1: leads, qualified leads, revenue by month, organic only.
- Row 2: non-brand clicks and impressions (Search Console), by
  language.
- Row 3: organic landing pages with conversions and cost to serve.
- Row 4: indexed pages, vitals pass rate, rankings share top 3 and 10.
- Notes: method, event definitions, date of last data pull.
For history beyond 16 months or row limits, use the Search Console bulk
export to BigQuery where the client has a cloud project. [S101][S109]

## Step 5: value per lead and forecast

1. Value per qualified lead = close rate x average first-year revenue
   (x gross margin for contribution). For service fixtures use gross
   margin as contribution margin and say so.
2. Forecast leads from clicks: clicks x organic conversion rate x
   qualified share, with scenarios from the ranking forecast (low, base,
   high) and the 3 to 6 month delay for new content. [judgment]
3. Show cost: retainer plus content, design and development hours;
   payback = cost / monthly contribution from organic leads.
4. State the lead lag: with a 30 to 60 day cycle, report revenue by
   cohort of enquiry month, not by close month.

Worked example (Tharwa Advisory; figures from the fixture, scenarios
illustrative): 22 per cent of qualified leads become clients at an
average AED 30,000 a year; margin 52 per cent. One qualified lead is
worth 0.22 x 30,000 = AED 6,600 first-year revenue, AED 3,432
contribution. If organic adds 5 qualified leads a month in the base
scenario, that is about AED 33,000 revenue and AED 17,160 contribution
for each month's cohort, in the first year. Payback is the agreed monthly SEO
cost divided by that contribution; the fixture states no SEO cost, so the
example stops at contribution. The low scenario of 2 leads gives 0.44 clients,
about AED 6,864 contribution for each cohort. The report shows both scenarios
and the leading indicators that would tell which one is happening.

## Decision points

- Few leads (under about 20 a month): do not report conversion-rate
  percentages by page; report counts and stories.
- No CRM: a shared sheet with source fields is enough; start it now.
- Consent causes gaps: report modelled and measured separately.
- Brand-heavy organic: show non-brand leads separately so SEO is not
  credited for demand created elsewhere.
- Do not claim last-click revenue for assisted informational content;
  show assisted conversions as such.

## Tools and how this agent gets the result

- Search Console and GA4: read through `platform_read` where the client
  linked them; otherwise a person exports. [tools](../tools.md)
- CRM and call logs: the client's export or a person's entry; the
  agent does not log into the CRM.
- Looker Studio: a person with a Google account builds or edits it from
  the spec; the agent cannot open it. The agent can produce the same
  tables as a sheet or an artifact.
- Imports into GA4 (Measurement Protocol, event import): prepared by the analyst
  or developer; sending is a change to the client's live analytics, so it is
  prepared for the client's release (release level, LEDGER 4a).


## Settings read 2026-12-14

- GA4 data retention: user-level and event data can be kept 2 or 14
  months on a standard property (26 or 38 on 360); this setting limits
  explorations, not the standard reports, so export the data you need
  for a 16-month view before it expires [S14068].
- Search Console shows 16 months of performance data; the bulk export
  to BigQuery is a daily scheduled export of all data except anonymised
  queries [S14013]. Together the two give a history that GA4 alone
  cannot.
- Search Console clicks and GA4 sessions are different counts and will
  not match; join by landing page and week and report the gap
  [S14001].

## Advanced methods

1. Funnel table by landing page: clicks, sessions, key events, leads,
   qualified leads, closed revenue, each from its own system, with the
   conversion rate between steps.
2. Lead-to-revenue lag. Measure the median days from first organic
   session to closed deal on the client's last 20 deals; use it to
   shift revenue against the month of the click.
3. Assisted view. Count organic as first or assisting touch where the
   CRM keeps a source field; report both, never summed.
4. Range forecast: clicks range x conversion range x close rate range x
   average value range; show low, base and high with the assumption
   list.
5. Sensitivity table: which input changes the answer most; spend effort
   to firm that input.
6. Data contract: field names, owners and refresh times for the
   dashboard, in one page.

## Choosing

- Brief: lead-gen firm with a CRM. Funnel table through to revenue.
- Brief: shop with GA4 ecommerce. Revenue by landing page and a range
  forecast; check consent loss.
- Brief: no CRM. Count leads from a form export and a call log; mark
  revenue "not measured".
- Brief: board asks what SEO is worth. Show money won with the method,
  range and caveats; not sessions.

## Failure modes

- Counting sessions as leads. Detect: no CRM record behind the number.
- Mixing site and URL impression tables. Detect: totals differ from
  Search Console.
- Reporting revenue by close month with a long cycle. Detect: months
  with no revenue then spikes.
- A forecast with one number. Detect: no scenarios, no assumptions.
- Consent changes read as ranking changes. Detect: clicks stable,
  sessions fell.

## Effort

Setup and mapping 2 to 4 days; monthly 2 to 4 hours [judgment].
