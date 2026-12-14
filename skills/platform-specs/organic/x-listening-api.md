# X API for listening: trends by place, alerts, query rules, cost

Verified: 2026-12-14 (docs.x.com pages read today; the Trend Locations
list itself is a live call and was not run: no token in this pack)

Map: values in "Exact values"; trends by place, "Trends by place";
alerts, "Trend alerts"; reposts and long posts, "What search matches";
price and credit, "Cost and credit"; testing a draft, "Replay a draft".
Posts, media and profile limits are in [x.md](x.md).

## Exact values

- Recent search `GET /2/tweets/search/recent`: last 7 days, up to 100
  posts a request, all developers. Query up to 512 characters
  (Enterprise 4,096) [S37220].
- Full archive `GET /2/tweets/search/all`: back to March 2006, up to
  500 posts a request, pay-per-use and Enterprise. Query up to 1,024
  characters (Enterprise 4,096) [S37220].
- URL cap: the percent-encoded request must stay under about 16 KB, or
  414 or 431. Accented Latin letters take 6 bytes, CJK 9, emoji 12;
  encode spaces as `+` [S37221].
- Operators are case-insensitive. Search matches a word with or
  without its diacritics; filtered stream rules match only with them
  [S37221].
- Engagement: `min_likes:`, `min_replies:`, `min_reposts:` take a
  non-negative integer, in recent and full-archive search. The web
  names `min_faves:` and `min_retweets:` return 400 [S37222].
- Language `lang:ar` is Arabic; `lang:` needs a standalone operator
  beside it [S37222].
- Order of operations, from 4 December 2026: search and counts apply
  `OR` before AND. Before that date AND came first, so a saved query
  such as `apple OR iphone ipad` now means `(apple OR iphone) ipad`.
  The filtered stream still applies AND before `OR`: bracket every
  group so one query reads the same in both [S37221].

## Trends by place

- List the places: `GET /2/trends/locations`. No parameters, no
  paging, a few hundred rows, returned whole. Each row has `woeid`,
  `name`, and when known `country`, `country_code`, `place_type`
  (`town`, `country` or `supername`) and `parent_id`. Store it and
  refresh about once a day [S37223].
- Get one place: `GET /2/trends/by/woeid/{woeid}`. `woeid` 1 is
  Worldwide (`supername`, no country, no parent). A country's parent is
  1; a town's parent is its country [S37224].
- Each trend returns `trend_name` and `tweet_count`. `tweet_count` is
  posts matching in the last 24 hours, reposts included. It is present
  only at 1,000 posts or more, otherwise left out. A count can be about
  10 minutes old. It replaces v1.1 `tweet_volume` [S37224].
- The response carries `meta.location` for the place [S37224].
- UAE place IDs: no docs page lists them. Call the locations endpoint
  and select rows with `country_code` `AE`; record the `woeid` of the
  country and of each town the list returns, with the date. If no `AE`
  row comes back, UAE trends cannot be read by place: use Worldwide and
  say so [S37223].
- Cost of a trends call: 0.010 dollars a request [S37225].

## Trend alerts

- Event `trends.new` in the X Activity API, subscribed with `POST
  /2/activity/subscriptions`. Filter `keyword` is required, 4 to 150
  characters, matched against `trend_name` as whole words, ignoring
  case; a leading `#` or `$` is optional. `bit` does not match
  `Bitcoin`; `world cup` matches `FIFA World Cup 2026` [S37226].
- Place: qualifier `woeid`, a positive 32-bit integer string with no
  leading zeros. Left out, only Worldwide trends match. One keyword may
  have a subscription per place [S37226].
- The page sets 4 to 150 characters and states no behaviour outside
  it. For a brand of 2 or 3 letters use a longer phrase it appears in,
  or a search query [judgment].
- Billing: 0.005 dollars per `trends.new` event delivered. Self-serve
  limit 1,500 subscriptions [S37225][S37226].

## What search matches

Re-read 2026-12-14 [S39420]: the repost rule below is unchanged.

- Reposts: a repost is matched on its own shortened `RT @user:` text.
  Words that sit deep in a long original do not match the repost; query
  the original, or add `-is:retweet` to drop reposts. Find reposts with
  `retweets_of:` or `retweets_of_tweet_id:` [S37221].
- Long posts over 280 characters: search matches the full text; the
  `text` field in the response is shortened, so ask for
  `tweet.fields=note_tweet` [S37221].
- Quote posts: search matches the quote's own words only; the stream
  matches the quote and the post it quotes [S37221].
- `-is:nullcast` must always be negated; do not negate a group, write
  `-a -b -c` [S37221].

## Cost and credit

- Pay per use; read 0.005 dollars a post; recent counts 0.005; full
  archive counts 0.010; 3 million post reads a cycle cap [S37225].
- Free credit: 20 dollars after the first purchase made with the first
  eligible credit or debit card (a card alone no longer earns it, since
  13 October 2026), plus a match of the first auto-recharge up to 50.
  Together 70 dollars. They expire 3 months after they are granted,
  are spent before purchased credit, and have no cash value [S37227].
- A spending limit per cycle blocks requests when reached. Same
  resource asked again in one UTC day is not charged again, a soft
  guarantee [S37225].

## Replay a draft

Before a query goes live as a saved search or alert:

1. Write the draft in the query log; bracket every OR group.
2. Run it on recent search with `max_results=100` and
   `tweet.fields=created_at,lang,note_tweet`. Done when you hold up to
   100 posts from the last 7 days. Cost: 0.005 dollars a post read.
3. Read all hits: precision is relevant over hits; 80 percent passes
   ([query testing](../../social-listening/query-testing.md)).
4. Run the same draft again with `-is:retweet`, then without; compare
   the counts to see how much of the volume is reposts.
5. Check the zero case: a draft that returns nothing in 7 days may be
   right for a quiet brand or wrong in syntax; run one known post's
   words to prove the draft can match.
6. Only then save it. Remember recent search sees 7 days and a stream
   rule sees only new posts, so a replay does not prove the stream will
   match; test the stream with a live post.
