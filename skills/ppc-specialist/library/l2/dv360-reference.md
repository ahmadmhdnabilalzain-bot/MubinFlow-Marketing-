# Display & Video 360: insertion orders, line items, Floodlight, deals

Use when a client or media owner needs programmatic buying through
DV360, or you must read a DV360 plan. Strategy and brand safety are
in [programmatic](../../playbooks/programmatic.md); IOs and traffic
sheets are in [IO terms](../../frameworks/insertion-order.md).
DV360 needs a licence or agency seat: "needs the owner". Nothing here
was run in an account.

Decision rule: set the objective and KPI at the insertion order, the
inventory and targeting at the line item, and conversions through
Floodlight; test a deal with a small budget before a big commitment.

Map: structure from "Structure"; line items from "Line item types";
conversions from "Floodlight"; deals from "Deals".

## Structure

Advertiser, campaign, insertion order (IO), line item. Every line item
sits in an IO; line items in an IO share its budget and run to its
dates [S9129]. The IO objective (brand awareness, clicks, conversion,
custom, or none) decides the available KPIs, bid strategies and line
item types [S9129]. Brand awareness KPIs include CPM, CPV, viewability
percentage and VTR; strategies include maximise reach and target CPM
[S9129]. Starting point: one IO per flight and objective; one line
item per audience and creative group, so reports stay readable.

## Line item types

Display (image, HTML5, native), Video, Audio, YouTube and partners,
Mobile app install, Ads in mobile apps, and Over-the-top (connected
TV; only in a TV IO) [S9128]. A line item holds budget, bid,
creatives and targeting plus fees and goals. Steps include choosing
inventory sources (public, deals and packages, grouped deals), an
inventory quality filter by authorised sellers, flight dates,
budget and pacing, bid strategy, frequency cap, creatives and
conversion tracking [S9128]. Once active a line item can take up to
24 hours to serve, and it cannot serve until a creative is approved
[S9128]. Use "Draft" while building [S9128].

Rule: frequency cap on every line item; start with authorised sellers
only [S9128]; the cap value is [judgment]. Trap: the
default of open public inventory with no cap.

## Floodlight

Floodlight is Google's conversion tracking for DV360 and Campaign
Manager. For YouTube and Demand Gen line items, the advertiser-level
setting "Use Floodlight data for conversion optimisation" lets lines
optimise to Floodlight activities, including in-app and offline
conversions, and uses engaged-view conversions [S9131]. Enabling it
turns on YouTube auto-tagging and cannot be disabled while on
[S9131]. It is advertiser level, not per line item, and the
activities used are chosen per line item; with none chosen the line
will not optimise [S9131]. See [trafficking and tag
QA](../../playbooks/trafficking-and-tag-qa.md).

## Deals

Deals are the route to private marketplace (PMP), preferred and
programmatic guaranteed inventory. Manage them under Inventory, My
inventory; a deal must be accepted and assigned to a line item
[S9130]. For programmatic guaranteed: media fees cannot be edited
after creation; ask the publisher to push a new deal; a deal that does
not sync is archived and the publisher pushes a duplicate with a new
deal ID [S9130]. Publishers permission deals at partner level; if
advertisers are not restricted, all under that partner see the deal
[S9130]. Instant YouTube guaranteed deals need a quote accepted or
held; a hold keeps price and inventory for about 72 hours
[unverified: search summary only].

Rule: ask the publisher for the deal ID, floor, format list and
viewability history in writing; accept; assign; test with a day of
budget; read bid rate and win rate in two days; only then scale.

## UAE points

Local publisher inventory reaches DV360 through deals; ask which
UAE publishers sell through an exchange. The agency seat and billing
are for the owner. Brand-safety lists and Arabic contextual targeting
are checked in the platform on the day.

## Choosing

- Open auction display: fits reach with strict caps and exclusions.
- PMP deal: fits premium UAE publisher inventory with a viewability
  promise; does not fit a tiny budget.
- Programmatic guaranteed: fits a fixed flight such as a launch or
  Ramadan sponsorship.
- Direct publisher buy: fits one publisher, one placement; see
  [direct publisher buys](../../playbooks/direct-publisher-buys.md).
- Google Ads Demand Gen: fits the same ends under a small budget; DV360
  fits agencies with scale and a licence.

Failure modes: no frequency cap; Floodlight not enabled for
YouTube lines; a synced deal that never shows; budgets split across
many IOs.
