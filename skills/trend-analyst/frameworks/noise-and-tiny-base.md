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
   read by the reader panel or a script
   ([sensitivity screen](sensitivity-screen.md)).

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

## How often does the rule fire by chance

Read when asked "how many false alarms", "is the rule noisy" or
"should we pay for the bigger sample". The decision rests on flags a
week, not on whether the rule looks sensible.

1. Take the mean m the series would have if nothing changed. For
   sampled counts use the sampled mean (true daily mean times the
   sample rate); the rule reads sampled counts, so so does the chance.
2. For a window of d days the count is Poisson with mean m x d. Old
   and new windows are independent draws from it.
3. The rule fires when new over old reaches the ratio (an old count
   of 0 is read as 1) and the new count reaches the minimum. Sum the
   chance of every such pair exactly; do not judge it by eye. This
   check is short enough to run:

```
from math import exp, lgamma, log
def pm(l, k): return exp(-l + k*log(l) - lgamma(k+1))
def fire(l, ratio=2, mn=6, top=150):
    return sum(pm(l, o) * pm(l, n) for o in range(top)
        for n in range(top) if n >= mn and n >= ratio*max(o, 1))
```

4. Flags a week = chance x checks a week x terms watched. Rolling
   windows overlap, so this is an upper bound; say so.
5. Set it against the price of the upgrade: false flags cost reading
   time and a spoilt re-read; a bigger sample multiplies m.

Table (fictional): 3-day windows, ratio 2, new count at least 6,
one check a day, seven a week, one term.

| Daily mean | Chance per check | Flags a week |
|---|---|---|
| 3 | 0.097 | 0.68 |
| 5 | 0.042 | 0.29 |
| 10 | 0.006 | 0.04 |

The false rate falls steeply as the mean rises: doubling 5 to 10
cuts it about seven times. Worked: a term of 50 a day sampled at 10
per cent has m = 5; the rule fires by chance about 4 checks in 100,
about 0.3 flags a week per term, 6 a week over 20 terms. A sample of
one in five makes m = 10: 0.8 a week over 20 terms. State the
upgrade as flags removed, not as "better data" [judgment].

## Unequal windows

A week of eight days (an export that ran one day long, a holiday
shift) is not a week. Divide each period by its own days first, then
compare, then read the ratio. Say it on the row.

Worked case (fictional): a term read 280 over an 8-day window and 196
over the 7 days before. Raw ratio 1.43; per day 35 against 28, ratio
1.25, under the 2.0 floor: `watch`. If the stem does not say which
window is meant, give both readings (raw and per day) and say which
decides: per day.

## Failure modes

- A ratio quoted without the counts beneath it.
- A 0 read as "no interest".
- A spike day read as a rise.
- A tiny-base ratio rounded into a ride.

## Choosing

- Noise test (five steps): fits any search series with zero days or a
  small anchor ratio; skip it only when the 28-day mean is large.
- Count spread (2 x root): fits posts and accounts; does not fit
  search indices, which are scaled, not counted.
- Sum the variants first when the term is Arabic: a spelling problem
  looks like noise and is not.
- Near alternative to all: say "sign, not rising" and wait a week.
