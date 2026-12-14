# Questions M3 part 1: seo-specialist, research depth

Answer from the pack alone. Dated 2026-12-14. Expert items are marked
(expert); selection items (selection).

### Q1
How many months of first-party data must exist before you forecast demand,
and what do you give with fewer?

Expected: 24 or more; with fewer, give the month pattern only and say no
  forecast is possible.

File: library/s3/demand-forecasting.md

### Q2
What does the number 100 mean in Google Trends?

Expected: The peak of the chosen window, relative to total searches in that
  place and time; not a volume.

File: library/s3/google-trends-craft.md

### Q3 (expert)
Why is a seasonal index built from 12 months unsafe?

Expected: One year mixes season with growth, and a campaign spike looks like a
  seasonal peak that never recurs.

File: library/s3/demand-forecasting.md

### Q4 (expert)
A client's February demand rose 40 per cent. What do you check before
calling it a trend?

Expected: Whether Ramadan began in that month; a plain month index misplaces a
  moving event.

File: library/s3/demand-forecasting.md

### Q5
How is average position computed from the bulk export?

Expected: SUM(sum_position) divided by SUM(impressions), plus 1.

File: library/s3/bigquery-for-seo.md

### Q6 (expert)
Why must the position column never be averaged across rows?

Expected: A row with 3 impressions would count as much as one with 3,000;
  weight by impressions, summing numerators and denominators first.

File: library/s3/python-for-seo.md

### Q7
What does the policy call many pages made mainly to manipulate rankings,
however created?

Expected: Scaled content abuse.

File: library/s3/scaled-content-policy.md

### Q8 (expert)
A team says AI text is banned by Google. What is the pack's position?

Expected: Neither banned nor safe: the policy judges purpose and value, not
  the tool; the batch test applies.

File: library/s3/scaled-content-policy.md

### Q9
What are the first two tests of the batch test?

Expected: Each page holds a unique checked fact, and each page finishes a
  reader's task.

File: library/s3/scaled-content-policy.md

### Q10 (expert)
Name two checks beyond the main text that must be made on AI-drafted pages.

Expected: Titles, descriptions, structured data and image alt text must be
  fact- checked too.

File: library/s3/scaled-content-policy.md

### Q11
Which sources rank first for question mining?

Expected: The client's own: site search, chat and WhatsApp, call notes,
  reviews.

File: library/s3/question-mining.md

### Q12 (expert)
Your regular expression for questions matched 8 of 13 queries. What did it
miss and how do you catch it?

Expected: Questions with no question word at the start; run a second pass on
  phrases like not working, price of, near me and read the unmatched top 100
  by hand.

File: library/s3/question-mining.md

### Q13
Why does the question list from Search Console cover only part of the
demand?

Expected: Rare queries are anonymised and absent from the query dimension;
  report the hidden share beside the list.

File: library/s3/question-mining.md

### Q14
How many term groups can Trends compare at once?

Expected: Up to 8 groups, with up to 50 terms in each.

File: library/s3/google-trends-craft.md

### Q15 (expert)
Trends shows nothing for an Arabic term. What is the likely cause and the
fix?

Expected: Non-Latin queries return data from places using those characters and
  low volume reads 0; combine with a variant using +, add an anchor term.

File: library/s3/google-trends-craft.md

### Q16
Why add an anchor term to a Trends comparison?

Expected: A rare term gets a scale against a stable high-volume term;
  otherwise both look flat or both huge.

File: library/s3/google-trends-craft.md

### Q17 (expert)
Why does BigQuery export history never reach back a year when a client asks
late?

Expected: Export starts on the day it is enabled and does not backfill;
  earlier history is only in the API pull or manual exports.

File: library/s3/bigquery-for-seo.md

### Q18
Which time zone do Search Console dates use?

Expected: Pacific time, so daily totals differ from Gulf-time analytics.

File: library/s3/bigquery-for-seo.md
