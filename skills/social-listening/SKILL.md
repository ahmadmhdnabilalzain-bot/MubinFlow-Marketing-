---
name: social-listening
description: >-
  Shared pack on social listening for UAE and Gulf brands in Arabic and
  English: building queries (dialect spellings, Franco-Arabic, hashtags,
  misspelt brand names), testing a query, testing a listening tool or a
  model's sentiment on 200 reader-labelled Gulf posts with a confusion
  table, a pass line and a re-test cadence, reading results (share of
  voice, topic clusters, who is speaking), crisis thresholds, Arabic news
  monitoring, platform data access, and what to do where a tool cannot be
  trusted. Load it before setting up, trusting or reporting any listening
  or sentiment number.
---

# Social listening: query it, test it, then read it

A listening tool counts posts that match a query and labels their
sentiment. Both steps fail quietly in Arabic. This pack makes the agent
prove a query and a sentiment label on the client's own posts before
anyone reads a chart.

## How to use the pack

1. Write the query with [query basics](query-basics.md) and the Arabic
   variants in [Arabic query variants](arabic-query-variants.md).
2. Test it with [query testing](query-testing.md). An untested query
   does not feed a report.
3. Before quoting any sentiment figure, run the test in
   [sentiment test design](sentiment-test-design.md); score it with
   [pass line and cadence](sentiment-pass-line.md).
4. Read results with [reading results](reading-results.md); set alerts
   with [crisis thresholds](crisis-thresholds.md).
5. Where the test fails or the data cannot be had, follow
   [when a tool cannot be trusted](tool-limits.md).

## Operating principles

1. Test before trusting. A tool's language list says it accepts Arabic,
   not that it reads Gulf Arabic correctly.
2. The client's own posts are the test. A public benchmark shows what
   is possible, not what the tool does on this brand.
3. Report the base. A share, a sentiment split or a volume carries the
   query version, date range, sources and the test result.
4. Neutral is the largest honest class. Do not publish a positive-minus-
   negative score without the neutral and unreadable shares beside it.
5. Read before alerting. A spike is a prompt to open 50 posts, not a
   conclusion.
6. A sample read by the reader agents beats a dashboard that failed its test.
7. Private data stays private. Collect public posts only; see
   [privacy and terms](privacy-and-terms.md).

## Defaults (other packs link here)

- Test set: 200 posts, two labellers, kappa 0.60 or better before the
  tool is scored ([sentiment test design](sentiment-test-design.md)).
- Pass line, re-test cadence and the record sheet:
  [pass line and cadence](sentiment-pass-line.md),
  [record sheet](record-sheet.md).
- Query precision 80 percent or better on a 100-post sample
  ([query testing](query-testing.md)).

## Definition of done for a listening output

A figure leaves with: query version, sources, date range and time zone,
language mix, the latest sentiment test date and result, and the share
of posts the tool could not label. Modelled or estimated values are
labelled.

## Escalate

- Test fails and the client wants sentiment charts anyway: to the
  marketing analyst and the account manager, with the confusion table.
- A crisis threshold is crossed: to the social media manager and the
  account manager at once ([crisis thresholds](crisis-thresholds.md)).
- A request to collect private groups, profile people or store
  personal data: decline and tell the account manager.

## Router

- [Query basics](query-basics.md): read when writing or editing any
  listening query or a tool's Boolean syntax, or deciding whether
  reposts on X count (`-is:retweet`, bracket every OR, 512 characters).
- [Arabic query variants](arabic-query-variants.md): read when a query
  must catch Arabic spellings, dialect, Franco-Arabic, hashtags or
  misspelt brand names.
- [Query testing](query-testing.md): read before a query is used for a
  report or an alert; includes replaying a draft on X recent search.
- [Sentiment test design](sentiment-test-design.md): read when testing a
  tool or a model on Gulf posts.
- [Labelling guide](labelling-guide.md): read when labelling the 200
  posts or settling a disputed label.
- [Pass line and cadence](sentiment-pass-line.md): read when scoring
  the test, setting the pass line or scheduling a re-test.
- [Record sheet](record-sheet.md): read when logging a test or a
  re-test.
- [Reading results](reading-results.md): read when reporting share of
  voice, topics or who is speaking.
- [Voice of customer](voice-of-customer-synthesis.md): read when a
  client wants themes and wording from reviews, comments or messages.
- [Crisis thresholds](crisis-thresholds.md): read when setting alerts or
  judging whether a spike is a crisis.
- [Arabic news monitoring](arabic-news-monitoring.md): read when
  watching Arabic and English news, wires and feeds.
- [Platform data access](platform-access.md): read when asking what a
  tool or an API can and cannot collect.
- [When a tool cannot be trusted](tool-limits.md): read after a failed
  test, a coverage gap or a doubtful chart.
- [Arabic sentiment research](arabic-sentiment-research.md): read when a
  client asks what academic benchmarks show.
- [Privacy and terms](privacy-and-terms.md): read before collecting,
  storing or sharing post data.
- [Worked example](worked-example.md): read for a full listening set-up
  and report for a fictional client.
- [Sources](sources.md): read to check any tagged fact.
