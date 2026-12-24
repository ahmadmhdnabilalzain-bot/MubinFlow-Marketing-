# Search demand forecasting and seasonality

Use when a client asks "how much search is there next quarter", when a
launch or a budget must be timed, or when a traffic fall must be told
apart from the calendar. It builds a range for demand (searches), not
for the client's traffic; for clicks, leads and testing read
[forecasting and testing](../../frameworks/forecasting-testing.md).

Verified: 2026-12-14.

Decision rule: forecast demand as trend times a seasonal index with a
range from the backtest error, state the data length, and never quote a
point; with under 24 months of data, give the month pattern only and
say no forecast is possible.

Map: data from "Data"; the method from "Method"; the UAE calendar from
"Moving dates"; checking from "Backtest"; use from "Choosing".

## Data

Order of trust for a UAE client, best first [judgment]:
1. The client's own Search Console clicks and impressions, daily,
   exported to a file because the interface keeps 16 months only
   ([Search Console settings](../../playbooks/search-console-settings.md)).
   Bulk export to BigQuery keeps rows forever unless an expiry is set,
   and starts on the day it is switched on. [S10205][S10206]
2. Paid search impressions for the same terms, if ads ran: real counts
   for the terms the ads matched.
3. Google Trends for the term, UAE, 5 years: an index of 0 to 100, a
   sample, shape only ([Trends craft](google-trends-craft.md)). [S10202]
4. A keyword planner or third-party volume: an average over 12 months
   that hides the season; use it for ranking terms, not for timing.

Rule: build the index from first-party data when 24 or more months
exist; use Trends only for the shape of a term the client has no data
for. Never mix the two in one table without saying which is which.

## Method

Starting point: a classical ratio-to-moving-average index, because it
can be done in a sheet and checked by eye. You run no code: the
marketing-analyst runs it from your series and settings.
1. Put months in a row: sum clicks or impressions per month for the
   non-brand group, one series per cluster. Brand terms have their own
   rhythm (campaigns); keep them out.
2. Smooth with a centred 12-month average (a 2 by 12 moving average).
3. Divide each month by its smoothed value; average the ratios by
   calendar month; divide by their mean so the 12 indices average 1.
4. Divide the series by the index to get a deseasonalised series.
5. Fit a straight line to the last 24 to 36 deseasonalised months.
6. Forecast: line value for the month, times that month's index.
7. Range: take the spread of the line's residuals, widen it with the
   horizon (about 10 per cent more per month ahead [judgment]), and
   show low, base and high.
8. Backtest (below) before the number leaves your desk.

When to depart: a series with a step (a migration, a ban, a new
service) needs the step removed or the history cut after it; a series
with a clear curve needs a damped trend or a shorter window; a series
under 24 months needs the pattern from a related cluster or from
Trends, labelled as borrowed. Heavier models (Holt-Winters, Prophet,
state-space) are open-source and worth trying when the straight-line
version fails the backtest; they do not cure short or broken data.

Trap: a seasonal index built from 12 months mixes season with
growth; a year with a campaign spike is a seasonal peak that never
happens again.

### Own run on 2026-12-14

Python 3 with pandas 3.0.5 and numpy, on an invented 59-month series
for a Dubai air-conditioning service firm (summer index 1.5, winter
0.7, trend 0.6 per month, 5 per cent noise). The recovered index was
0.68 in January, 1.15 in May, 1.47 in July, 0.68 in December; the
fitted trend was 0.85 a month. The forecast for May 2027 came out low
160, base 171, high 181. A backtest on the last 12 months (train on
the earlier ones) gave mean absolute percentage error 3.6 per cent for
index plus trend, against 7.6 per cent for "same month last year".
The data are invented; real series are noisier, so expect more.

## Moving dates

The UAE calendar moves, so a month index misplaces events. Ramadan
starts about 11 days earlier each Gregorian year; it is forecast to
begin about Mon 8 Feb 2027 (dates in `uae-market`, an astronomical
estimate until announced). A "February" index built from years when
Ramadan fell in March or April blends Ramadan demand and ordinary
demand. [judgment]

Fix, in order:
1. Add a Ramadan flag and an Eid flag by day, from the `uae-market`
   calendar, and compute indices on 4-week blocks aligned to them for
   food, fashion, gifting, fitness and travel clusters.
2. For clusters tied to weather (cooling, pools, outdoor), keep calendar
   months; the sun does not move with the Hijri year.
3. For school clusters, align to the term dates the education
   authority publishes, not to months.
4. Use days to the event (minus 28 to plus 14) as the x-axis when a
   cluster peaks before an event, and compare years on that axis.

Trap: reading "demand rose 40 per cent in February" without checking
that Ramadan began that month.

## Backtest

Hold out the last 12 months. Fit on the rest, forecast the 12, and
compare with the real figures. Report the error as mean absolute
percentage error and compare it with "same month last year". Decision
rule: if the method does not beat that naive guess, ship the naive
guess and say so. Keep the backtest result in the note, with the
window used. [judgment]

## Reading a forecast with the AI-answer discount

Informational clusters lose clicks to answers on the results page
([zero-click](../../frameworks/zero-click-ai.md)). Forecast demand
(impressions) first, then apply a separate, labelled click discount.
Never fold the two into one trend line.

## Output

A table per cluster: months, index, low, base, high; the assumptions;
the backtest line; leading indicators that show the forecast is wrong
(for example, impressions two weeks into a month already outside the
range).


## Settings read 2026-12-14

- Google Trends is a sample, normalised 0 to 100 by share of all
  searches in the place and time, with low-volume terms shown as 0 and
  statistical noise on low-interest queries; compare up to 8 groups of
  up to 50 terms in one pull [S14003][S14004].
- Keyword Planner volumes are 12-month averages by default and give an
  error for very low-volume or sensitive terms [S14007][S14008].
- Search Console keeps 16 months by default; the bulk export is a daily
  scheduled export of all data except anonymised queries [S14013].
- Google says some site changes show in days but sitewide effects can
  take months, so a forecast must not assume a date [S14016].

## Advanced methods

1. Multiplicative decomposition on three years of monthly data to get
   a seasonal index; hold out the last 12 months as a backtest.
2. Error band: use the backtest percentage error as the width of the
   range, and widen it when a moving holiday sits inside the window.
3. Hijri alignment: index by days to Eid and Ramadan start as well as
   by calendar month, for terms tied to the Islamic calendar.
4. Scenario overlay: a base case, an update-shock case (informational
   terms down) and a launch case; show all three as ranges.
5. Source reconciliation: compare the Trends shape, Planner bands and
   Search Console impressions; report where they disagree.
6. Decision map: tie each forecast to the action it changes (stock,
   staffing, content date).

## Choosing

- 24 or more months of client data: index plus trend. Trends alone
  hides the client's own level.
- Under 12 months, new site: the shape of a related term from Trends,
  labelled as borrowed. An index from a short history is noise.
- A launch date to time: a days-to-event index. Month blocks blur a
  three-week peak.
- Weather-driven demand: a calendar-month index. Event flags add noise.
- Ramadan, Eid, gifting: a block index aligned to the event. A plain
  month index misplaces it.
- A board wants one number: a range and the backtest. A point invites a
  promise.

Does not fit: a brand with a campaign in most months (the index
measures the campaign); a market that has just changed (a new
competitor, a ban, a relaunch) until 12 months pass.

Near alternative: the paid-search forecast in the PPC pack, which
starts from auction data; use it when ads, not organic, are the
channel.
