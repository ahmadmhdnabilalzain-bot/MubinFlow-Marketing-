# Sampling, sample size and small-sample rules

Use before any survey, tracker or pilot that reads a share. Not for A/B
test power (read [geo test power](../../frameworks/geo-test-power.md)).

Verified: 2026-12-14 (Pew Research Center's margin-of-error note read
that day [S18306]).

Decision rule: fix the margin you can live with, find the sample it
needs, and if the money cannot buy it, say the margin you will have.

## The sums

For a share, the sample is n = z squared x p x (1 - p) / margin squared,
with z 1.96 at 95 percent and p 0.5 when nothing is known [S6400].
1. Plus or minus 5 points at 95 percent: 385.
2. Plus or minus 10 points: 97. Plus or minus 3: 1,068.
3. Finite populations: when the group is small, reduce n by the
   correction; 500 people need 218 for plus or minus 5, not 385.
4. A census beats a sample when the group is under about 100.
Own run on 2026-12-13: `node scripts/sample-size.mjs 0.05` printed 385;
`node scripts/sample-size.mjs 0.05 0.95 500` printed 218;
`node scripts/sample-size.mjs --moe 120` printed 8.9 points.

## Reading a small sample

1. Under about 30 in any cell, show counts, not percentages.
2. Never cut a 150-person survey into six segments and read each.
3. A difference between two groups needs more than either margin; with
   two samples of 150 the gap must pass about 11 points.
4. Pew's worked case: 1,067 answers give plus or minus 3 for one
   share, but a subgroup of about 160 gives plus or minus 8, and the
   gap between two shares in it plus or minus 16 [S18306].
5. A gap between two shares in one sample, or a shift between two
   waves, carries about double the single margin; one wave pair
   rarely proves change, a run of waves can [S18306].
6. Weighting widens the margin (the design effect); report the margin
   after it, or say it was not adjusted [S18306]. The margin covers
   sampling error only, not wording, non-response or candour [S18306].
7. A convenience sample (own followers, a customer list) has no margin
   of error in the strict sense; report who was reached and who not.

## Frames and bias

1. Frame: the list the sample is drawn from. A customer list misses
   the people who never bought, the very people growth needs.
2. Quotas: set for age band, gender and nationality group from
   the client's own mix or the national statistics in [uae](../../uae.md);
   weight only if a cell is far off and say so.
3. Panels: online panels over-represent the connected and the
   willing; cross-check one question with a known figure.
4. Response rate: report it; below about 10 percent for a list survey,
   say that non-response may matter.
5. Arabic and English versions, and a mobile-first layout: most UAE
   respondents answer on a phone.

Trap: reading a sample of 40 as if it were 400.

## Choosing

- Probability sample from a client list: fits existing customers; does
  not fit prospects.
- Quota panel: fits category-wide views; paid; the managing-director
  agent settles the spend.
- Convenience sample plus interviews: fits a small client with no
  budget; does not give a trend or a margin.
- Census: fits a group under 100 (a B2B account list).
- Wave tracker: fits a brand watched monthly; read the trend over
  waves, not one pair, and keep sample, wording and mode the same.
Why not the others: a precise margin on the wrong frame is a precise
mistake.
