# Case (invented): Hamsa Cooling, Dubai and Sharjah

Invented business and invented figures, to show the playbook at work.
No real client. Verified: 2026-12-14.

## Brief

Hamsa Cooling services and repairs split air conditioners in Dubai and
Sharjah, in English and Arabic. The owner wants "300 area and problem
pages before summer" and a budget for the season.

## What was done

1. Demand. 34 months of Search Console clicks existed. The index for
   non-brand terms came out near 0.7 in winter and 1.5 in July, with
   a trend of about 1 per cent a month. A backtest on the last 12
   months gave an error of 5 per cent against 9 per cent for "same
   month last year", so the method was kept. May 2027 searches were
   forecast at a range of 150 to 185 index points, base 168.
   Cooling follows weather, so calendar months were used, not Ramadan
   blocks. The owner was told the range and the error.
2. Trends. The Arabic term for "AC servicing" against the Gulf variant
   was compared with an anchor; the Gulf variant led on searches;
   the title kept Modern Standard Arabic (4ke), the variant stayed a
   research input.
3. Questions. Sources: 90 WhatsApp enquiries, Search Console question
   queries (42 per cent of impressions were anonymised, so the list
   covered the rest), and autocomplete in both languages. Nine need
   groups came out: cost, leak, gas, noise, not cooling, smell,
   timing, choice, warranty.
4. Scale. The 300 pages (12 areas times 25 problems) failed the batch
   test: no page held a fact true only for it, and overlap was above
   90 per cent. The plan was cut to 12 service pages with the
   technician's own facts (call-out price bands, response time by
   area, parts held), 9 problem sections on 3 pages, and 6 area pages
   for the areas with real depot coverage.
5. Pilot. 6 pages were released first; after 5 weeks all were indexed
   and four earned impressions; the rest followed in steps.
6. Tools. A sheet for the index; Python for the monthly pull; no
   BigQuery: the site is small, and the owner declined the cloud cost.

## Why not the others

- Why not 300 pages: the policy names many pages without added value
  as scaled abuse, and the batch test failed.
- Why not Ramadan blocks: demand follows heat; event flags added noise.
- Why not BigQuery: history under two years and the volume do not
  justify billing; monthly exports are kept.
- Why not Trends alone for the forecast: the client's own data existed.

## Result at hand-off

A table of low, base and high for 6 months; the 12, 9 and 6 plan; the
release log; indicators: if impressions two weeks into a month fall
below the low line, check indexing before changing the content.
