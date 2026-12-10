# Competitor recipes

Verified: 2026-12-10

For the marketing analyst. Each recipe lists the calls, the cost, the
output and the caution. Credits are vendor credits; double them
through Firecrawl (credits-and-costs.md).

## Recipe 1: one-page rival snapshot (about 3 credits)

Fits: a new client, "who are we up against".

1. Profile for followers, following, bio, link, verification (1).
2. First feed page: posts or reels with `trim=true` (1).
3. Ad library check for the same page id, status ACTIVE, country AE
   (ad-libraries.md) (1 direct, 9 on Adyntel).
4. Compute: followers; posts in the last 30 days; median likes,
   comments and plays of the last 9 to 12; ads active; formats seen.
5. Output: a row per rival with each figure labelled (platform, day,
   endpoint); gaps named.

Caution: three rivals give a snapshot, not a benchmark. Say n.

## Recipe 2: cadence and format mix (about 6 credits per rival)

1. Two feed pages (24 Instagram items, or 9 Facebook posts).
2. Posts per week from `created_at` of the newest and oldest item;
   share of reel, carousel, image; time of day in Gulf time.
3. Top three by plays or likes; transcript for the top video only.
4. Output: cadence line plus "what they repeat" in one sentence per
   format.

Caution: a single month hides campaign bursts; read two windows when
a season sits inside the first (Ramadan, Eid, summer sales). Say
which.

## Recipe 3: outlier hunt

Which of a rival's posts broke out, and why.

1. Pull the last 20 to 30 posts.
2. For each: plays divided by the account's median plays. Outliers are
   above 3 times [judgment].
3. For each outlier, read the caption, the first seconds
   (transcript), the sound, the format, whether it is a paid
   partnership flag (`is_paid_partnership` on Instagram; a
   disclosure, not proof of an ad). [S3]
4. Output: the outliers with the common features, as hypotheses, not
   causes.

Caution: the account's size at post time is unknown; a post from last
year compared with today's follower count flatters or punishes it.

## Recipe 4: creator and partnership map

Who works with a rival.

1. Tagged posts (Instagram `user/tagged-posts` by numeric user id)
   and paid-partnership flags on the rival's feed. [S3]
2. Hashtag search for the rival's campaign tag (Google-indexed, best
   effort).
3. For each creator found: profile call, one feed page.
4. Output: names, handle, follower band, platform, fit. No emails
   without a person's release (terms-and-privacy.md).

## Recipe 5: share of voice, honest version

Public data cannot give share of voice in the planner's sense.
Offer instead: share of public posts, plays and comments among a
named peer set over a window, with the peer set and window stated.

Worked example, fictional: Rimal Roastery vs three Dubai roasters,
last 28 days, Instagram. Posts: Rimal 11, A 20, B 8, C 14. Plays on
reels (public): 61k, 180k, 22k, 95k. Share of public plays: Rimal
17 per cent. Read: Rimal posts a decent amount and loses on reach per
post (about 5.5k median against A's 9k); the cause is a hypothesis
(format mix, sounds) to test, not a finding.

## Recipe 6: ad creative watch (weekly)

1. Active ads per rival page, AE.
2. New ids since last week; ads gone since last week.
3. Group by hook and offer; note days running.
4. Output: three lines: new, ended, repeated, with ids and dates.

## Writing it up

- Lead with the decision the client can take, then the evidence.
- A table of rivals: followers, posts per week, median plays, ads
  active, each with the day read.
- Under it, "not read": private accounts, hidden counts, missing
  shares and saves.
- Never write "outperforms" without the denominator and the window.
