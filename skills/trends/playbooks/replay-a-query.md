# Playbook: replay a draft query before it goes live

## Trigger

A draft X query is to become a standing alert or a stream rule. Output:
one line per query: `go`, `fix` or `drop`, with counts and the day.

## Limits [S38504][S38505]

| Item | Value |
| :- | :- |
| Recent search window | last 7 days; `start_time` inside it |
| `max_results` | 10 to 100, default 10 |
| `sort_order` | `recency` or `relevancy` |
| Counts call | `granularity` `minute`, `hour` (default), `day` |
| Counts cost | 0.005 US dollars a request; posts 0.005 each |
| Query length | 512 characters on recent search |

## Steps

1. Write the draft as a single string; count its characters; over
   512 splits it. Replay it as it stands: change nothing until step 5.
   Done when each part is under the cap.
2. Run the counts call on the last 7 days, `granularity` `day`. Done
   when seven daily totals are noted. Counts cost less than reading.
3. Judge volume: minimum volume is 5 posts a day [judgment]; under it
   the query is silent and the answer is "not enough to say", not a
   trend. Over 2,000 a day is noisy. Done when the query is marked
   silent, usable or noisy.
4. Read one page (`max_results` 20, `relevancy`, then `recency`) and
   mark each post on topic or off. Done when 20 are marked.
5. Precision is on-topic over read. Under 0.8 add `-is:retweet`,
   exclude the off-topic word, or add `lang:ar`; re-run steps 2 to 4.
6. Check reposts: a repost matches on its short `RT @` text, so query
   the original ([query testing, Step 0](
   ../../social-listening/query-testing.md)). A stream rule sees only
   the first 280 characters.
7. Write `go` (precision 0.8 or more, usable; a silent query only as
   a weekly sweep), `fix` or `drop`, with the
   hour in Gulf time of the next re-run.

## Worked case

Draft: `(مطعم OR restaurant) "Dubai Creek" lang:ar`. Counts by day:
3, 2, 4, 1, 5, 2, 3: silent, 20 a week. Read 20: 9 on topic, 0.45.
Add `-is:retweet`, drop `restaurant`: 20 a week, 17 on topic, 0.85.
Result `go` for a weekly sweep, not an alert; re-run 17:00 Gulf time.
