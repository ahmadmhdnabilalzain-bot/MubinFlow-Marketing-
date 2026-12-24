# Page speed and mobile ergonomics

Verified: 2026-12-06.

Use when pages are slow, layouts jump, or phone use is awkward. UAE
browsing is phone-first (see [uae.md](../uae.md)), so judge every
page on a mid-range phone first.

## Thresholds

Core Web Vitals "good" values, measured at the 75th percentile of
real page loads, separately for mobile and desktop [S2]:

- Largest Contentful Paint: 2.5 seconds or less.
- Interaction to Next Paint: 200 milliseconds or less; above 500 is
  poor [S3].
- Cumulative Layout Shift: 0.1 or less.

A page passes only if all three meet the target. Field data (real
users, via the Chrome UX Report in PageSpeed Insights and Search
Console) is what counts; lab data from Lighthouse is for development
and cannot measure INP, so total blocking time is the lab stand-in
[S2]. Small sites often have too little traffic for field data; then
say "no field data" and test on a real mid-range phone and a
throttled connection.

## What the evidence says about speed and conversion

- Vodafone ran an A/B test on a landing page with paid traffic split
  50/50: LCP improved 31% (5.7 s against 8.3 s) and sales rose 8%,
  with 15% better lead-to-visit and 11% better cart-to-visit rates
  [S4]. One company, self-reported; grade D.
- Renault: an observational analysis of more than 10 million visits
  found each second of LCP improvement associated with 14 percentage
  points lower bounce and 13% more conversions [S5]. It is
  correlation, not an experiment; grade D.
- Conclusion: speed matters and costs little to fix, so fix
  big defects without testing. Do not forecast a lift from published
  numbers. The size of the effect depends on how slow you start.

## Pricing a speed penalty

When mobile converts below desktop, or a slow band converts below a
fast one, turn it into leads and AED before asking for the fix:

1. Split the client's own conversion by load band (LCP at or under
   2.5 s against over) or by device, from the same period and source.
2. Leads lost = visits in the slow band x (conversion in the fast band
   less conversion in the slow band).
3. Money = leads lost x lead-to-sale rate x contribution per sale
   (the method in [valuing a change in AED](
   ../playbooks/hypotheses-and-backlog.md#valuing-a-change-in-aed)).
4. Give a range: the interval on each conversion rate and on the
   lead-to-sale rate (measurement pack,
   [intervals](../../measurement/intervals.md)); state the low, middle
   and high figures, never one number.
5. Grade it observational: grade D, correlation and not a lift
   forecast. Slow sessions differ (older phones, weak networks,
   other sources), so treat the figure as a ceiling; do not forecast
   from published numbers.
6. Compare with the cost of the fix (the quote of the client's own developer,
   any tool cost). Recommend the fix when the low figure beats the cost.

Worked case (fictional bookings page, one month, mobile only): 24,000 visits;
14,400 in the fast band convert at 3.6% to a booking enquiry, 9,600 in the slow
band at 2.1%. Gap 1.5 points, interval 1.1 to 1.9 points. Leads lost = 9,600 x
0.015 = 144 (range 106 to 182). Of the enquiries 40% become paid bookings
(interval 36% to 44%, 500 enquiries) at AED 220 contribution: 144 x 0.40 x 220
= about AED 12,700 a month, range about AED 8,400 to AED 17,700. Grade D,
observational, a ceiling. Fix: compress and size the hero image and defer two
scripts, their own developer quotes AED 3,000 for it. The low
figure is nearly three times the cost: fix first, then read the band
split again after four weeks.

## Procedure

1. Run PageSpeed Insights on the page; record field and lab values.
2. Identify the LCP element (usually the hero image or headline) and
   the biggest layout shifts (banners, late-loading fonts, images
   without dimensions, chat widgets).
3. Hand findings to the web-developer as a ranked list: compress and
   size the hero image, defer third-party scripts, remove unused
   plugins, reserve space for dynamic elements.
4. Re-run after the change. Done when LCP is 2.5 s or less on a
   mobile test or the gap is explained.
5. Check third-party scripts added by tracking and testing tools;
   a testing script that flickers or delays content can cost more than
   it earns.

## Mobile ergonomics checklist

- Tap targets 44 by 44 CSS px or more on a phone, 48 for primary actions,
  with spacing [S16][S17].
- Primary action reachable by thumb; sticky bar tested.
- Forms: correct keyboards (`tel`, `email`, `inputmode="numeric"`),
  autofill attributes, labels visible, no horizontal scroll [S18].
- No full-screen pop-ups on arrival; no content hidden under fixed
  bars.
- Text readable without zoom; contrast adequate in sunlight.
- Video does not autoplay with sound or block the call to action.

## Vitals definitions, re-read 2026-12-14

- Good values at the 75th percentile of page loads, mobile and desktop
  separately: LCP 2.5 seconds or less, INP 200 ms or less, CLS 0.1 or
  less; a page passes when all three do [S15717].
- Lighthouse and other lab tools cannot measure INP (no user input);
  total blocking time is the lab proxy; lab data is for catching
  regressions, not a substitute for field data [S15717].
- LCP includes unload of the previous page, connection set-up, redirects
  and server delay, so a slow server or redirect chain shows up as LCP
  [S15719]. Look at the first byte before touching images.
- CLS is the largest burst of unexpected shifts: shifts less than one
  second apart, up to five seconds in a window; shifts within 500 ms of a
  user input are excluded [S15718]. Causes named: images and video with no
  dimensions, late fonts, content inserted above existing content [S15718].

## Choosing

- Slow first paint on a shop: first byte and redirects, then the hero
  image (size, format, not lazy), then render-blocking scripts.
- Fine lab score, poor field score: older phones and weak networks; test
  on a mid-range phone with throttling and trim third-party scripts.
- Janky taps and slow responses: INP; look at long tasks from chat widgets
  and tag managers.
- Layout jumps at load: reserve space for images, banners and embeds;
  check cookie banners that push the page.
- Small site with no field data: say so; test on one real phone.

## More traps

- Fixing the lab score and calling it done when the field data is red.
- Adding a testing tool that delays first paint more than the test earns.
- Comparing a mobile 4G page with a desktop fibre one.

## Failure modes

- Optimising the desktop score while mobile field data fails.
- Lazy-loading the hero image, which worsens LCP.
- Adding a heavy chat widget that harms INP.

## Check first when results are bad

Compare mobile conversion with desktop; if mobile is far lower, look at
speed and layout before copy.
