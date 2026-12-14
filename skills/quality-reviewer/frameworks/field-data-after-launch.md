# Field data after launch

Read after any website verdict, and before writing "performance is
good" about a live page. A lab run is one machine, one throttle and
one moment; a visitor's phone is none of those. The lab clears
nothing the field has not shown. Verified: 2026-12-11.

## Lab and field

- **Lab**: a controlled run (throttled phone profile, fixed network).
  Repeatable and good for finding a cause. It is one sample.
- **Field**: measurements from real visitors' browsers. The public
  set is the Chrome User Experience Report (CrUX), which reflects how
  real Chrome users experience a site and is the dataset of the Web
  Vitals programme [S45]. Not every origin or page is in it: there
  are eligibility rules, chiefly that the site is publicly
  discoverable and has enough visits [S45]. A new site has no
  field data on launch day.

## The line to hold

The three Core Web Vitals and their good thresholds [S44]:
largest contentful paint (LCP) 2.5 s or less, interaction to next
paint (INP) 200 ms or less, cumulative layout shift (CLS) 0.1 or
less. The target is met when the 75th percentile of page loads, split
by mobile and desktop, meets all three [S44].

Reading a lab figure against it, stated in the verdict:
- LCP 3.9 s: over 2.5 s, a row.
- INP 180 ms: under 200 ms, passes, and the verdict says so.
- CLS 0.18: over 0.1, a row.
A lab run at the line is "lab: within the line", never "good for
visitors".

## What the verdict says about the field

1. `Lab only.` One throttled run, date and profile.
2. `Field: not yet available` when the site is new or below the
   eligibility line, or the figures with their date when it is.
3. The next check, with an owner (web developer) and a date, and
   what a miss sends back: the same rows, the same owners
   ([website standard](website-standard.md)).
4. Where the page has no field data, a script that reports the three
   metrics from visitors' browsers to the client's own analytics is
   asked for, so the first check can be read at the 75th percentile
   without waiting for the public dataset [judgment].

## How to read it when it arrives

- Split by edition and device: the Arabic page is its own URL set and
  can differ from the English one; mobile is read first.
- Read the 75th percentile, not the mean or the best run.
- Read each metric alone: a good LCP does not buy a bad CLS.
- Read the change since launch: a new campaign, a new third-party
  script or a heavier hero shows in the trend before it shows in
  the average.
- The public dataset covers one browser family; say so, and do not
  generalise to every visitor [judgment].
- Allow time before the first reading: the public views are built
  from a trailing period of visits (confirm the window on the
  dataset's methodology page) [unverified].

## Outside sites
A film, a post or an ad has its own field data: watch time, drop-off
second, saves and shares from the platform. The reviewer names the
check and the owner (the marketing analyst, in the measurement
pack), never invents a result, and never says the piece "performed".

## Failure modes
- "Fast" from one lab run.
- Quoting the lab figure for the field.
- Reading the English page's data for the Arabic edition.
- A launch with no report of visitors' figures and no date to read it.

## Read today (2026-12-14)

The public field dataset reflects real Chrome users, is the dataset of
the Web Vitals programme, and does not hold every origin or page:
there are separate eligibility rules for origins and pages, mainly
that they are publicly discoverable and have enough visitors for a
statistically sound sample [S15616]. The page was last updated
2024-02-08 by its own footer, so the window of visits behind each
public view stays `[unverified]` here; read the dataset's own
methodology page before quoting one.

## Choosing

- New site, nothing in the dataset: `Lab only` and a script that
  reports the three metrics to the client's analytics; the first
  field check is dated, owned by the web developer.
- Site in the dataset: read the 75th percentile per edition and per
  device, Arabic and English apart, mobile first.
- Metric good on average, bad at 75th percentile: the 75th wins.
- Film, post or ad: watch time, drop-off second, saves; name the
  check and the analyst as owner; never "performed".
- Campaign launched or a third-party script added: read the trend
  before the average.

## Traps

- Reading the English page's data for the Arabic edition.
- Calling one browser family's data "all visitors".
- A launch report with no date to read the field.
