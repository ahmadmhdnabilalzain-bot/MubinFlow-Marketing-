# API versions with sunset dates, and the Meta account spending limit

Verified: 2026-12-14. Read when a plan, report build or data pipeline
names an API version, when a client's tooling stops returning data, or
when a Meta account stops spending with budget left.

Shared facts (the limit's overspend rule, both Meta version tables
with their own expiry dates) are kept in the platform-specs pack: [Meta
delivery limits](../../../platform-specs/ads/meta-delivery-limits.md).
Open it before you state either to a client; the lines below are the
lead's working summary.

## Google Ads API (read 2026-12-14) [S39007]

Latest: v26 (released 14 October 2026); minor release v26.3 on 9
December 2026. Each version is sunset about 13 months after its own
release; a month-only date means it can happen any day in that month.

- v23: released 28 January 2026; sunset February 2027.
- v24: released 22 April 2026; sunset May 2027.
- v25: released 22 July 2026; sunset August 2027.
- v26: released 14 October 2026; sunset November 2027.
- v27: planned January 2027; sunset February 2028.

Rule: a pipeline or dashboard connector on v23 needs an upgrade plan
by the end of 2026; one on v24 by spring 2027. New work starts on v26.
Google states a project makes at most two upgrades a year, and may skip
a version (N to N+2) [S39007].

## Meta Marketing API (read 2026-12-14) [S39008]

Marketing API versions have their own table; the Graph API table has
other expiry dates, so read the one for ads.

- v27.0: released 4 November 2026; expiry not yet set.
- v26.0: released 29 July 2026; expiry not yet set.
- v25.0: released 18 February 2026; expires 23 February 2027.
- v24.0: released 8 October 2025; expires 10 November 2026.
- v23.0: released 29 May 2025; expired 9 June 2026.

Check: today (14 December 2026) a tool on v24.0 is past its expiry and
a tool on v25.0 has about 10 weeks. Treat either as a defect to fix
this week. What an expired version returns is not stated on the page
read; test the call rather than assume [unverified].
Version v26.0 also removed poll creatives and the Messenger stories
placement from new ad sets [S39008].

Where the Graph API table and the Marketing API table disagree (v25.0
expires 29 July 2028 in the Graph table, 23 February 2027 in the
Marketing table; v24.0 18 February 2028 and 10 November 2026), state
both and the full table in [Meta delivery limits](
../../../platform-specs/ads/meta-delivery-limits.md); the Marketing
table governs a Marketing API call,
since both pages were read on the same day and the ads page is the one
for ad endpoints [S39008].

## Meta account spending limit [S39009]

The ad account object carries `spend_cap` and `amount_spent`:

- `spend_cap`: the maximum the account may spend; when reached, all
  delivery stops. A value of 0 means no cap. A new cap counts only
  spend after the moment it is set [S39009].
- `amount_spent`: spend measured against the cap; with no cap it is the
  total [S39009].
- Setting `spend_cap_action` to `reset` sets `amount_spent` back to 0;
  `delete` removes the cap [S39009].

Rules:

1. The limit is a lifetime figure, not a monthly one. It does not
   reset itself on the first of the month; someone must reset it or
   raise it, or delivery stays stopped [S39009].
2. After setting or raising a cap, expect it to count from that moment
   only; compare `amount_spent` with the plan, not with the
   invoice [S39009].
3. Monthly control: diarise a reset on the first of each month if the
   client wants a monthly ceiling, or set the cap at the cumulative
   plan itself and raise it monthly. Add no margin: Meta's own example
   sets the limit equal to the monthly budget [S40500]. The plus 10%
   rule belongs to lowering a lifetime budget [S40501]. Put the owner
   and date in the optimisation plan.
4. A zero-spend alert with budget left: read `spend_cap` and
   `amount_spent` first, before touching bids or creative.
5. How far spend can run past the limit before the pause is not
   published: say so, quote no figure, and set the limit below the
   client's true ceiling ([Meta delivery limits](
   ../../../platform-specs/ads/meta-delivery-limits.md), "Spending
   limits", S39408) [unverified].
6. Never set the cap lower than the remaining plan; a cap is a
   safety ceiling, not a pacing tool ([risk controls](
   ../../frameworks/risk-controls.md)).

The account spending limit help page did not open as text; the
rules above rest on the API reference. The Ads Manager screen may word
the reset differently; check it on the day [S39009].
