# Depth questions, unit D28 (social listening)

Technical questions. Types: E expert, S selection, B basic.

### Q14700 (S)
A client wants emotion classes (anger, joy) beside sentiment. Which
approach, and why not the others?
- Answer: a separate task with its own guide and its own kappa. Not a
  flag on the sentiment guide, which would mix two tasks, and not a
  five-point scale, which costs agreement.
- File: labelling-guide.md

### Q14701 (E)
Raw agreement between two readers is 88 percent yet kappa is 0.31. Why,
and what do you do?
- Answer: one class (usually neutral) dominates, so chance agreement is
  high. Redraw the 200 so no class passes about 50 percent, or report
  per-class agreement.
- File: labelling-guide.md

### Q14702 (B)
Two readers still disagree on a sarcasm post after one round. Label?
- Answer: unclear, flag sarcasm. Do not vote it in.
- File: labelling-guide.md

### Q14703 (E)
Five readers label with some posts missing. Which agreement statistic?
- Answer: Krippendorff's alpha, which takes any number of coders and
  missing data; Cohen's kappa needs exactly two.
- File: record-sheet.md

### Q14704 (S)
A tool is re-tested after a vendor update. Keep or rewrite the guide?
- Answer: keep the guide and the old post set, add about 50 fresh posts,
  so the result compares. A new guide breaks the comparison.
- File: record-sheet.md

### Q14705 (B)
Why keep reader_a and reader_b columns rather than only the settled class?
- Answer: so kappa can be recomputed after a rule change.
- File: record-sheet.md

### Q14706 (E)
On 2026-12-14 what did the X API pricing page say about reading posts?
- Answer: pay-per-usage credits; 0.005 USD per post resource read, capped
  at 3 million post reads a month; higher volume needs enterprise.
- File: platform-access.md

### Q14707 (S)
A client wants Instagram and Facebook public posts in a report. Route?
- Answer: ask the vendor which Meta data it holds and under what
  agreement. The Meta Content Library is a controlled research route
  with approval and contract terms, not a commercial feed.
- File: platform-access.md

### Q14708 (B)
How many YouTube Data API units a day by default, and what does
search.list have?
- Answer: 10,000 units; search.list has its own bucket of 100 calls.
- File: platform-access.md

### Q14709 (E)
A brand gets 3 mentions an hour. Does the 3-times-hourly-mean alert work?
- Answer: no; it fires on noise. Count per day and alert on the 95th
  percentile of the daily count.
- File: crisis-thresholds.md

### Q14710 (S)
A clinic sees a first credible claim of a health risk at 4 posts. Level?
- Answer: level 2 at the first credible claim whatever the volume, tell
  the account manager and client, pause scheduled posts.
- File: crisis-thresholds.md

### Q14711 (E)
A recall test on 60 gold posts finds 38. What interval, and the lesson?
- Answer: 63 percent, Wilson about 51 to 74 percent; a small gold set
  gives a wide interval, so state it and do not read it as a point.
- File: query-testing.md

### Q14712 (S)
A launch hashtag query: test precision or recall first?
- Answer: recall; precision is high by construction, spellings drift.
- File: query-testing.md

### Q14713 (E)
Two tools: 0.74 and 0.77 accuracy on 200 posts. Which, and why?
- Answer: do not choose on that gap; it is inside the noise. Choose by
  negative recall and by the weakest stratum.
- File: sentiment-pass-line.md

### Q14714 (S)
Tool passes in English, fails in Gulf dialect. What goes in the report?
- Answer: English shares with the test line, Arabic as counts, the gap
  stated. Not one blended share.
- File: sentiment-pass-line.md

### Q14715 (E)
Hand-reading to state a share within 5 points at 95 percent?
- Answer: about 384 random posts; 196 for 7 points, 96 for 10.
- File: tool-limits.md

### Q14716 (S)
The tool misses a platform the audience uses. Do you scrape it?
- Answer: no. State the gap, add a manual weekly route from the
  platform's own search, tell the account manager it is a tool choice.
- File: tool-limits.md

### Q14717 (B)
Does being public mean Federal Decree Law 45 of 2021 does not apply?
- Answer: no; reach depends on facts and the text is in Arabic only.
  Ask counsel through the account manager; no claim of compliance.
- File: privacy-and-terms.md

### Q14718 (E)
In the worked example, why is kappa 0.66 not safe to rely on?
- Answer: it is only just above 0.60; re-test readers on the first 50
  new posts.
- File: worked-example.md
