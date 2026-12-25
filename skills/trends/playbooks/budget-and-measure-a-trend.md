# Playbook: budget a trend you set, and measure it clean

## Trigger

A [set a trend](set-a-trend.md) proposal with a fixed sum, and again at
each read of the test. Output: the budget table with a reserve, the
success rule written first, and the count of adopters that excludes
every post the client caused.

## Inputs

The sum and the weeks; the maker's hours a week and rate; the sizing
table of `set-a-trend`; creators' fees, permit numbers and posting
accounts the Account Manager gives you; the cost of a cleared sound.

## Part 1: the money

1. **Hours the maker has**: hours a week times weeks.
2. **Episodes that fit**: episode 1 takes 12 hours, each later one
   5.5 ([sizing table](set-a-trend.md)): hours for n episodes are
   12 + 5.5 x (n - 1). Take the largest n that fits the hours, then
   cost it: hours times the hourly rate.
3. **Fixed lines**: each cleared and labelled creator's fee (advice
   only: we sell no influencer work until talent signs up); a sound
   (a commissioned original or a cleared library track; a borrowed
   viral sound is never a line, it dies with the trend and may not be
   cleared for paid use).
4. **Reserve**: the sum minus all lines. It must be at least 5% of the
   sum [judgment]; below that, drop an episode or a line. The reserve
   is spent only on a named person's decision, never by default.
5. **The table adds to the sum or less.** Write the total and the
   reserve beside it. If a line is conditional, give both totals.
6. **Refusals with reasons**: no spend on an uncleared creator, a
   post through another account, a borrowed sound, or paid reach
   behind a sign.

Worked example. Invented client Bahar Tea House, 8 weeks, AED 15,000.
Maker 5 hours a week at AED 150: 40 hours.

| n episodes | Hours | Fits 40? |
|---|---|---|
| 5 | 12 + 4 x 5.5 = 34 | yes |
| 6 | 12 + 5 x 5.5 = 39.5 | yes |
| 7 | 12 + 6 x 5.5 = 45 | no |

Six episodes: 39.5 x 150 = AED 5,925. Creator A, permit on file to
the last post's date, fee 4,000. Commissioned sound 1,200. Lines total
11,125; reserve 15,000 - 11,125 = 3,875, which is 25.8% of the sum.
With a cleared library track at 0, the reserve is 5,075.

## Part 2: measure your own trend

1. **The seed log**: keep a list by role, never by name or handle in
   client text: "creator A", "box recipients 1 to 12", "client staff",
   "partner accounts". Everything the client or the agency sent, paid
   or briefed is in it. An approach is the client's (advice only until
   talent signs up); you record the roles.
2. **The success rule, written first**: before any episode is read.
   Example: at least 3 distinct accounts posted the format within 14
   days of episode 3, none the client, none in the seed log, with at
   most 1 such post in the 28 days before.
3. **Count only unpaid and unseeded adopters.** Strike the client, the
   creators, every account in the seed log, staff and partners. A
   post that tags the client's account is read; a post by an account
   that received a gift is struck, even if it is excellent.
4. **Strength**: the client's own median for the kind needs five posts
   ([review rides](review-rides.md)). With fewer, say "no median of
   its own yet" and use the leaders' median of views over followers
   for posts of the same length (five or more, read through
   `public_read`), or "not enough to say" until the fifth episode.
   Never a median from three posts.
5. **Read at fixed hours**: after episode 3, then each week for 4
   weeks; write the count of adopters, the days and the stop rule.
6. **The stop rule, also first**: after 3 episodes with no adopter by
   the rule, retire the format; with 3 beats, widen it.
7. **Never promise a trend.** "The test shows whether others remake it".

## Failure modes

- Counting the client's creators and gifted accounts as adopters.
- A reserve spent by default.
- A median from fewer than five posts.
- A success rule written after the data.
- A line for a borrowed sound.

## Effort

Budget 45 minutes; each read 30 minutes.

Worked example: [Bahar Tea House](../examples/budget-trend-bahar.md).

## Traps

- Counting the client's own reposts as adopters.
- Moving the success rule after the first week.
- Spending the reserve on the first miss.

## Choosing

- Small sum, short window: one tranche and a stop point; no tests of
  creative variants.
- Larger sum, 4 weeks or more: tranches per called ride and a reserve
  of at least 5 per cent.
- No baseline: measure against the client's own median; do not
  promise a lift.
- A boosted organic post: re-run the rights check first (a sound
  cleared for organic may not be for paid).
