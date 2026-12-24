# Playbook: scheduling and publishing (part of the content service)

The agency schedules and publishes each signed-off piece through the
client's connected accounts at the best UAE times (LEDGER 4ul, 4un).
This is the second half of the content creation and scheduling
service; it is not a separate purchase. Packages, per month: 16
pieces (4 static posts, 4 carousels, 4 motion reels, 4 cinematic
reels) or 30 (6 static posts, 8 carousels, 16 videos, 8 and 8 by
default). Every piece, posts included, is also shared as a
story. The ads management service is a different service (4un).

## Trigger

A client on the content creation and scheduling service has signed-off
pieces and has pressed the one-click Connect buttons for its accounts
(4ul). All in one and all in one plus full rework include this service.

## Inputs

The content (files, captions per language, links), the client's
release, the platforms wanted, the account's insights if it has them,
the [best time to post](../frameworks/best-time-to-post.md), the
platform playbooks.

## Access: posting and its own numbers

The client presses Connect, says yes on the platform's own page and
picks the accounts. Ask for **posting rights, and read-only numbers
for the monthly check**: no comment replies and no DM replies (they
belong to the ads management service, LEDGER 4uo), no ad spend, no
account settings. Done when the access checklist row says "content
service" and the first draft was seen.

## Steps

1. Check the content: every item has its sign-off record, caption per
   language, link and alt text ([sign-off](signoff-workflow.md)). The
   client's own files get the same check as ours, plus the client's
   right to use them. Done when each item has a record link; an item
   without one is not queued.
2. Choose the platforms from what the client can feed for 90 days
   ([platform strategy](platform-strategy.md)), one account each.
   Done when each account is connected and shows in the queue tool.
3. Set the posting times (peak-time method below). Done when every
   slot has a day, a time in Gulf Standard Time (UTC plus 4), a
   platform and its reason: "starting hours" or "own best hours".
   For Instagram, read `content_publishing_limit` for the live
   publishing limit before the first slot, and plan under it. Re-read
   the platform page of each limit on the day you plan, because the
   printed figure can change ([api limits](../frameworks/api-limits.md)).
4. Queue each piece with its caption, tags, link, alt text and
   disclosures ([pre-publish](../checklists/pre-publish.md)), and a
   story version of the same piece ([stories](stories.md)). Done when
   the queue preview matches the approved artwork and every piece has
   its story.
5. Show the client the month's grid before the first post: day, time,
   platform, piece. Done when the client released it or changed it,
   or 48 hours passed with no reply, which counts as approval (4ry),
   except for a regulated client, whose month a person releases.
6. At each slot open the live post within 30 minutes: media, caption,
   link, comments on. Done when the check passes; fix by editing.
   For the first live post of a run, also check its time against the
   zone the queue tool reports: it must read Gulf Standard Time
   (`Asia/Dubai`); on any other zone, stop the queue and fix it first.
7. Log each post in `publishing-log` within one working day, with the
   queue tool's status, not only the "accepted" reply.
8. Monthly check, posted against planned (below). Done when the
   month's note is in the log and the next month's grid is changed
   where the check says so.

## Terms that apply to this service

- Billed monthly, paid in full in advance; no deposit, no VAT (4uo,
  4qs, 4ru). No refund and no credit (4no).
- One free round of changes on each piece, told up front and counted
  (5ba).
- A piece the client leaves unanswered for 48 hours is approved, except
  for a regulated client, whose pieces a person releases (4ry).
- No email marketing and no replies to comments or DMs (4uf, 4uo).

## The peak-time method

- **Starting hours** until the account has four weeks of its own
  insights: each platform's UAE peak hours from dated sources, in
  Gulf Standard Time ([best time to post](../frameworks/best-time-to-post.md),
  [S12][S173][S190]). They are a hypothesis: published studies are
  mostly outside the Gulf, so re-map them to the UAE week (weekend
  Saturday and Sunday, Friday a half day) and the UAE overlays. Mark
  each slot "starting hours" and the date of the source.
- **Own best hours** from four weeks of the account's own insights:
  the windows that beat the account median, by platform and format,
  with the sample size. Fewer than 20 posts on a platform: keep the
  starting hours there and say "low confidence".
- **Recheck monthly**: re-run the windows on the last 90 days, move a
  slot only when the new window beats the old by 20% or more on at
  least five posts. Ramadan, Eid and the National Day week reset the
  grid for their dates.
- **Never** promise reach, a number of views or "the best time"
  as a guarantee: say "the hours this audience is most active, as far
  as the data shows".

## Monthly check: posted against planned

Count the slots planned, posted on time (within 15 minutes), posted
late, failed and replaced. Done when the note holds the five counts,
the reason for each miss and the one change for next month.

## Decision points

- A queue tool times out or shows "accepted" with no post: check the
  live account; retry once, then post by hand, then log
  ([schedule and publish](schedule-and-publish.md)).
- News breaks: safe-stop the queue, check the news, then resume
  ([crisis](crisis.md)).
- A comment, a message or a request to boost arrives: not part of this
  service. Replies and boosts belong to the ads management service
  (4uo); tell the client so in one line and point to that service.
- The client's file fails the check: send it back with the reason and
  a date; never post an unchecked file.

## Quality gate

The [pre-publish checklist](../checklists/pre-publish.md) passes for
each piece; every slot has its reason and its source date; the access
is posting only; the monthly note exists.

## Failure modes

- A tool that posts at the user's location time, not Gulf time.
- A global "best hour" kept after four weeks of the account's own data.
- Posting a client's file with music or faces the client cannot clear.
- Replying to a comment because the connection allows it: replies
  belong to the ads management service.
- A reach promise in a message to the client.

## Worked example: Lulwa Bakery, January 2027 (invented client)

Five accounts: Instagram, TikTok, Facebook, LinkedIn, YouTube. The
agency makes 16 signed-off pieces for four weeks (Mon 4 to Sun 31
Jan), four a week: the 16-piece package (4 static, 4 carousels, 4
motion reels, 4 cinematic reels). No account insights yet, so every slot is
"starting hours" (weekday evenings for leisure, lunch for Facebook,
afternoon for LinkedIn). Times are Gulf Standard Time.

| Day | Piece | Platform and time |
|-|-|-|
| Tue | reel | Instagram 19:30, TikTok 20:00, YouTube 20:30 |
| Wed | carousel | Facebook 12:30, LinkedIn 15:30 |
| Thu | reel | Instagram 19:30, TikTok 20:00 |
| Sun | static | Instagram 20:00, Facebook 20:00 |

That is 9 platform posts a week, 36 in the month, from 16 pieces. At
the end of week 4 the account has its own four weeks: the check finds
Instagram Thursday 19:30 at 5.1% reach per follower against a median
of 3.9% (31% above, on 4 posts, so not yet a move) and keeps the
grid. Month note: 36 planned, 35 on time, 1 late by 20 minutes (a
tool delay), 0 failed. Each of the 16 pieces also went out as a story.
The month is the 16-piece package: AED 5,000, paid in full in advance,
no VAT charged.

Effort: about two hours to set up a month, then 10 minutes a post.
