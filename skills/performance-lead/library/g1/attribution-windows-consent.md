# Attribution windows and consent modelling

Verified: 2026-12-14 (read today: [S18237], [S18238], [S5604], [S5605]). Read
when platform numbers must be compared, a
window must be chosen, a sale cycle is long, or a consent banner
changes what the platforms report. Models and incrementality are in
[blended against platform](../../frameworks/blended-vs-platform.md) and
the ppc-specialist `attribution` framework (which lists Google's and
LinkedIn's current defaults); this file is how to choose and read.

Map: what a window is (1); choosing one (2); lag arithmetic (3);
comparing platforms (4); consent modes (5); what modelling does to
reports (6); choosing (7).

## 1. What a window is

The window is how long after an ad touch the platform will still give
that ad credit for a conversion, counted separately for clicks and for
views. Longer windows give more conversions, never more sales: the
same sale is simply claimed for longer, and by several platforms.
Meta's standard model offers click-through 1-day or 7-day, view-through
1-day and engage-through 1-day [S18237]; the page names no default, so
read the ad set. Google's default window is 30 days and the click window
can be set from 1 to 30, 60 or 90 days for Search and Display, with
engaged-view and view-through from 1 to 30 days [S18238]. Meta results
across ad sets with different attribution models are not comparable in
the Campaign Overview table [S18237].

## 2. Choose a window from the sales cycle

Rule: set the click window at or just above the 80th-percentile gap
between first ad click and sale, measured from the client's CRM
[judgment]. Starting points when there is no data:
- Impulse retail, food, cafes: 1 to 7 days.
- Considered shop purchase (furniture, electronics): 7 to 30 days.
- Services with a consultation (clinic, school, home care): 30 days.
- Property, vehicles, B2B contracts: 30 to 90 days, with offline upload
  so the sale can come back at all.
Depart from the rule when the platform's optimiser needs fast signals:
optimise to an earlier event (lead) with a short window, and report the
sale on the long window in the client's own record.
Trap: changing the window mid-flight and comparing before and after.
The numbers move because of the setting, not the ads. Google applies a
changed window to later conversions only [S18238]. Record the date
of any change and compare like with like.

## 3. Lag arithmetic (do it once per client)

1. Export CRM leads with click date, source and sale date.
2. For each sale compute days from click to sale.
3. Read the 50th, 80th and 95th percentile.
4. Choose the window at the 80th and note what share is lost: at 95th
   percentile 45 days and a 30-day window, about 10 per cent of sales
   to the right of the window are never credited.
Worked: a dental clinic, 60 sales: median 6 days, 80th 19 days, 95th 41
days. A 30-day window credits about 90 per cent; a 7-day window
credits about half and starves the optimiser of sale signals, so the
campaign is judged on leads, with sales imported on the 30-day setting.

## 4. Comparing platforms

- Different windows mean different counts: write each platform's
  setting beside its figure in the report.
- View-through inflates: Meta's 1-day view-through counts people who never
  clicked [S18237]. Report click-only beside it for decisions.
- Cross-platform totals double count a sale credited by two platforms.
  Use the client's own record as the total and the platforms as shares
  of attribution (blended against platform).
- A daily series crossing a window change, a consent change or a tag
  change is annotated; it is not read as performance.

## 5. Consent mode (Google tags)

- Consent mode tells Google tags the visitor's consent state; it is not
  a banner and works with the client's own banner or platform [S5604].
- Basic: tags do not load until the visitor interacts with the banner;
  no data is sent before that, and modelling uses a general model
  [S5604].
- Advanced: tags load with defaults set to denied, send cookieless
  pings while consent is denied, and write cookies and send full data
  only after consent; modelling uses an advertiser-specific model
  [S5604].
- The default state must be set before tags run; set it, then update on
  the visitor's choice [S5605].
- `ad_storage` controls Google Ads cookies and IDs; denying it stops
  their use [S5604].
Starting point for a UAE client with a banner: basic consent mode.
Move to advanced only once the client's lawyer accepts cookieless pings
in writing [judgment]. Opt-in comes before analytics, ad and recording
tags (our reading, not legal advice). The notice and legal basis are the
compliance pack's ([cookies and
tracking](../../../compliance/cookies-and-tracking.md)).
Trap: a banner that stores a choice but never updates the tags. Test:
deny, reload, and watch the network calls.

## 6. What modelling does to reports

- Platforms fill gaps with modelled conversions once data thresholds are
  met [S5604]; a low-volume account may get none, so its reported
  conversions are lower than reality and gaps appear in weekly counts.
- Modelled numbers are estimates: do not reconcile them to the client's
  records row by row; compare totals over four weeks.
- Meta's server events and Google's enhanced conversions recover part
  of the loss when customer data is sent (conversion-setup-by-platform).
- Do not read a one-week fall right after a banner launch as ad decay;
  it is the measurement change.

## 7. Choosing

- A client whose sale cycle is within 7 days, a banner on, volume above
  about 30 conversions a month: platform defaults plus enhanced
  conversions; no extra windows work.
- A long cycle (property, clinic courses): windows set from lag,
  offline upload on, leads as the optimisation event.
- A client with no banner and heavy iOS traffic: banner and opt-in first,
  then server events for those who accept, since measurement loss and a
  legal gap both bite.
Write why the chosen window fits this client and why the near
alternative (the default) does not.

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.
