# API, scheduling and account limits

Verified: 2026-12-14

These are limits on how much and how often a tool can publish, plus a
few text limits that other packs quote. Each was read on the platform's
own page. Limits not found are listed at the end so they are tagged
`[unverified]` wherever they appear.

## Re-read 2026-12-14 [S14486]
Instagram's publishing guide still gives 100 API-published posts in a
moving 24 hours with a carousel counted as one, while its carousel
section still says 50 published posts in 24 hours; the conflict stands
and 50 is the figure we use. WhatsApp messaging limits and throughput,
Facebook Reels (30), the Google Ads account limits (3 enabled RSAs per
ad group, 10,000 campaigns, 100 Performance Max campaigns) and the Gmail
sender page were read again and match.

## Publishing rate limits
- Instagram API: plan 50 API-published posts in a moving 24 hours, a
  carousel counting as one: the page's carousel section says 50, its
  other line 100 [S67].
- Facebook Reels API: 30 API-published Reels in a moving 24 hours [S41].
- Threads API: 250 published posts in a rolling 24 hours [S36].
- TikTok direct post: 6 requests a minute per user access token; the
  daily post cap exists but the page gives no number [S68]. The
  guidelines page now says about 15 posts a day per creator account,
  shared across all clients using Direct Post, "typically" and
  varying by creator [S30011].
- Our TikTok route through Zernio (business account): 15 videos and
  15 photo posts in 24 hours [judgment].
- TikTok unaudited client: every post is private (SELF_ONLY), up to 5
  users can post in 24 hours and their accounts must be private at
  posting; lifting it needs an audit [S30011][S30013]. The cover is
  a frame set by `video_cover_timestamp_ms` (first frame if unset);
  there is no cover or caption file to upload [S30012]. A tool built
  only to post to accounts a team manages is "not acceptable" intended
  use for Direct Post [S30011]: an agency posting for its own clients
  must check this before choosing the route.
- YouTube Data API: omitted privacy means public; thumbnail up to 50
  MiB; caption file up to 20 MiB; 100 uploads a day and a minute per
  project by default; unverified projects are not forced private. See
  [YouTube](organic/youtube.md) [S30006][S30007][S30008][S30009].
- Snapchat Spotlight through the API: description up to 160 characters
  with hashtags; a go-live time must be in the future and within 30
  days [S72].

## Scheduling windows
- Facebook Page through the API: between 10 minutes and 30 days from the
  request [S70].
- LinkedIn Page: from one hour to three months ahead [S69].
- Google Business Profile posts can be scheduled and repeated [S4].
- Google Business Profile media shows up to 24 to 48 hours after upload
  while it is reviewed [S3].

## Text limits quoted elsewhere
- TikTok caption: 2,200 UTF-16 units through the API [S68].
- YouTube video title 100 characters; description 5,000 [S73].
- Product feed title 1 to 150 characters; the first words carry the
  match, so use the full 150 [S65].
- Product feed description up to 5,000 characters; put the key details
  in the first 160 to 500 [S66].

## WhatsApp account limits
- Unique people a portfolio may message outside a window in 24 hours:
  250 at start, then 2,000, 10,000, 100,000, unlimited [S58].
- Per-user marketing cap with error 131049: wait 24 hours [S88].
- Cloud API marketing messages end 13 October 2027 [S87].
- Details: the WhatsApp file in the organic folder.

## Account and search limits
- Google Ads: 3 enabled responsive search ads per ad group; 10,000
  campaigns per account (active and paused); 100 Performance Max
  campaigns per account [S63].
- Meta Marketing API rate score: development tier (the Marketing API
  Access Tier now called Limited access) maximum 60, blocked 300
  seconds at the cap; Full access maximum 9,000, blocked 60 seconds;
  a read costs 1 point and a write 3 [S71][S8804]. The permission
  levels, standard and advanced access, are a separate system [S8804].
- Sitemap: 50 MB uncompressed or 50,000 URLs per file [S64].

## Not covered: not read on a platform page
Tag these [unverified] wherever they appear.
- Threads 1,000 replies per 24 hours.
- Snapchat Spotlight API video duration (5 to 300 seconds): the pages
  read did not state it.
- HTML5 banner animation of 15 seconds: Google's page gives 30 seconds
  for animated GIFs and no HTML5 figure [S20].
- Google Ads scripts 30 minutes: the page did not load.
- Caption lines of 37 to 42 characters: a subtitling convention, not a
  platform page; no source read.

## Advanced methods
1. **Pre-flight limit check.** Before a bulk schedule, query the
   platform's own usage endpoint (for Instagram, content_publishing_
   limit) and compute posts remaining.
2. **Back-off rule.** On a rate error wait the full window named on the
   page; never retry in a tight loop.
3. **Spread bulk loads.** Divide a catalogue of posts across several
   days and across accounts rather than bursting at one time.
4. **Limit register.** Keep one table of every limit with its date read
   and its page; refresh on the schedule in the refresh procedure.

## Choosing
- Daily brand posting: far under every cap; no concern.
- Back-filling a year of posts: use the 50-post figure and spread over
  days.
- High-volume WhatsApp: the client's own sends (we send none, 4uf); it
  warms up the portfolio limit and plans throughput.

## Traps
- Quoting 100 a day for Instagram.
- A marketing API tool using the Limited access tier cap of 60 at launch
  time [S8804].
- Quoting an uploads-a-day figure that no page gives.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S14486]
[S67] [S41] [S36] [S68] [S72] [S70] [S69] [S4] [S3] [S73] [S65] [S66] [S58]
[S88] [S87] [S63] [S71] [S8804] [S64] [S20].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
