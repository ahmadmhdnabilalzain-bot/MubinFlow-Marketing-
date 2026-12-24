# Query testing

Read before a query is used for a report, a benchmark or an alert.

## Two numbers, two samples

Precision: of the posts the query returns, the share that are about
the client. Recall: of the posts about the client that exist, the share
the query returns. Definitions follow the standard classification
metrics [S21].

## Step 0: replay the draft on X recent search

Applies to a query that will run on the X API, and only where the host
has a connected X API the owner has approved (it is paid). Detail, cost
and trends by place:
[X API for listening](../platform-specs/organic/x-listening-api.md).

1. Bracket every OR group; since 4 December 2026 search applies OR
   before AND, the stream applies AND first [S37221].
2. Run the draft on recent search (last 7 days, up to 100 posts a
   request). Done when you hold up to 100 hits with date and language.
3. Run it again with `-is:retweet` and compare counts: the gap is the
   repost share, and a repost matches only on its shortened text
   [S37221].
4. If it returns nothing, test one known post's words in the same
   syntax; zero hits from a wrong query and zero from a quiet brand
   look the same.
5. Pass the hits to Step 1. Case: a draft `(Dubai OR دبي) mall lang:ar`
   returns 12 hits; 9 are about the mall. Precision 9 of 12 is below the
   line, so add the noise terms before saving it as an alert.

## Step 1: precision on 100 hits

1. Pull the most recent 100 hits, then 100 random hits from the full
   period if volume allows. Done when you hold both lists.
2. Mark each hit relevant or not. One reader, one pass.
3. Precision = relevant / 100. At 80 percent or better the query
   passes [judgment]. Below that, find the top three noise patterns,
   add them to the noise block and repeat once.
4. Report the interval, not the point: at 100 hits a 80 percent
   result is roughly 71 to 87 percent (Wilson interval) [S22]. State it
   when the result sits near the line.

## Step 2: recall against a known set

1. Build a gold set of 50 or more posts you know exist: the client's
   own tagged posts, replies to its channels, posts found with
   each platform's own search in Arabic and English. Done when each
   has a link and a date.
2. Check how many the query returns. Recall = found / gold set.
3. Pass line 70 percent or better [judgment]. A tool cannot return a
   post its sources never collected, so list each miss with the reason:
   not collected, language filter, spelling not in the query, hidden
   account.
4. Add the spelling variants the misses show, then re-test. Stop when
   two rounds add no new variants.

## Step 3: balance across languages

Split the 100 hits by language of the post. If one language holds
under 10 percent of hits but the audience is split evenly, the query
is leaning on one script: add variants and re-test recall for that
language alone [judgment].

## Step 4: freeze and log

Freeze the query version, write the result into the query log
([query basics](query-basics.md)) and re-test every quarter and after
any tool or platform change.

## When the standard move is wrong

- Tiny brands: under 100 hits a month, read every hit; sampling is
  pointless.
- Event hashtags: precision is high by construction; test recall
  instead, since people misspell or drop the tag.

## Failure modes

- Testing precision on the newest hits only: one viral post can fill
  the sample. Mix newest and random.
- Treating a 100 percent recall on the client's own tagged posts as
  proof: tagged posts are the easy ones. Include untagged mentions.
- Fixing recall by widening the query without re-testing precision.

## Choosing

- A client's own channels only: platform insights and exports; no
  listening tool. Not a tool that infers what the platform reports.
- A brand with an ordinary name: one core block and a short noise
  block. A brand with a common word as its name: add a context block
  (as in the worked example) and test precision twice.
- A launch hashtag: test recall, because spellings drift; precision
  is high by construction. Not the 100-hit precision first.
- A brand under 100 hits a month: read every hit and skip sampling.

Traps: a precision test on the newest 100 only; a recall gold set made
only of the client's tagged posts; widening the query after a recall
miss without re-reading precision. The 71 to 87 percent interval at
100 hits is a Wilson interval; at 200 hits an 80 percent result runs
about 74 to 85 percent [S22].

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
