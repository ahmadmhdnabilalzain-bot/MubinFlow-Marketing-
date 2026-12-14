# Traffic estimates from panel tools

Verified: 2026-12-14 (Similarweb method page read; Semrush not found)

Read when a strategist or client quotes Similarweb, Semrush or similar
traffic numbers for a competitor, or asks to forecast from them.
Similarweb's own methodology page was read on 2026-12-14 (below);
Semrush's was not found. The method below holds for any
panel-and-model tool [judgment].

## What the numbers are

- Estimates from a sample (browser panel, app SDKs, partner feeds)
  scaled by a model, not counts. Accuracy falls with traffic and
  with the country sample: small UAE sites, Arabic sites and apps
  are the weakest [judgment].
- They never equal the client's own analytics. Calibrate on sites
  where you hold the truth.

## Method

1. Calibrate: for 3 sites you can see in first-party analytics (the
   client's, a sister brand, an agency case), compare the tool's
   monthly visits. Done when you hold a ratio per site and its
   spread.
2. Use the tool for rank and direction, not level: "A is about 2 to
   3 times B", "traffic fell this quarter". Quote a range, round
   to one significant figure, and show the tool and date.
3. Triangulate each key claim with a second source: search
   visibility for the same domain, social following, an app
   store rank, an ad library count (see
   [benchmarks](benchmarks.md)).
4. Flag below 50,000 visits a month or a share under 1 per
   cent: the estimate is noise [judgment].
5. Forecasts: never extrapolate a competitor's estimated visits
   into the client's targets. Use the client's own funnel.

## What goes wrong

- Reading a 20 per cent monthly change as real; check two
  months and the tool's own revision notice.
- Comparing a domain with its app or subdomains.
- Quoting engagement ratios (bounce, time) as if measured.
- Using one number to claim "market share"; a panel is not a
  market.

## Read again on 2026-12-14

Similarweb's support page "Data Methodology" was read on 2026-12-14
through a different fetch route (plain fetch returns a bot check)
[S19511]. It names four input sources: first-party analytics that
sites and apps choose to share (direct measurement), anonymous device
data from the vendor's own consumer products (contributory network),
partner data from ISPs, measurement companies and demand-side
platforms, and public data the vendor indexes, plus census data. The
inputs are cleaned, blended and run through machine-learning models
that are cross-validated against the direct data [S19511]. The page
gives no error margin and no panel size. Two consequences: a figure is
a model output and not a count, and sites that share their own
analytics are the best-fitted ones, so a small UAE site with no shared
data is the weakest case [judgment from the page]. Semrush's
data-accuracy address redirected to an unrelated help page, so
Semrush's model stays [unverified]; the calibration method above is
the safeguard for both.

One public check exists that does not depend on a vendor: the Chrome
UX Report includes a page or origin only if it is "sufficiently
popular", a minimum number of visitors it does not disclose, and
removes it automatically if it falls below [S14345]. So a competitor
origin that has field data in the PageSpeed or CrUX answer is above
that unknown line; one with none is below it or has few Chrome
visitors [S14345][judgment: a presence test, not a size]. Use it to
sanity check a panel tool that shows a large number for a site that
has no field data.

## Choosing

- Ranking five competitors for a pitch: panel tool for order of
  magnitude, plus ad library counts and social following; say "about".
- Forecasting the client's traffic: the client's own history; never a
  panel estimate [judgment].
- A client quoting "Similarweb says 400,000 visits": ask for the
  month and the country filter; check for field data on the origin
  [S14345]; compare with a calibrated ratio.
- App competitor: store rank and review velocity before panel
  numbers.

## Traps

- Comparing a tool's January with its March after a model revision.
- Reading a panel's "UAE" share as UAE residents; it is visits from
  UAE addresses.
- Treating a missing CrUX record as proof of tiny traffic: the
  threshold is Chrome visitors only [S14345].
