# GA4 attribution settings: windows, defaults, counting

Verified: 2026-12-14 on Google Analytics Help [S37009][S37004] and
Google Ads Help [S37013]. Choices and checks are [judgment].

Read when a client asks why GA4 and Google Ads conversion counts
differ, which lookback to set, or how many times a key event counts.
The agency's choice of model and window is in [GA4 data settings](
ga4-data-settings.md); the model theory is in [attribution](
attribution.md).

## Settings and defaults [S37009]

| Setting | Values | Default |
|---|---|---|
| Reporting attribution model | data-driven; last click | per property |
| Channels given credit | Google paid; paid+organic | paid+organic |
| Lookback, `first_open`, `first_visit` | 30 or 7 days | 30 days |
| Lookback, other key events | 90, 60 or 30 days | 90 days |
| Click-through window | whole 1 to 90 days | per conversion |
| Engaged-view window | whole 1 to 30 days | 3 days |

- The model applies to history and future; it moves only event-scoped
  dimensions (Source, Medium, Campaign, Default channel group) in key
  event reports. Session and first-user dimensions do not move.
- The lookback applies to every model and key event, to session
  attribution, and to the future only.
- The click-through and engaged-view windows became free integers on
  11 August 2026; before that click-through was 1, 7, 14, 30, 60 or
  90 and engaged-view was fixed at 3 days. Set them under
  Advertising, Conversion management, Settings, or in Google Ads
  [S37004]. Any file that says "engaged-view stays at 3 days" is out
  of date.
- With paid and organic channels, window and counting for web
  conversions are managed from GA4, not Google Ads. App conversions
  always use Google paid channels [S37009].
- The Google Ads reports default to Google paid channels; GA4
  reports default to paid and organic. That alone splits counts.
- Time zones: GA4 uses the property time zone, Google Ads the account
  time zone. Compare "All conv." columns, not "Conversions" [S37009].

## Counting methods [S37013]

- Google Ads, per conversion action: Every (each conversion after a
  click counts) or One (one per click). Example: 3 hotel bookings and
  2 car bookings from one click, as two actions: Every counts 5; One
  counts 2. A change applies to future conversions only.
- GA4 key events have a "Counting method" setting that matches Ads by
  default [S37009]; the option names were not shown in the text read
  today [unverified]. Check the screen before quoting them.
- Rule: purchases count every time, with a unique `transaction_id`;
  leads count once per click or session [judgment].

## Checks

1. Before comparing GA4 with Ads, list for each conversion the
   channel setting, window, counting and time zone on both sides.
   Done when each difference has a cause or is zero.
2. A window change moves figures from the day it is saved only; log
   the date and do not compare across it [judgment].
3. A 14-day-cycle service (clinic booking): click window 30, not 7,
   so the second visit still gets credit [judgment].
