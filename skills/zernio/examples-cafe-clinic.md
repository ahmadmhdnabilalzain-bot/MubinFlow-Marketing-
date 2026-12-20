# Worked examples: a café and a clinic (invented clients)

Verified: 2026-12-14

Both clients are invented. Times are Gulf Standard Time (UTC plus 4).
Prices use the owner's fixed price (4ml); the ladder is [S5].

## Example 1: Sidra Roastery, Dubai (café)

Brief: scheduling for January 2027, four posts a week. Platforms
Instagram, TikTok, Facebook (a Page), Threads and Google Business.
The owner signed off 16 pieces: 8 reels, 4 carousels, 4 offer cards.
The workspace has 5 accounts from earlier clients.

**Access.** One profile `sidra-roastery` (`externalId` SR-01). Five
links, each `scopes=posting`, `welcome=true`, `handoff=true` for
Instagram and TikTok. Threads connects through the Instagram login.
Facebook's picker shows the Page; the owner is an Admin [S2][S23].
Google Business has no scope trim; a location picker follows
[S2][S31]. Analytics were not asked for: the owner said no to the
monthly report, so no own-hours method; the grid stays on starting
hours [S2].

**Captions.** The reel caption is 640 characters in English, 590 in
Arabic. Threads is over its 500 limit, so each Threads entry carries
a 280-character `customContent` [S29]. Google Business takes 1,500
and one image only, so reels do not go there; offer cards do [S31].

**The call for the Tuesday reel (Instagram 19:30, TikTok 20:00):**

```json
{
  "content": "Cold brew is back, from 4 pm.",
  "mediaItems": [{"type": "video", "url": "<publicUrl>"}],
  "platforms": [
    {"platform": "instagram", "accountId": "<ig>",
     "scheduledFor": "2027-01-05T19:30:00"},
    {"platform": "tiktok", "accountId": "<tt>",
     "scheduledFor": "2027-01-05T20:00:00"}
  ],
  "timezone": "Asia/Dubai",
  "tiktokSettings": {"privacy_level": "PUBLIC_TO_EVERYONE",
    "content_preview_confirmed": true, "express_consent_given": true}
}
```

Header `Idempotency-Key`: a UUID from `SR-01|reel-03|2027-01-05`.
Response `201`, `scheduledFor` read back as `15:30:00Z` and `16:00:00Z`
[S8][S10]. A dry run on the TikTok entry returned `canPublish: true`
[S26].

**Cost.** Five new accounts at positions 6 to 10: $30, AED 110, price
AED 551. The checker flags `cost` as an error (over 500). The costing
analyst reports the ladder position; the managing director settles it
(cut Threads, a second account for the same audience, or accept).
Dropping Threads leaves four accounts at positions 6 to 9: $24, AED
88, price AED 441 [S5][judgment].

**Trap caught.** The first plan had the queue left on UTC; the
checker's `timezone` flag showed it before any post was made [S8].

## Example 2: Al Noor Dental Clinic, Sharjah (clinic)

Brief: scheduling for February 2027, three posts a week on Instagram,
Facebook and Google Business. Health content is educational only; the
compliance pack's rules on claims and patient images apply, and the
clinic's own regulator-facing approvals are the client's to confirm
(no claim of approval is made here).

**Access.** Posting and read-only numbers on all three. The
reception wants replies to comments and messages: that is the ads
management service (4uo), a separate order with its own form. The
content service never asks for `comments` or `messaging`. Health
questions, prices and complaints go to the clinic and the account
manager, unanswered. Google reviews are not part of this service [S2].

**Links.** The clinic's booking link cannot go in an Instagram
caption as a link, and a posting-only account cannot post a first
comment [S2][S21]. The caption reads "Book through the link in our
bio"; the bio holds the booking address [judgment].

**Google Business.** A post stays visible about 7 days, so the grid
has one a week at the same slot; each has one image and a
"Call now" call to action; no video [S31].

**The call for the Sunday Google post:**

```json
{
  "content": "Free check-up day this Saturday, 10 am to 2 pm.",
  "mediaItems": [{"type": "image", "url": "<publicUrl>"}],
  "platforms": [{"platform": "googlebusiness", "accountId": "<gb>",
    "scheduledFor": "2027-02-07T10:00:00"}],
  "timezone": "Asia/Dubai"
}
```

**Cost.** Three accounts with a workspace of 12 before: positions 13 to
15 at $3, so $9, AED 33, price AED 165 [S5]. The checker prints no
cost flag (below the AED 300 expectation); the note says the owner's
range assumes five platforms [judgment].

**Trap caught.** A "before and after" smile photo was in the files;
the pre-publish check returns it to the client with the reason (the
compliance pack's rule) and a date. The post is not queued [judgment].

## Example 3: Sidra Roastery orders ads management with replies

Same café, one month later, on the ads management service (4uo). The
owner answers the reply question on that service's form:
"reply to comments about opening hours and the Dubai address only; no
prices, no bookings in comments". The client confirmed two details:
hours 7 am to 11 pm daily, and the address.

- Access: a new connect for Instagram with `scopes=posting,comments`;
  the other platforms stay posting only. Nothing else is asked for
  ([scopes](scopes-and-access.md)).
- Meta cannot split read from write on comments, so the consent screen
  asks for the write scope; tell the owner the screen reads wider than
  the access the agency uses.
- Event: `comment.received` on the existing webhook; Instagram is real
  time. The product skips events where `author.isOwnAccount` is true
  and dedupes on the event `id` ([comments](comments-api.md)).
- Rule: a comment that asks hours or location gets a one-line reply
  from the confirmed text, with an `Idempotency-Key` built from the
  comment id. "Great video" gets nothing. A price question gets
  the client's WhatsApp link, once, and no more.
- Not done: no private reply unless the client named it; no hide or
  delete without the owner's say; no reply to a complaint, which goes
  to the owner's queue the same day.
- Why not a queue of replies for the agency to approve each day: the
  owner asked for answers inside the hour; a rule on two confirmed
  details is safer than free text.
- Check at month end: replies sent, each against the confirmed text;
  zero outside it.

## Choosing, as the examples show

- Café or clinic as the pattern: the café (Example 1) for a consumer
  month with reels, offers and several platforms; the clinic for a
  sober, regulated month where captions come from the client's
  approved text only.
- Replies on or off: replies belong to the ads management service
  (4uo); never on the content service. On that service they start
  from named details (Example 3), by a new connect that adds the
  comments scope.
- Draft first or queue at once: the first post as a draft, read back
  against the artwork, then the rest.
- What not to copy: the counts, prices and times, which are the
  invented clients' and the ladder's on the day.
