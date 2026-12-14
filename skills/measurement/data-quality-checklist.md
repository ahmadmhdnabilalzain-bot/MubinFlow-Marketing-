# Data-quality checklist

Verified: 2026-12-14. Every tolerance is the agency's working rule and
says so; the vendor figures it cites (20 and 2 percent, 1,000 units,
48 to 72 hours, 50 percent of pixels) were re-read today [S18015]
[S18016][S18017][S18018].

Run before trusting, sending or building a decision on any report,
dashboard or export. Each item passes or fails on evidence. A fail is
recorded in the report's notes with its size and what it does to the
conclusion. Run the full list at onboarding and each quarter; run the
daily subset every day (marked D).

## Map

- Lines 22-45: is tracking alive and complete.
- Lines 46-59: can sources and channels be told apart.
- Lines 60-75: are the figures comparable.
- Lines 76-98: do the sources reconcile.
- Lines 99-110: is the statistics sane.
- Lines 111-119: governance.
- Lines 120-138: publisher and ad-server counts.
- Lines 139-233: how wide a gap is allowed.
- Lines 234-240: how to record the outcome.
- Lines 241-end: what usually goes wrong.

## A. Tracking is alive and complete

1. (D) Every primary conversion recorded at least one event in the last
   24 hours, or the client had no activity (evidence: platform event
   list with timestamps).
2. Each primary conversion fires once per real-world action. Test by
   submitting a test lead and a test order; the count rises by one in
   the analytics debug view and in each ad platform.
   Double-fire check on live data: a conversion count about double
   its sibling events (purchases near twice begin-checkout, leads near
   twice form-start, or one order id on two rows) points to a tag
   firing twice; find the two sources before any other reading
   [judgment].
3. Conversion values are in the right currency and match the order
   system within 2 percent on the same dates [judgment].
4. Order or lead identifiers are unique: no repeated transaction id in
   the period.
5. Tag coverage: a crawl of 20 pages or the full set of templates shows
   the tag manager container on every page, including the thank-you page,
   the booking page and any subdomain or checkout domain.
6. Cross-domain: a session crossing from the site to the checkout or
   booking domain keeps its source (landing source equals purchase
   source in a test).

## B. Sources and channels are identifiable

7. Share of sessions in unassigned or direct is within the client's own
   normal range; a jump of more than 10 points week on week signals
   broken tagging or stripped parameters [judgment].
8. All paid links carry the agreed UTM set; sample 20 live ads per
   channel and parse them against [UTM convention](utm-convention.md).
9. Source and medium values are lowercase and from the controlled list;
   the list of distinct values has no near-duplicates.
10. Campaign names in platforms match the naming pattern
    ([naming conventions](naming-conventions.md)).
11. Internal traffic, agency and staff IPs, and test orders are
    excluded or labelled.

## C. Comparability

12. Same date range, time zone and currency across all sources. UAE
    clients: set every platform and the analytics property to Gulf
    Standard Time (UTC+4) and AED, or convert and say so. The
    client's statement of a file's time zone beats a column name
    ("UTC" or "local" in a header can be wrong). Test it with an
    anchor event: one known order or lead at a known clock time; the
    hour it shows in the file gives the offset [judgment].
13. Attribution settings written next to every platform number
    (click and view windows, model).
14. Both sides of a ratio come from the same system and period:
    spend and conversions from different windows give false cost per
    acquisition.
15. Partial days and open attribution windows are marked provisional.

## D. Reconciliation

Procedure and the rules for adding totals: [reconciling reports](
reconciling-reports.md).

16. Platform spend equals the billed invoice or card statement within 2
    percent (media spend rarely reconciles to the cent because of tax
    and credit timing) [judgment].
17. Analytics purchases or leads vs the order system or CRM: gap
    explained. Typical sources: consent loss, ad blockers, failed
    payment events, cancelled orders, offline sales (see
    [consent and privacy](consent-and-privacy.md)).
18. Platform-claimed conversions vs analytics and vs the client's
    records: record the three numbers and the ratio each month; a
    sudden change in the ratio signals a tracking or attribution change
    (see [attribution](attribution.md)).
19. Browser and server event counts agree within the expected overlap
    and the de-duplication rate is high (see
    [server-side events](server-side-and-dedup.md)).
    Where the overlap between two sources is unknown, report the
    floor (the larger single source) and the ceiling (the sum), not
    the ceiling alone [judgment].

## E. Statistical sanity

20. The sample behind a rate is shown; a rate on fewer than 100
    events is flagged as unstable [judgment].
21. A test's allocation matches the design (sample-ratio mismatch
    test; see [test statistics](test-statistics.md)).
22. No change in definition, tracking or site template during the
    period; if there was, it is logged and the period split.
23. Outliers checked: one huge order or a bot burst can swing an
    average. Report the median beside the mean when values are skewed.
24. Seasonal events and outages in the period are annotated.

## F. Governance

25. Who can edit conversions and the tag container is a short list; a
    change log exists with dates (this explains most "sudden" changes).
26. Consent banner behaviour tested on the live site in the last
    quarter: reject-all blocks ad tags; accept fires them.
27. The measurement plan is current: events, parameters and owners match
    what is live.

## G. Publisher and ad-server counts (direct and display buys)

28. Both counters are compared on one basis: same dates, Gulf
    Standard Time, same placements, same metric (served, rendered,
    viewable). Compare generated reports, not the live screen; a
    platform screen can move for 48 to 72 hours [S301].
29. The count that bills is named on the order, with a tolerance and
    a tie-break. Without it, no dispute is settled.
30. Each tag has a cache-buster and a test impression and click logged
    on both counters before launch [S305].
31. The gap between the publisher's count and the third-party count is
    recorded each week, with direction and size. Clicks with few
    impressions point to a click tracker used as an impression
    tracker [S303].
32. Verification vendor invalid-traffic and viewable rates are in the
    report with the vendor's definition; a viewable impression is at
    least half of the pixels for one second (display) or two seconds
    (video) [S309].

## Tolerances (the one reference for all packs)

Each line: the two figures compared; the tolerance; when a wider gap is
expected; what to do above the tolerance; the basis. Every figure below
is the agency's working rule [judgment], not a platform or legal figure,
and every row says so. They apply to a full month or a full week, never
a single day.

- **Platform export total against the platform's own screen total**:
  0.5 percent. Wider: the export ran before late conversions or
  adjustments settled. Above it: re-pull, check date range, time zone
  and filters; if it persists, report the platform as the source of
  record and note the gap. Basis: agency working rule.

- **Platform spend against the invoice or card statement**: 2 percent.
  Wider: tax, currency conversion, credits, billing-threshold timing,
  invoices that straddle a month end. Above it: collect the missing
  invoices and credit notes, check currency; above 5 percent, tell the
  account manager before reporting spend. Basis: agency working rule.

- **Order value in analytics against the order system**: 2 percent.
  Wider: shipping or tax included in value, discounts, refunds. Above
  it: check how `value` is built ([event taxonomy](event-taxonomy.md)).
  Basis: agency working rule.

- **Server events against orders (or confirmed leads)**: 5 percent.
  Wider: events for unpaid or later-cancelled orders. Above it: find
  the missing or extra sends in the server log. Basis: agency working rule.

- **De-duplicated platform total against orders**: 5 percent over the
  order system and up to 1.1 times the larger source (see
  [server-side events](server-side-and-dedup.md)). Above it: partial
  failure of de-duplication. Basis: agency working rule.

- **Analytics purchases against orders**: 10 percent under. Wider:
  consent loss, blockers, cash-on-delivery confirmation flows, failed
  payment returns. Above it: audit tags and the consent banner; above
  25 percent treat tracking as broken and make no budget decision from
  it. Basis: agency working rule.

- **Analytics leads or bookings against the CRM or booking system**: 15
  percent. Wider: phone and WhatsApp leads with no form, duplicates,
  spam filtered out in the CRM. Above it: add call and chat tracking;
  de-duplicate; compare per source. Basis: agency working rule.

- **Platform-claimed conversions against the system of record**
  (orders; confirmed leads in the CRM; bookings in the booking system).
  - Compared: the sum of the conversions every ad platform claims in the
    period (name each window), divided by the system of record's count
    for the same period. Call it the claim ratio.
  - Normal: 1.0 to 1.3 (long windows, view-through credit and
    overlapping channels explain up to a third over).
  - Report with a caveat: above 1.3 up to 1.5, only after the two
    checks below.
  - Not reported: above 1.5, or any one platform claiming more than the
    system of record holds. Report the system-of-record figures and
    blended efficiency only, and do not quote platform ROAS or cost per
    acquisition to the client until fixed.
  - First two checks, in order: (1) windows: list every platform's
    click and view window and bring them to one comparable setting
    ([attribution](attribution.md)); (2) duplicates: test for one
    action counted twice, by two tags, tag plus import, or browser plus
    server events without a shared id
    ([server-side events](server-side-and-dedup.md)).
  - Basis: agency working rule.

- **Sessions against ad clicks (same period, same channel)**: sessions
  at least 80 percent of clicks. Wider gap: slow landing pages,
  in-app browsers, redirects, consent-blocked tags, invalid clicks.
  Below 80 percent: test page speed and redirects; below 70 percent
  treat as a tracking or page fault. Basis: agency working rule.

- **Link clicks against landing page views (Meta)**: landing page
  views at least 80 percent of link clicks. Wider: slow pages. Same
  actions as for sessions. Basis: agency working rule.

- **Daily lead counts against the ad platform's own count**: 10 percent
  over a week. Above it: check counting method (every or one) and
  duplicate firing ([KPIs: traffic and conversion](kpi-traffic-conversion.md)).
  Basis: agency working rule.

- **Publisher or ad-server count against the agency's third-party
  count (display and video buys)**: 10 percent on billed units as a
  starting rule written on the order. One major ad platform treats
  up to 20 percent as normal between its own server and a third-party
  count, and under 2 percent where its own tag type coordinates counts
  [S300][S302][S18015]. Wider: chained servers, a missing cache-buster, a
  different counting point (request, download or begin to render),
  low volume (under 1,000 units), different invalid-traffic filters,
  time-zone cut-off. Above it: follow the ladder in the paid-media
  pack's discrepancy framework: same basis, tag check, then evidence
  pack to the publisher while the campaign is live. Basis: platform
  help pages for the 20 and 2 percent figures; the 10 percent starting
  rule is agency working rule [judgment].

## Choosing

- A search or social client with an order system: the claim ratio and
  the analytics-to-orders tolerance decide whether platform ROAS can
  be quoted at all.
- A display or video buy with a third-party ad server: the counting
  rows. Under 1,000 units a discrepancy cannot be investigated, so do
  not open one [S18016].
- A client with phone and WhatsApp leads: the 15 percent lead row, not
  the 2 percent order row.
- A figure under 48 to 72 hours old: preliminary; check it later
  from a generated report, not the interface [S18017].
- Daily subset for a fault check; the full list at onboarding and each
  quarter. A full list every day does not suit a small account.

## Result

Mark each item pass, fail or not applicable. Any fail on items 1 to 6
or 17: stop, fix tracking, and do not make a budget decision from
that data. Any fail in 7 to 15: report with the caveat stated. Fails in
16 to 32: fix at the next sprint and record the risk.

## Failure modes

- A dashboard that looks smooth because data is missing: a flat line at
  zero reads as stable. Check for gaps before reading the trend.
- Trusting a platform's own "healthy" indicator: a tag can report
  active yet fire on the wrong event. Verify with a test action.
- Fixing the symptom: a spike in direct traffic is a cause to find
  (lost parameters, redirects), not a result to report.
