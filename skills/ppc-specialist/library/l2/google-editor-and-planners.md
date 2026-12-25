# Google Ads Editor, Keyword Planner and Reach Planner

Use when you change many campaigns at once, size a Search plan from
keyword data, or forecast a video reach buy. The API route is in [API
automation](../../frameworks/api-automation.md); geo experiments are in
[geo test design](../../frameworks/geo-test-design.md).

Decision rule: edit in bulk in Editor with a review, size from
Planner as a range not a promise, and forecast video reach from Reach
Planner only where the account has access.

Map: Editor from "Editor"; Keyword Planner from "Keyword Planner";
Reach Planner from "Reach Planner".

## Editor

Google Ads Editor is the desktop tool for bulk work offline. Imported
changes appear as proposed changes you accept or reject, and an
import can be reverted before posting [S9119]. Account, Import takes a
file or pasted text; Account, Export, Export current view gives a
sheet to edit and re-import (audience lists for example) [S9119].

Routine:
1. Download the account fresh before work; a stale copy overwrites a
   colleague's change.
2. Make the change in the sheet or the grid.
3. Check the change count and use the error filter, then Post.
4. Spot-check three campaigns in the live interface.
Keyword Planner plans download in an Editor-friendly format
[S9119]. Trap: posting a 4,000-row change without the filter for
errors. Starting point: do structure changes in Editor; do bid and
budget changes in the interface.

## Keyword Planner

Planner discovers keywords (from words or a site), shows average
monthly searches and average cost, groups keywords, and builds
forecasts [S9117]. You need billing set up to use basic features
[S9117]. Google warns that results depend on your bid, budget, ad
quality, location, product and customer behaviour, so a forecast is
an estimate [S9117].

Rules:
- Seed with words and a URL together for more ideas [S9117].
- Search volume is a range of interest, not a target; use it to rank
  terms, then check the real terms in a live campaign
  ([search term review](../../playbooks/search-term-waste-review.md)).
- Plan Arabic and English separately: run the tool once per language
  and location, and do not merge counts [judgment].
- Forecast starting point: take the click and cost lines at your
  intended bid, then halve conversions until your own rate is known
  [judgment].
- Trap: reading the "top of page bid" range as the price you will
  pay.

## Reach Planner

Reach Planner plans YouTube and Google video partner campaigns and
forecasts reach, frequency, average weekly frequency, views, impressions
and conversions; it is updated weekly and is not available in all
regions: check the account, or ask Google in writing [S9118]. Its figures are
estimates and not guarantees [S9118]. Since August 2026 a YouTube view
counts the moment a video starts across formats [S9118], so compare
older plans with care. Plans export to CSV or Slides [S9118].

Rule: set the frequency you want first (3 to 5 a week for a short
burst [judgment]; see
[frequency and placements](../../frameworks/frequency-placements.md)),
then read the reach it buys at the budget. Whether the tool is open to
the account for the UAE was not shown; check in the account.

## Reach and frequency forecasting by hand

Reach = people seen at least once; frequency = impressions per person.
Without the tool, from a CPM and a target audience size: impressions =
budget / CPM x 1,000; average frequency = impressions / reach; reach
cannot exceed the audience. Use [media maths](../../frameworks/media-maths.md).
Rule: if budget-implied frequency is above 8 on a small audience,
widen the audience or cut the budget.

## Choosing

- Editor: fits 20 or more campaigns, naming fixes, language copies;
  does not fit a three-campaign account.
- Interface edit: fits a single bid or budget move.
- Keyword Planner: fits Search sizing and seed lists; does not fit
  proof of demand in a niche with low volume, which may show nothing.
- Reach Planner: fits a video buy with a reach goal; does not fit a
  lead campaign.
- Hand calculation: fits a Meta or direct buy where the tool has no
  data.

Failure modes: no fresh download before editing; forecasts quoted to
a client as promises; Arabic and English volume summed.
