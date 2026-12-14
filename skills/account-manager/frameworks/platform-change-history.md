# Platform measurement changes, dated

Read before you explain a break in a trend, a gap between platform and
CRM, or a lost report column. Facts as read on 2026-12-14; the vendor
page wins if it has moved. The live API detail is in the platform
facts (`../platform-specs/ads/`, F2) and the measurement pack
(`../measurement/SKILL.md`, F8): this file is the dated history an
account manager needs to speak to a client.

## Dated changes

- 2025-06-10, Meta: breakdown queries starting over 13 months back no
  longer return reach and related fields (frequency, cost per
  reach); async jobs get 10 requests per ad account per day
  [S36400].
- 2025-06-10, Meta: `use_unified_attribution_setting` and
  `action_report_time` are ignored; the API mimics Ads Manager
  [S36409].
- 2025-12-17 to 2026-06-15, Google: the window that decides access to
  the old offline upload route (rule 6) [S36402].
- 2026-01-12, Meta: `7d_view` and `28d_view` return no data, all API
  versions [S36401].
- 2026-01-12, Meta: unique-count and hourly breakdowns keep 13 months;
  frequency breakdown 6 months; MMM breakdown async only; totals stay
  37 months [S36401].
- 2026-06-15, Google: new offline conversion and enhanced
  conversions for leads builds must use the Data Manager API [S36402].
- 2026-09-09, Google: legacy developer token sunset [S36402].
- 2026-10-14, Google Ads API v26: unified enhanced conversions
  setting; click-attributed conversions get their own enum value
  instead of UNKNOWN [S36403].

## Rules the dates give you

1. **Conversion dating.** Google's primary conversion columns report on
   the day of the click, not the day of the conversion. A click last
   week that converts this week sits in last week. "All conv. (by conv.
   time)" reports on the conversion day: use it when matching a
   client's bookings or a third-party tool [S36404]. Say which basis
   every figure uses.
2. **Legacy attribution models.** First click, linear, time decay and
   position-based are no longer supported by Google; conversion actions
   that used them were moved to data-driven. Last click remains
   [S36405]. The page gives no date: do not quote one. A trend that
   breaks when a model changed is restated, not explained away.
3. **Conversion windows (Google).** Defaults: click 30 days,
   engaged-view 3 days, view-through 1 day. Since 11 August 2026 the
   click window is any whole 1 to 90 days and engaged-view any whole
   1 to 30 ([measurement](../../measurement/ga4-attribution-settings.md)).
   A change applies only to conversions from that day
   on, never backwards [S36406]. A report taken before the window
   closed is interim.
4. **Meta windows.** After 2026-01-12 only 1d_click, 7d_click,
   28d_click, 1d_engaged_view and 1d_view remain, beside the account
   default. A view-based 7 or 28 day figure from an old report cannot
   be rebuilt from the API [S36401].
5. **Asynchronous jobs and quotas (Meta).** An async report can take
   up to an hour with retries. Reach with breakdowns beyond 13 months:
   10 async requests per ad account per day; past that, reach and its
   related fields are omitted. Break a large query by date range
   [S36400].
6. **Offline upload route.** Google: since 2026-06-15, new offline
   builds go through the Data Manager API. An upload via the old
   route fails with `CUSTOMER_NOT_ALLOWLISTED_FOR_THIS_FEATURE` if the
   project had no offline upload request between 2025-12-17 and
   2026-06-15 [S36402]. Imported conversions can take up to three
   hours to appear. Timestamps must not be in the future or older than
   the destination's look-back window [S36407]. Meta: offline events
   go through the Conversions API with a dataset; `event_time` up to 7
   days before sending, and one older event fails the whole request;
   store events within 62 days of the conversion [S36408]. The Meta
   legacy offline API's own end date was not found on a page read
   today: do not state one.
7. **Feature enablement.** Check the account's enhanced conversions
   setting before promising match-rate gains; from v26 it is one
   unified setting [S36403]. Ask the Marketing Analyst to confirm.

## Method

1. Test every condition at its edge: the last day of a window, a
   conversion the day before a model or window change, a request 7
   days and 8 days old. Done when the report states which side of the
   edge each figure is on.
2. Interim figures stay out of client wording: a figure inside its
   window, or inside a three-hour import delay, is "to date, to be
   restated on [date]", never a result.
3. Worked case. A client asks why May leads fell 20% after a platform
   change. Check the date against the table, restate April on the same
   basis, and tell the client the like-for-like change, not the raw
   one.

Invoices that carry platform spend: VAT treatment is in the
compliance pack (`../compliance/SKILL.md`, F4, UAE tax and invoices).
Sources: [sources.md](../sources.md), S36400 to S36409.
