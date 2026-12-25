# Questions M3 part 2: seo-specialist, research depth

Answer from the pack alone. Dated 2026-12-14. Expert items are marked
(expert); selection items (selection).

### Q19 (expert)
What are two cost controls for the Search Console export in BigQuery?

Expected: Set a partition expiry (not a table expiry) and filter on data_date,
  selecting only needed columns; test on a week first.

File: library/s3/bigquery-for-seo.md

### Q20
Who pays for the BigQuery export?

Expected: The client's Cloud project, which needs billing; it needs the owner.

File: library/s3/bigquery-for-seo.md

### Q21
What does GoAccess's crawlers-only option do?

Expected: It parses and shows only requests whose user agent matches a
  crawler.

File: library/s3/log-analyser-tools.md

### Q22 (expert)
In the own run GoAccess reported 1,965 crawler requests. What must you still
do before reporting them as Googlebot?

Expected: Verify by reverse and forward address lookup or Google's published
  address files; the tool reads only the user-agent text.

File: library/s3/log-analyser-tools.md

### Q23
When is ELK too much?

Expected: For a single-site agency job with one log file; it needs servers and
  upkeep and the cost needs the owner.

File: library/s3/log-analyser-tools.md

### Q24 (expert)
What forecast method beat the naive guess in the own run, and by how much?

Expected: Index plus trend, 3.6 per cent error against 7.6 per cent for same
  month last year, on invented data.

File: library/s3/demand-forecasting.md

### Q25
When do you keep a spreadsheet rather than use Python?

Expected: One-off views under a few thousand rows that the client must edit.

File: library/s3/python-for-seo.md

### Q26
Why use python3 -I and a separate scripts folder for untrusted files?

Expected: Python loads modules from the script's folder first; a planted file
  with a library's name would run.

File: library/s3/python-for-seo.md

### Q27 (expert)
What is wrong with averaging CTR across rows?

Expected: It averages averages; sum clicks and impressions first, then divide.

File: library/s3/python-for-seo.md

### Q28 (selection)
A client with 30 months of Search Console wants a summer forecast for AC
servicing. Index plus trend, or Trends alone?

Expected: Index plus trend from their data with a backtest. Trends alone hides
  their level and gives no range.

File: library/s3/demand-forecasting.md

### Q29 (selection)
A brand-new site wants to time a Ramadan gift campaign. Plain month index or
days-to-event?

Expected: Days-to-event from related-term shape, labelled borrowed. A month
  index misplaces Ramadan and a short history is noise.

File: library/s3/demand-forecasting.md

### Q30 (selection)
A shop owner asks for 400 FAQ pages, one per question. What do you offer?

Expected: Refuse the format; place about 20 sections on 8 pages, open a page
  only for a group with its own intent. One page per question is a scaled
  pattern.

File: library/s3/question-mining.md

### Q31 (selection)
A hub needs 300 real questions in 2 languages. Autocomplete only, or more?

Expected: The API pull plus site search and chat logs, then clustering.
  Autocomplete alone gives no counts and varies by place.

File: library/s3/question-mining.md

### Q32 (selection)
A team has an AI draft for 12 service pages with technician facts. Ship,
hold or refuse?

Expected: Ship after the batch test and the automated sample read; the facts and
  checks make the pages pass; a pilot first.

File: library/s3/scaled-content-policy.md

### Q33 (selection)
300 area pages differ only by the area name. Ship or rebuild?

Expected: Do not ship; build the few real area pages. Overlap is far over the
  line and no page holds a unique fact.

File: library/s3/scaled-content-policy.md

### Q34 (selection)
A small shop wants BigQuery for 3 months of data. What do you advise?

Expected: Do not start it: export monthly by hand or use the API pull. Cloud
  cost needs the owner and the volume does not justify it.

File: library/s3/bigquery-for-seo.md

### Q35 (selection)
One question: Googlebot 5xx count on Tuesday. Which tool?

Expected: grep and awk on the file; installing anything is waste.

File: library/s3/log-analyser-tools.md

### Q36 (selection)
Which tool answers which sitemap pages were not fetched in 30 days?

Expected: Python joined to the sitemap list. A dashboard tool cannot do the
  join.

File: library/s3/log-analyser-tools.md
