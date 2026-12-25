# Worked examples: a B2B firm and a gym (invented clients)

Verified: 2026-12-14

Both clients are invented. Times are Gulf Standard Time (UTC plus 4).
The client pays the owner's package price (4uk); the figures below
are the agency's cost on the ladder [S5].

## Example 3: Mizan Logistics Consulting, Abu Dhabi (B2B firm)

Brief: scheduling for March 2027, 12 pieces a month on LinkedIn and
YouTube, nothing on X. The firm's page is a company page; the
partner's own profile is not connected.

**Access.** One profile `mizan` (`externalId` MZ-01). LinkedIn:
`scopes=posting,analytics` because the client agreed to read-only
numbers for the period report; the member administers the company page, so a
`select_organization` step follows and the right page is picked
[S2]. A personal profile would give limited analytics [S27].
YouTube: the channel is a Brand Account owned by the Google identity
the partner uses; the link must be pressed with that
identity [S28].

**Captions.** A 2,400-character article-style post fits LinkedIn
(3,000) [S27]. The same text must never be posted twice: LinkedIn
refuses duplicate content with `422` even weeks later, so the
recycled "best of" pieces are rewritten, not re-sent [S27]. Mentions
use `@[https://www.linkedin.com/company/...]` syntax in the caption
[S27].

**YouTube.** A scheduled public video is uploaded private and
released by YouTube at the slot; the grid names the release time and
the check at the slot opens the channel, not the upload moment [S28].
The channel is verified, so a 22-minute video is accepted; unverified
channels stop at 15 minutes [S28].

**The call for the Wednesday LinkedIn document post (PDF, 11
pages):**

```json
{
  "content": "Seven checks before you sign a freight contract.",
  "mediaItems": [{"type": "document", "url": "<publicUrl>"}],
  "platforms": [{"platform": "linkedin", "accountId": "<li>",
    "scheduledFor": "2027-03-03T11:00:00"}],
  "timezone": "Asia/Dubai"
}
```

A document is one media type; images and a document in one post would
be refused [S27].

**Analytics.** After four weeks `GET /v1/analytics/best-time` shows
Tuesday mornings ahead, but only 16 posts exist, under the 40-post
floor; the grid keeps the UAE overlay hours and says "low
confidence"
[S34][judgment].

**Cost.** Two accounts, workspace of 20 before: positions 21 and 22
at $3, so $6, AED 22 [S5].

**Trap caught.** The grid reused a week-one post in week three; the
LinkedIn `422` would have failed it. The plan checker does not see
duplicate text, so the pre-publish check compares the text with the
last 90 days of the profile's posts before queueing [judgment].

## Example 4: Ramz Fitness Studio, Ajman (gym)

Brief: scheduling for April 2027, four posts a week on Instagram,
TikTok and Facebook, plus Snapchat on request. The studio runs a
class-booking page, and its posts promote class times.

**Access.** Posting and read-only numbers on Instagram, TikTok and
Facebook. Snapchat
has a fixed consent screen that cannot be reduced, so the client is
told that posting-only is not possible there, and it is left out by
default [S2][S30]. The studio's TikTok account was connected to
Zernio's earlier lane by the owner a year ago; the agency reconnects
it with `reconnectAccountId` so it moves to the Business app and stops
sharing the app-wide cap [S25].

**Reels and holds.** The studio's month has 16 reels. On Instagram
none is near the 50-a-day cap. After a one-day outage the
agency has 6 late reels: released in grid order, no more than 3 an
hour per account, each logged as late (an hourly cap would hold the
rest anyway) [S12][judgment].

**Time zone.** The class grid is Saturday and Sunday heavy; the queue
for the studio is created with `timezone: "Asia/Dubai"`; slot
`dayOfWeek` values are 6 and 0 for Saturday and Sunday [S7][S8].

**Failure and recovery.** A TikTok photo carousel with 8 images is
refused: one image is a 25 MB PNG, and the limit is 20 MB [S25]. The
checker's `media` flag showed it before queueing; the image is
re-exported at 6 MB. The post is created with a new key (the content
changed), not the old one [S10].

**Cost.** Three accounts, workspace of 30 before: positions 31 to 33
at $3, so $9, AED 33 [S5]. Snapchat, if the client
insists later, adds a fourth account at $3 and a different consent
screen [S5][S30].

**Webhook.** `account.disconnected` (unintentional) arrives on the
Facebook Page at month end because the token expired; the client
reconnects the same day; the two Page posts that were `cancelled`
are rescheduled by the agency and logged as late [S17][S9].

## Choosing, as the examples show

- Company page or partner profile: the company page when the firm owns
  the voice (Mizan); a partner's own profile only on that person's
  signed yes, and then through a separate connect.
- Document post or text post on LinkedIn: a document for a framework
  the reader will keep; text for a short view [judgment]; the
  platform's rules are in [other platforms](other-platforms-posting.md).
- Explicit times or a class-grid queue: explicit times for dated
  posts; a queue for a gym's weekly classes, with its zone set to
  `Asia/Dubai` and Friday as day 5 ([time zones](time-zones-gulf.md)).
- Posting only or analytics: analytics is read-only and feeds the
  monthly check; best hours need 40 posts anyway.
- Comments: replies belong to the ads management service (4uo), so the
  content service's comments scope stays off; see
  [comments](comments-api.md) for that service.
- What not to copy: the figures and prices, which are the fixture
  clients' and the workspace's own ladder positions on the day.
