# Traffic estimates from panel tools

Verified: 2026-12-10

Read when a strategist or client quotes Similarweb, Semrush or similar
traffic numbers for a competitor, or asks to forecast from them.
Similarweb's methodology page returned a bot wall (HTTP 403), so how it
models data is [unverified]; the method below holds for any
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
