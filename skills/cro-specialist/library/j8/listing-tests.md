# App store listing tests

Advice only: not a service we sell.

Verified: 2026-12-14 (settings re-read from both vendors' pages that
day; two lines corrected). Read when a client wants more installs from the
store page itself. Listing craft and keywords belong to
[app-marketing](../../../app-marketing/SKILL.md); this file is the test
method.

Decision rule: run a store test only when the page gets enough views for
the tool's own calculator to finish in under six weeks; otherwise change
one thing at a time and read before and after against a non-store
control.

## What each store allows

- Google Play: store listing experiments test graphics and text for the
  default listing and for custom listings; the console gives a calculator
  for time to completion. Per app, one default-graphics experiment or up
  to five localised experiments can run at the same time, not both;
  users viewing a language with its own localised graphic are excluded
  from the default-graphics experiment, even when the icon is the asset
  tested [S18116]. Localised experiments can also test descriptions, in
  up to five languages [S8407][S18116].
- Apple: product page optimisation tests up to three treatments of icon,
  screenshots and previews against the original; each treatment goes to a
  share of traffic you set, can be localised, and results show estimated
  lift in conversion with a confidence measure; the app must be in the
  Ready for Distribution state. Releasing a version that carries tested
  assets mid-test can disturb the result; tests are not available for
  custom product pages; treatments show on iOS and iPadOS 15 or later
  [S8408][S18117].

The pages read do not list the app name, subtitle or keywords as testable
assets; treat changes to them as before-and-after changes that can move
ranking [judgment].

## Method

1. Pick the one asset with the biggest first-impression weight: the first
   two screenshots, then icon. Done when one hypothesis is written.
2. Check the weekly page views in the console; compare to the tool's
   duration estimate. Starting point: stop when the tool says it is
   done or at 6 weeks [judgment].
3. Arabic and English listings are separate tests: do not read one
   result as the other's
   ([Arabic and RTL evidence](../../frameworks/arabic-rtl-evidence.md)).
4. Read installs per view; check that the winning variant does not lower
   day-7 retention (cohort read) for installs in the test window.
5. Advise the client to apply the winner; record in the rollout log
   ([rollout and learning](../../playbooks/rollout-and-learning.md)).

## Choosing

- Store experiment fits: high-view apps, one asset change.
- Before-and-after fits: low views, text or keyword changes. State that
  seasons (Ramadan, salary weeks) can mimic an effect.
- Custom listing or ad-linked pages fit: paid campaigns to one segment.
- Paid listing-test services: a paid plan needs the owner.

## Trap

Testing three assets at once; ending when one arm looks ahead in week 1;
reading a lift in installs with falling retention as a win. Failure modes:
the audience of a single country not matching the test, localised assets
left out of the test, no saved record of the losing arm.
