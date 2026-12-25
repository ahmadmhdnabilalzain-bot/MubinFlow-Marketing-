# UAE benchmarks by sector: how to build and refresh them

Verified: 2026-12-14. Read when a client asks "is this good for our
sector" or a target needs a base. No UAE sector benchmark set was
found in the sources read that day, so this file gives the method to
build one from the agency's own accounts and the client's history,
and the refresh rule; it carries no sector figures. Reading outside
benchmarks is in [benchmarks and lead quality][bq].

## What to hold per sector

For each sector the agency serves (clinics, shops, property, training,
logistics, hospitality): the conversion definition, the traffic
source, the device, the language of the page, the period, and for
each the median, the 25th and 75th percentile, and the number of
accounts and sessions behind it. A benchmark without these is a
guess dressed as a number.

## Method

1. Pool: from the agency's own accounts, with each client's written
   permission to use anonymised aggregates; never name a client in
   the benchmark.
2. Define: one conversion per sector (booked consultation, paid
   order, qualified lead) matched to the client's own definition
   ([conversion counting][cc]).
3. Clean: remove tracking breaks, test periods, launch weeks and
   Ramadan and sale peaks into their own cells.
4. Cut: by source (search, paid social, direct, referral) and device;
   an overall average is useless.
5. Floor: publish a cell only with at least 10 accounts and enough
   sessions that its interval is narrower than the decision it
   informs [judgment]; below that, show the client's own trend.
6. Label: median and range, [judgment] until a second period agrees.

## Refresh rule

Rebuild each quarter and after any tracking, platform or banner
change that moves the base; compare the new median with the old and
write the reason for any move above the noise you measured. Retire a
cell that falls below the floor. Date every figure.

## Using it, and the trap

Trap: a benchmark is a smell test and a planning range, never a target.
Set a target from the client's own last two quarters, the unit
economics and the test plan. When the client's rate sits outside
the range, check tracking and traffic mix before the page.

## Depart when

The agency has under 10 accounts in a sector: use the client's own
history and the method in this file for that client alone; do not
pool across sectors to reach a number.

## Choosing

- Dental client asks "is 4 per cent good". Fits: the client's own
  trend by source. Does not fit: a pooled number from another
  sector. Near alternative: a vendor median: different definition.
- Agency with 14 retail accounts. Fits: a pooled, anonymised
  retail cell by source and device. Does not fit: one number for
  "ecommerce". Near alternative: each client's own history.
- Property client with 6 leads a month. Fits: the lead quality loop.
  Does not fit: any rate benchmark. Near alternative: none.

[bq]: ../../frameworks/benchmarks-and-lead-quality.md
[cc]: ../../frameworks/conversion-counting.md
