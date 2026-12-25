# Test build: Marsa Furniture (invented online store, Dubai)

An invented business; figures are made up to show the method.
Playbook: [test build and launch](test-build-and-launch.md).
Hypothesis from the backlog: moving the delivery cost and the free-
delivery threshold onto the product page lifts checkout starts. Page:
the product template, with 36,000 visits a month; baseline checkout
start 3.2 percent.

## Design and size

A/B, two arms. A 15 percent relative lift needs 22,632 visitors per arm
(two-sided 5 percent, 80 percent power, from the `sizePerArm` helper in
`scripts/check-test-build.mjs`, run 2026-12-13): 45,264 in all, over a month of
the template's traffic. A 20 percent lift needs 13,016 per arm, 26,032 in all,
about 22 days. Delivery cost on the page is a bold change with strong prior
evidence ([shipping and delivery
messaging](shipping-and-delivery-messaging.md)), so a 20 percent minimum effect
is sensible. Plan: 4 full weeks, read once at the end.

## Route

Copy and one block on a cached storefront: client-side tool, no code logic. The
tool's anti-flicker snippet is limited to the delivery block with an 800 ms
timeout, not `body` ([test engineering](test-engineering.md)). The CDN serves
the same HTML to all; because the change is client-side, the cache is not an
issue.

## The check, run

Build record with the original design sizing (22,632 per cell, 36,000
available) failed before launch:
- error traffic: 2 cells need 45264 visits, 36000 available -> cut cells
  or run A/B.
Re-sized to the 20 percent plan (13,016 per cell): no flags, exit 0.
That is the check doing its job: the plan changed before launch.

## QA and soft launch

Matrix: Safari iOS, Chrome Android, Chrome desktop, Instagram in-app
browser, Arabic and English; 6 screenshots per arm. Consent: refused
shows control, no cookie. Soft launch 24 hours at 20 percent exposure,
split 50/50. At 18,000 visitors the observed split was 9,013 and 8,987:
chi-square p = 0.85, passes.

## A failure, for contrast

A second record for a flag-based version had a cached template with no
arm in the cache key and observed 9,400 versus 8,600:
- error cache: cached page ignores the arm -> put the assignment in the
  cache key.
- error srm: sample ratio p=2.5e-9 -> stop; find the cause before
  reading.
The cause: the cache served the first visitor's version to many. Fixed
by adding the assignment cookie to the cache key; restart with a new
seed; data from the first run discarded.

## Gate

Build record and script output attached; stopping rule written before
launch; test orders filtered; the delivery-fee numbers on the page match
the carrier table; owner approved the free-delivery threshold shown.
