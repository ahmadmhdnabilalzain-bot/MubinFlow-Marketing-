# Worked examples: a café and a clinic (invented clients)

Verified: 2026-12-13

Both clients are invented. Times are Gulf Standard Time (UTC plus 4).
Prices use cost x 5 (4gr); the ladder is [S5].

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

**Access.** Posting only on all three. The clinic's reception wants
replies to comments; the answer is no: the agency never answers
comments or messages (4gj), and the link `scopes` hold no `comments`
right. Google reviews are not part of this service [S2].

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
