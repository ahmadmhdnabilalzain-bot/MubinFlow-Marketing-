# Playbook: scheduling and publishing (part of the content service)

The agency schedules and publishes each signed-off piece through the
client's connected accounts at the best UAE times (LEDGER 4ul, 4un).
This is the second half of the content creation and scheduling
service; it is not a separate purchase. Packages, per month: 12
pieces (3 static posts, 3 carousels, 3 motion reels, 3 cinematic
reels) or 24 (6 static posts, 6 carousels, 12 videos, 6 and 6 by
default). Every piece, posts included, is also shared as a
story. The ads management service is a different service (4un).

## Trigger

A client on the content creation and scheduling service has signed-off
pieces and has pressed the one-click Connect buttons for its accounts
(4ul).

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
   except for a regulated client, whose month the client releases.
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
  for a regulated client, whose pieces the client releases (4ry).
- No email marketing and no replies to comments or DMs (4uf, 4uo).

## The peak-time method

- **Starting hours** while the account has under 40 posts: the UAE
  overlay ([best time to post](../frameworks/best-time-to-post.md)),
  in Gulf Standard Time, Friday 12:30 to 14:00 kept clear. No
  published world table is used (4wm). Mark each slot "starting hours"
  and "low confidence".
- **Own best hours** from 40 posts of the account's own insights: the
  windows that beat the account median, by platform and format, with
  the sample size.
- **Recheck monthly**: re-run the windows on the last 90 days; move a
  slot only on a gap of 20% or more with at least 20 posts in each
  slot compared. Ramadan, Eid and the National Day week reset the grid
  for their dates.
- **Never** promise reach, a number of views or "the best time"
  as a guarantee: say "the hours this audience is most active, as far
  as the data shows".

## Monthly check: posted against planned

Count the slots planned, posted on time (within 15 minutes), posted
late, failed and replaced. Done when the note holds the five counts,
the reason for each miss and the one change for next month.

## Decision points

- A queue tool times out or shows "accepted" with no post: check the
  live account; retry once, then send the client the files and the
  caption to post themselves, in the app and by e-mail, then log;
  nobody of ours posts by hand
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
agency makes 12 signed-off pieces for four weeks (Mon 4 to Sun 31
Jan), three a week: the 12-piece package (3 static, 3 carousels, 3
motion reels, 3 cinematic reels). No account insights yet, so every slot is
"starting hours" (weekday evenings for leisure, lunch for Facebook,
afternoon for LinkedIn). Times are Gulf Standard Time.

| Week | Tue | Wed | Thu |
|-|-|-|-|
| 1 and 3 | reel | carousel | reel |
| 2 | reel | static | static |
| 4 | carousel | static | reel |

A reel goes to Instagram 19:30, TikTok 20:00 and YouTube 20:30; a
carousel to Facebook 12:30 and LinkedIn 15:30; a static to Instagram
and Facebook 20:00.

That is 6 reels, 3 carousels and 3 statics: 30 platform posts in the
month from 12 pieces. At the end of week 4 the account has its own four
weeks: the check finds Instagram Thursday 19:30 at 5.1% reach per
follower against a median of 3.9% (31% above, on 3 posts, so not yet a
move) and keeps the grid. Month note: 30 planned, 29 on time, 1 late by
20 minutes (a tool delay), 0 failed. Each of the 12 pieces also went out
as a story. The month is the 12-piece package, paid in full in advance,
no VAT charged.

Effort: about two hours to set up a month, then 10 minutes a post.
