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
  points lower bounce and 13% more conversions [unverified]. It is
  correlation, not an experiment; grade D.
- Conclusion: speed matters and costs little to fix, so fix
  big defects without testing. Do not forecast a lift from published
  numbers. The size of the effect depends on how slow you start.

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

- Tap targets at least 24 CSS px, 48 px for primary actions with
  spacing [S11].
- Primary action reachable by thumb; sticky bar tested.
- Forms: correct keyboards (`tel`, `email`, `inputmode="numeric"`),
  autofill attributes, labels visible, no horizontal scroll [S12].
- No full-screen pop-ups on arrival; no content hidden under fixed
  bars.
- Text readable without zoom; contrast adequate in sunlight.
- Video does not autoplay with sound or block the call to action.

## Failure modes

- Optimising the desktop score while mobile field data fails.
- Lazy-loading the hero image, which worsens LCP.
- Adding a heavy chat widget that harms INP.

## Check first when results are bad

Compare mobile conversion with desktop; if mobile is far lower, look at
speed and layout before copy.
