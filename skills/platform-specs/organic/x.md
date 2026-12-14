# X: posts, media, profile

Verified: 2026-12-14

Map: search, stream and trend alerts, from "X API: search and
monitoring"; price and credit, from "X API pricing". Trends by place,
alert keywords, the 4 December 2026 change in `OR` order and a replay
method for a draft query: [x-listening-api.md](x-listening-api.md).

## Post text [S32]
- Standard post: 280 characters.
- X Premium and equivalent plans: up to 4,000 characters on mobile
  and 25,000 on web.
- Photos, GIFs and videos do not count towards the limit [S28][S29].
- Up to 4 media items in a post; web composer: up to 4 photos, or one
  GIF, or one video [S32].
- Counting rules for Arabic and links are not on the pages read;
  test in the composer counter [unverified].

## Photos and GIFs [S28]
- Photos up to 5 MB; GIF, JPEG and PNG only.
- Animated GIF up to 5 MB on mobile and 15 MB on web.
- One GIF per post, never with other images.
- A single photo with a ratio between 2:1 and 3:4 shows in full.
- Up to 25 stickers per photo in the apps.

## Conflict settled 2026-12-14 [S16600][S16601]
The help pages return a bot check to every automated read, so the
figures in the old Video block could not be re-read. The developer
documentation (media introduction and best practices, read
2026-12-14) is the only readable vendor source and states it plainly:
a Post video is 0.5 seconds to 20 minutes and up to 512 MB by default;
X Premium or verified accounts 6 hours and 16 GB. The 140 second
figure is now the DM video cap (10 minutes and 1 GB on Premium). Use
the documentation figure for a Post. The help page figure of 140
seconds read on 2026-12-06 is withdrawn [S29 unverified since].

## Video [S16601]
- Post video (`tweet_video`, `amplify_video`): 0.5 s to 20 min, 512 MB;
  Premium or verified: up to 6 hours, 16 GB. DM video: 140 s, 512 MB;
  Premium 10 min, 1 GB. Chunked upload only: 8 MB a segment, up to
  10,000 segments.
- Recommended: H.264 High, 30 or 60 FPS, 1280 x 720 (or 720 x 1280,
  720 x 720), at least 5,000 kbps video and 128 kbps AAC LC audio.
  1080p plays at 1080p only for subscribed users.
- Hard rules: frame rate 60 or less; 32 x 32 to 1280 x 1024; aspect
  ratio 1:3 to 3:1; square pixels; YUV 4:2:0; AAC LC mono or stereo;
  no open GOP; progressive scan.
- Over-length posts fail at create with 403 "not allowed to post a
  video longer than N minutes"; handle it even after a good upload.
- A Post may hold up to 20 photos, 1 animated GIF or 1 video through
  the API; the composer has shown 4 photos, so a scheduler's 20 is a
  ceiling to test, not a promise [S16601][S32].
- GIF: 1280 x 1080 at most, 350 frames, 300 million pixels (width x
  height x frames), 15 MB chunked, 5 MB simple upload [S16601].
- Resolution 32 x 32 to 1920 x 1200 and 40 fps, 25 Mbps from the
  older help page [S29] are superseded by the limits above.
- Videos of 60 seconds or less loop automatically; clickable
  timestamps; Android Premium 10 minutes: help pages, unreadable
  today, kept as read 2026-12-06 [S29][S30] [unverified].

## X API: search and monitoring [S30015][S30016][S30017][S30018]
Recent search is for listening; full-archive search is for history.
- Query length: 512 characters on recent search and 1,024 on
  full-archive for self-serve; 4,096 for Enterprise. The whole
  percent-encoded URL must stay under about 16 KB or the call
  returns 414 or 431; Arabic letters take several bytes each once
  encoded, so a long Arabic OR list hits the URL cap before the
  character cap. Split the list over several calls and de-duplicate
  by post id [S30015].
- Engagement thresholds: `min_likes:`, `min_replies:` and
  `min_reposts:` take a whole number and work in recent and
  full-archive search, alone (standalone). The web-search names
  `min_faves:` and `min_retweets:` are rejected with 400 [S30016].
  Example: `#Expo2020 lang:ar min_likes:50 -is:retweet`.
- Standalone operators (keyword, phrase, `#`, `@`, `from:`, `to:`,
  `url:`, `context:`, `conversation_id:`, the `min_` set) can stand
  alone. Conjunction-required ones (`is:`, `has:`, `lang:`) need at
  least one standalone operator beside them [S30015][S30016].
  `lang:ar` is the Arabic code [S30016].
- Do not negate a group: write `-a -b -c`, not `-(a OR b OR c)`.
  `-is:nullcast` must always be negated. A dash binds to the one
  operator after it; in search, OR binds before AND from 4 December
  2026 (AND came first before), and the filtered stream still applies
  AND first, so always bracket mixed OR and AND [S30015][S37221].
- Reposts and keyword search: a repost is matched on its own
  shortened `RT @user:` text, so a keyword that sits only deep in a
  long original does not match the repost. Query for the original
  post instead. Add `-is:retweet` to drop reposts, or
  `retweets_of:` or `retweets_of_tweet_id:` to find them [S30015].
- Long posts (over 280 characters): recent and full-archive search
  and counts match the full text. The filtered stream matches only
  the first about 280 characters of the `text` field; words later
  in a long post do not trigger a stream rule, though
  `tweet.fields=note_tweet` returns the full text of a post that
  did match [S30015][S30017]. A listening rule on the stream can
  therefore miss a brand name placed late in a long post: back it
  with a recent-search sweep.
- Quote posts: search matches the quote's own words only; the
  stream matches the quote and the quoted post [S30015][S30017].
- Trend alerts: the Activity API event `trends.new` fires when a new
  trend surfaces in a place. Filter `keyword` is required, 4 to 150
  characters, matched as whole words and ignoring case ("bit" does
  not match "Bitcoin"); `woeid` limits the place and, when left
  out, only Worldwide (woeid 1) trends match. Check the UAE has a
  woeid in the Trend Locations call before promising local alerts
  [S30018].

## X API pricing [S30019]
Read 2026-12-14 on the pricing page; prices are US dollars and the
page says they can change, so read the Developer Console before
quoting. The older plan names (Free, Basic, Pro) are not on the page.
- Model: pay per use with credits bought in advance; no subscription
  or minimum. Reads are charged per resource returned; writes per
  request. Same resource requested again in the same UTC day is not
  charged again (a soft guarantee).
- Reads: post 0.005, user 0.010, DM event 0.010, followers or
  following 0.010, list or space or community 0.005, like or mute or
  block 0.001 per resource. Your own data (own posts, mentions,
  followers, bookmarks) is "owned reads" at 0.001 per resource.
- Writes: post 0.015 per request; post with a URL 0.200; DM 0.015;
  recent counts 0.005; full-archive counts 0.010; trends 0.010.
- Activity events delivered: post.create 0.005, trends.new 0.005,
  follow events 0.010.
- Cap: 3 million post reads a month on pay-per-use; above it,
  Enterprise.
- Free credit: a new payer earns 20 dollars of X API credit on the
  first purchase with the first eligible card, and the first
  auto-recharge is matched up to 50 dollars. It expires 3 months
  after it is granted [S37227]. Spend also earns xAI credit: 0 percent up
  to 199 dollars a cycle, 10 percent from 200, 15 from 500, 20 from
  1,000. There is no standing free tier on this page.
- Cost sketch: tracking 20,000 posts a month by search is 100
  dollars in reads; a link post costs 0.200, so a team posting links
  through the API should know it costs 13 times a plain post.
- Auto-recharge fires once per 5 minutes at most and pauses at zero
  balance; set a spending limit per cycle in the console.

## Profile [S31]
- Profile photo: JPEG, GIF or PNG, up to 2 MB, 400 x 400 advised.
- Header: 1500 x 500 advised; about 60 px can be cropped at the top
  and bottom on some screens, so keep the logo and text central.

## Failure modes
- Text placed in the top or bottom 60 px of a header is lost on some
  screens; keep the wordmark in the centre band [S31].
- A video over 20 minutes from a non-Premium account fails at post
  create; trim, or confirm the subscription before scheduling
  [S16601].

## Traps
- A successful media upload does not mean the Post will accept it;
  duration and size are checked again at post creation against the
  posting account's status, not the developer plan [S14405].
- Quote posts through the API needed an Enterprise plan on the plan
  page read earlier [S14406]; the pay-per-use page does not repeat
  it. Treat as [unverified] and test before promising it.
- A 4,000-character post is possible only for Premium accounts; a
  tool that tests with a Premium account will fail for a normal one.
- A GIF cannot be combined with other media in a Post [S28].

## Choosing
- Event live updates in Arabic: short posts, one image of 16:9 to
  2:1 so it shows in full [S28]. A video is fine up to 20
  minutes on any account; check the account if it runs longer.
- Long announcement: a post with an image of the text, or an
  Article, rather than 4,000 characters, unless the account is
  Premium and the audience reads long posts [judgment].
- Header image for a brand: 1500 x 500 with the mark in the centre
  band [S31]. Not a wide logo at the edges.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S14405]
[S14406].
Not readable today (bot check, script-only page or empty): [S32] [S28] [S29]
[S30] [S31]. Lines resting only on them keep the earlier dated reading and are
[unverified] until a person opens the page.
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
