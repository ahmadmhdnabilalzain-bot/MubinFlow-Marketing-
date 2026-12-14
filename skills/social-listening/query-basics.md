# Query basics

Verified: 2026-12-10

Read when writing or editing any listening query, or moving a query
between tools.

## The three-part query

Build every query from three blocks, then join them.

1. Core: the names the audience uses for the brand, product and people
   (all scripts and spellings; see
   [Arabic query variants](arabic-query-variants.md)).
2. Context: words that prove the post is about the brand, not the
   same word used otherwise. Needed only when a name is a common word.
3. Noise filter: words and phrases that mark irrelevant posts, found by
   reading hits, never guessed.

Done when the three blocks are written separately in the query log
and the joined query returns posts you can read.

## Operators in practice

- A listening tool takes AND, OR, NOT, quoted phrases, wildcards and
  proximity such as `brand NEAR/5 crisis`; exact syntax differs by
  vendor [S2]. Read the tool's own help page before copying a query.
- Quote every multi-word name. Group every OR list in parentheses; an
  unbracketed OR binds before AND in X search from 4 December 2026
  (AND came first before), but AND before OR in its filtered stream
  [S37221].
- Negation cannot stand alone and groups cannot be negated on the X
  API; write `-a -b -c`, not `-(a OR b OR c)` [S6].
- Reposts on X (re-read 2026-12-14 [S39420]): decide in the query
  whether reposts count. A repost "is matched on its own shortened
  RT @user: text", so words deep in a long original do not match it.
  Write the query for the original post; add `-is:retweet` when the
  report counts original voices, and leave it off when reach of a
  message is the question. State the choice in the query log, and
  test both ways in [query testing](query-testing.md), Step 0.
- Language filter: the X API has `lang:` [S6]. Filter by language
  last, after the query works; language labels on short or mixed posts
  are unreliable [judgment].
- Wildcards: use them for English stems (`roast*`). Do not use them
  for Arabic prefixes; list the forms instead, because a wildcard on a
  short Arabic root pulls unrelated words [judgment].

## Limits that shape a query

- X recent search covers the last 7 days; full archive covers the whole
  archive and needs pay-per-use or enterprise access [S5].
- Query length on the X API: 512 characters for recent search and
  1,024 for full archive at self-serve level; 4,096 at enterprise [S6].
  A long Arabic variant list can hit it; split into two saved queries
  and add them.
- A tool may cap the number of keywords per query; read its help
  page and record the cap in the query log [judgment].

## Query log

Keep one log row per query version: id, client, date, author, the
three blocks, tool, sources, languages, known gaps, test result.
Change a query only by writing a new version. A trend line across a
version change is broken; mark the break in the report.

## Worked mini-example (fictional)

Client: Rimal Roastery, a coffee roaster. Name "Rimal" is also a common
Arabic word for sand (رمال).
- Core: `"Rimal Roastery" OR "رمال للتحميص" OR rimalroastery`
- Context for the short name: `Rimal AND (coffee OR قهوة OR "بن" OR
  roast*)`
- Noise: `-"رمال متحركة" -"Rimal Dunes"` after reading 100 hits.
- Done when 100 hits show 80 or more on the client [judgment].

## Failure modes

- A short brand name matches common words: precision collapses. Add
  context terms or drop the name from the core and keep handles.
- Over-wide OR lists in one block hide which term drives volume. Keep
  one saved query per name family so volume can be split.
- Silent changes: a tool edits stemming or language detection. Re-run
  the test in [query testing](query-testing.md) each quarter.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
