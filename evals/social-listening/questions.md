# Questions for the social-listening pack

Each question is answered from the pack alone. The expected answer and
the file that holds it follow the question.

### Q1
How many characters may a recent-search query hold on the X API at self-serve
level, and how many for full archive?
- Answer: 512 for recent search; 1,024 for full archive; 4,096 at enterprise.
- File: query-basics.md

### Q2
How far back does X recent search reach?
- Answer: The last 7 days; full archive needs pay-per-use or enterprise access.
- File: platform-access.md

### Q3
Why not negate a group on the X API?
- Answer: Groups cannot be negated; write separate negations such as -a -b -c.
- File: query-basics.md

### Q4
What are the three blocks of a listening query?
- Answer: Core names, context words, noise filter.
- File: query-basics.md

### Q5
Why is a wildcard on an Arabic root unsafe?
- Answer: It pulls unrelated words; list the forms instead.
- File: query-basics.md

### Q6
What precision passes a query, and on how many hits?
- Answer: 80 percent or better on a sample of 100 hits.
- File: query-testing.md

### Q7
What recall passes a query and how is it measured?
- Answer: 70 percent or better against a gold set of 50 or more known posts.
- File: query-testing.md

### Q8
At 100 hits, what is the rough interval around 80 percent precision?
- Answer: About 71 to 87 percent (Wilson interval).
- File: query-testing.md

### Q9
Name four Arabic spelling variations a query must handle.
- Answer: Alef forms, ى/ي, ة/ه, hamza, tatweel, diacritics, letter stretching
  (any four).
- File: arabic-query-variants.md

### Q10
Why does a search for سحاب miss بسحاب?
- Answer: Particles ب, ل, و, ف, ال attach to the noun; list the forms unless
  the tool strips them.
- File: arabic-query-variants.md

### Q11
What do the digits 3, 7 and 2 stand for in Franco-Arabic?
- Answer: 3 is ع, 7 is ح, 2 is ء.
- File: arabic-query-variants.md

### Q12
How accurate was Arabizi detection and conversion in the cited study?
- Answer: Detection 98.5 percent; conversion 88.7 percent.
- File: arabic-query-variants.md

### Q13
How are Arabic hashtags spaced, and what should you test?
- Answer: An underscore replaces spaces; test with and without the underscore.
- File: arabic-query-variants.md

### Q14
What is the rule for a brand that is an ordinary word?
- Answer: Require a context word near it, using proximity or AND.
- File: arabic-query-variants.md

### Q15
Why should you not filter by language before testing recall?
- Answer: Many Gulf posts mix scripts and tools mislabel language; a filter
  drops Arabizi and mixed posts.
- File: arabic-query-variants.md

### Q16
What typical accuracy does one vendor state for its sentiment model?
- Answer: Around 60 to 75 percent, and two humans agree about 80 percent of
  the time.
- File: sentiment-test-design.md

### Q17
How many posts are in the sentiment test and what are the strata?
- Answer: 200: 70 Gulf dialect, 40 MSA, 30 Arabizi or mixed, 40 English, 20
  short or sarcastic.
- File: sentiment-test-design.md

### Q18
How many posts per author at most, and why?
- Answer: Two, so one author cannot drive the result.
- File: sentiment-test-design.md

### Q19
What is the 95 percent interval for 75 percent accuracy on 200 posts?
- Answer: About 69 to 80 percent.
- File: sentiment-test-design.md

### Q20
What kappa gate must the two labellers reach?
- Answer: 0.60 or better; below it, revise the guide and relabel.
- File: sentiment-test-design.md

### Q21
Why must tuning posts differ from scoring posts?
- Answer: Scoring on tuned data inflates the result; hold out 100 new posts.
- File: sentiment-test-design.md

### Q22
How is a sarcastic post labelled?
- Answer: By its intended meaning; if readers cannot agree, unclear with a
  sarcasm flag.
- File: labelling-guide.md

### Q23
How is ما شاء الله attached to a brand labelled, and حسبي الله عليهم?
- Answer: Positive; strong negative.
- File: labelling-guide.md

### Q24
How is a mixed post with equal weight labelled?
- Answer: Neutral with the mixed flag.
- File: labelling-guide.md

### Q25
What are the pass-line thresholds?
- Answer: Accuracy 0.75, macro-F1 0.70, negative recall 0.70, no stratum of
  30+ posts below 0.60.
- File: sentiment-pass-line.md

### Q26
What does a conditional verdict allow?
- Answer: Using the tool to find negatives for the reader panel; no
  sentiment split in the report.
- File: sentiment-pass-line.md

### Q27
When is a sentiment test failed outright?
- Answer: Accuracy below 0.65 or negative recall below 0.50.
- File: sentiment-pass-line.md

### Q28
Why is negative recall weighted most?
- Answer: Crises sit in negative posts; missing a third silences alerts.
- File: sentiment-pass-line.md

### Q29
State the re-test cadence and the spot check trigger.
- Answer: Quarterly and on triggers; weekly 20-post check, six or more wrong
  triggers a re-test.
- File: sentiment-pass-line.md

### Q30
How big a change between tests counts as noise?
- Answer: Under 5 points at 200 posts.
- File: sentiment-pass-line.md

### Q31
In the worked confusion table, what are accuracy and the verdict?
- Answer: 0.73 and conditional (accuracy under 0.75, negative recall 0.66).
- File: sentiment-pass-line.md

### Q32
What must be printed under every results chart?
- Answer: Query version, sources, date range and time zone, test verdict,
  share unlabelled.
- File: reading-results.md

### Q33
How big a share-of-voice change is noise?
- Answer: Under about 3 points unless the base is thousands of mentions.
- File: reading-results.md

### Q34
What top-10 author share signals a few voices?
- Answer: Above 40 percent.
- File: reading-results.md

### Q35
How many posts per cluster do you read, and why?
- Answer: 20 random posts, to name the cluster in the client's words.
- File: reading-results.md

### Q36
State the crisis volume signal.
- Answer: Hourly mentions above 3 times baseline, or above the 95th percentile
  3 hours running.
- File: crisis-thresholds.md

### Q37
State the negativity signal and its minimum.
- Answer: Negative share 15 points above baseline over 3 hours with at least
  30 negative posts.
- File: crisis-thresholds.md

### Q38
When is a spike level 2?
- Answer: Two signals, or a safety, health, legal or religious claim, or media
  or regulator involvement.
- File: crisis-thresholds.md

### Q39
What baseline period is used?
- Answer: 8 weeks of hourly and daily volume, events excluded or separate.
- File: crisis-thresholds.md

### Q40
Which Arabic news feeds were served live on the check date?
- Answer: Al Jazeera's Arabic and English public RSS feeds.
- File: arabic-news-monitoring.md

### Q41
What does GDELT offer for news?
- Answer: 65 translated languages, updated every 15 minutes; use for trends,
  not exact clips.
- File: arabic-news-monitoring.md

### Q42
How are reprints counted?
- Answer: Originals and reprints counted apart; each outlet once per story.
- File: arabic-news-monitoring.md

### Q43
Can a UAE agency use the TikTok Research API?
- Answer: No; eligibility on its page is for academic bodies in listed regions
  and some not-for-profits.
- File: platform-access.md

### Q44
What is the YouTube default quota?
- Answer: 10,000 units a day for ordinary calls; search.list has its own 100
  calls a day.
- File: platform-access.md

### Q45
What does no listening tool see?
- Answer: Private accounts and groups, WhatsApp, direct messages, hidden or
  deleted posts.
- File: platform-access.md

### Q46
How many posts to read for a share within 5 points at 95 percent?
- Answer: About 384; 196 for 7 points; 96 for 10 points.
- File: tool-limits.md

### Q47
What do you do when only English passes the test?
- Answer: Report English sentiment, say Arabic is not measured, report Arabic
  as counts.
- File: tool-limits.md

### Q48
What does GPTAraEval find about dialect?
- Answer: Both ChatGPT and GPT-4 did worse on dialect than Modern Standard
  Arabic; tuned Arabic models beat ChatGPT.
- File: arabic-sentiment-research.md

### Q49
What did the best team score on NADI 2024 dialect identification?
- Answer: 50.57 F1.
- File: arabic-sentiment-research.md

### Q50
What does the ArSarcasm 2021 system score show?
- Answer: F1 0.62 on sarcasm and 0.715 on the sentiment measure; sarcasm stays
  weak.
- File: arabic-sentiment-research.md

### Q51
Which law is the UAE personal data law cited here?
- Answer: Federal Decree Law No. 45 of 2021.
- File: privacy-and-terms.md

### Q52
May a listening job infer a person's religion from dialect or name?
- Answer: No.
- File: privacy-and-terms.md

### Q53
What was the query precision in the Sahaab example after noise terms?
- Answer: 86 of 100 relevant (illustrative).
- File: worked-example.md

### Q54
What did the Sahaab example show about the name?
- Answer: سحاب means clouds, so weather posts inflated volume; context terms
  needed.
- File: worked-example.md
