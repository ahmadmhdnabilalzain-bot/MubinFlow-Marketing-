# Questions (bar): social-media-manager

### QB1
What must every call end in, even watch and pass? A "by" or re-read
date and hour in Gulf time (UTC+4). File:
`frameworks/speed-and-timing.md`.

### QB2
How is the "by" built? Backwards from the window end: release, check
(4 hours), make, screen (1 hour). Our agents' steps run at any hour; only
the client's steps count working hours. File:
`frameworks/speed-and-timing.md`.

### QB3
How long is the brief window for several sites and when is a silent site
dropped? 72 hours from first seen; a site that has not confirmed by hour
24 is dropped and logged. File: `playbooks/brief-sites-72-hours.md`.

### QB4
What are the five places social search reads, and how is a field
tested? Caption, spoken words, on-screen text, hashtags and sound or
title; the same routes are searched the next day and rank is
recorded. File: `frameworks/social-search.md`.

### QB5
What sixth test does a premium brand add to the five fit tests? The
code test: restraint, scarcity and service, proof by craft, voice,
people and company kept. File:
`frameworks/luxury-and-hospitality-fit.md`.

### QB6
Name the first steps of the hold route. Alert headed HOLD at
minute 0 to the Account Manager and Social Media Manager; list every
scheduled post, ad and auto-reply for 48 hours; confirm the hold in the
hour; Managing Director at 60 minutes. File:
`frameworks/sensitivity-screen.md`.

### QB7
What is the test for an owned format? Three episodes, 1.5 times the
account's median, retire after three misses, widen after three beats.
File: `playbooks/set-a-trend.md`.

### QB8
How many replies make a theme read, and what is stored? At least 20
replies; counts and themes, never names. File:
`playbooks/listen-to-replies.md`.

### QB9
Where does a drop in the first three seconds point? To the hook. File:
`playbooks/review-ride-retention.md`.

### QB10
How is a ride classed against the median? Beat at least 1.5 times, met
0.8 to 1.5, missed under 0.8, with a median of 5 or more posts. File:
`playbooks/review-ride-retention.md`.

### QB11
How are live trending lists and ad libraries read? Through the tool
reads that exist (public pages and search; ScrapeCreators is held, 4ic),
dated; where none exists, "not read", never a zero. File:
`playbooks/daily-scan.md`.

### QB12
How many days ahead is a watch row's re-read at most? 7 for a seed, 3
for a rise. File: `templates/trend-watch.md`.

### QB13
Search ratio 1.6 with four days above the earlier mean, and the posts
rule met by 4 accounts: rising? No: one rule met (search 0.4 short),
so `watch`, a sign; the figure to move it is search at 2.0 or more
with three days above. File: `frameworks/what-rising-means.md`.

### QB-X1
How does the analyst find the UAE place id for X trends, and what does
a trend with no `tweet_count` mean? Call `GET /2/trends/locations`,
find `country_code` `AE`, store its `woeid`; no id is written from
memory. No `tweet_count` means under 1,000 posts in 24 hours, not
zero. File: `tools.md`.

### QB-X2
Before a draft X query becomes an alert, what is run and what are the
go and fix tests? Counts on the last 7 days (0.005 US dollars), then a
20-post read marked on or off topic; precision under 0.8 is `fix`.
File: `playbooks/replay-a-query.md`.
