# Noise and the tiny base

Read when a ratio looks big and the numbers under it are small: an
Arabic search term that reads 0 on many days, a format seen on two
accounts, a gain from one post to three. The thresholds are agency
rules of thumb [judgment] fixed before reading.

## Why low volume is noise

Google Trends hides terms searched by very few people as 0, and adds
statistical noise to protect privacy that is most visible on queries
with low or no search interest; apparent one-off spikes on such a
series are not real searches [S1][S26]. A series is scaled 0 to 100
on its own peak, so the same index means a different volume for each
term. Two consequences: a mean of 3 can be a handful of searches, and
a zero day is "too few to show", not "nobody searched".

## The search noise test

Run it on every search series before the rule is applied. Write each
figure in the row.

1. **Zero days**: count the days that read 0 in the 28-day base and in
   the last 7. Seven or more of 28, or two or more of the last 7, is a
   thin series.
2. **Anchor**: read a steady term of the same kind in the same place
   and span, on the same chart (for a school retailer, "school
   uniform"). If the term's 28-day mean is under a tenth of the
   anchor's, it is near the floor: the ratio is a ratio of rounding.
3. **Sum the variants**: join the spellings with + and run again
   ([language and search](language-and-search.md)). A thin series that
   becomes steady is a spelling problem, not noise.
4. **Widen**: run the 90 days and the same D-weeks last year. A 7-day
   mean that sits inside the range of the earlier 90 days is not a
   rise.
5. **Second source**: a thin series is never one of the two kinds of
   source. It may be a sign; the second kind must be posts or a list
   read by a person.

Verdict, written in the row: `trusted` (none of the flags),
`met on paper, not trusted` (the rule is met and a flag stands), or
`noise` (the rule is not met and a flag stands).

Worked example. Term "غداء المدرسة" and its variants, UAE, 90 days:
28-day mean 2.4, 7-day mean 5.1, ratio 2.13, three days above. Days
reading 0: 9 of 28. Anchor "school bag" mean 41: 2.4 / 41 is 6%.
Two flags (zero days, anchor). The rule is met on paper (2.13 over
2.0, three days above) and is not trusted: a sign. After the + join the
28-day mean is 4.0 and zero days are 3 of 28: the new ratio 5.1 / 4.0
is 1.28, below the rule: noise. The first figure is not quoted.

## A count has a spread

For counts of posts or accounts, a count of n varies by about the
square root of n by chance [judgment]. A rise from `before` to `now`
is worth a word only when

    (now - before) > 2 x sqrt(now + before)

Worked: 5 posts now against 2 before: 3 against 2 x 2.65 = 5.3, inside
the spread, so "no change that counts". 14 now against 1: 13 against
2 x 3.87 = 7.7, outside it. The test is a brake, not a rule: the
posts rule and the accounts rule still apply.

## The tiny base

A ratio is a tiny-base ratio when the "before" side is a handful: a
28-day mean under 2 on the index, fewer than 5 posts in the set, or
fewer than 3 distinct accounts.

- A ratio from a zero base is "new", never a number and never "x".
- Write the counts beside the ratio, every time: "4.1 (4.9 over 1.2),
  2 accounts, 7 posts, 2 days above". The ratio is never rounded into
  a verdict.
- A tiny base cannot meet the posts rule (3 accounts) or the search
  rule (3 days above) however large the ratio. It is a sign.
- Call: Seed, `watch`, a re-read hour, and the one figure that moves
  it, in numbers: "a third account, or three days above 2.0".
- No median for a set of fewer than five posts
  ([pre-handoff](../checklists/pre-handoff.md)); say "not enough to
  say".

Worked example. Invented client Sahla Home, format "fridge organiser
reset": 2 accounts, 6 posts in 14 days, none in the 28 before; search
5.4 over 1.5 is 3.6, two days above. Accounts 2 of 3
needed, days 2 of 3 needed: both rules unmet. Tiny base. `watch`, Seed,
re-read Thu 10:00 Gulf, moved by a third account or a third day above
the earlier mean. Never "3.6 times, ride".

## Failure modes

- A ratio quoted without the counts beneath it.
- A 0 read as "no interest".
- A spike day read as a rise.
- A tiny-base ratio rounded into a ride.
