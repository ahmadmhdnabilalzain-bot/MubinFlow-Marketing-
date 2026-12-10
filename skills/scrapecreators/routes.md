# Which route serves which need

Verified: 2026-12-10

Two routes. Route F is Firecrawl (firecrawl-route.md): 2 Firecrawl
credits per vendor credit, 43 capabilities, no vendor account fields.
Route D is the vendor's own API (how-the-api-works.md): the full
catalogue, `credits_charged` in every answer, a key held by a person.
Route D is not yet connected in the product; using it needs the
owner's release of a key (`LEDGER.md` 4bu names Firecrawl).

## By need

- Followers, following, verified, bio, Instagram: D `/v1/instagram/
  profile` or `basic-profile`. F none. The posts feed carries no
  follower count (its `subscriber_count` is null in the vendor's
  example). [S3]
- Followers, TikTok: D `/v1/tiktok/profile` (`stats.followerCount`).
  F none, but the profile-videos author object in the vendor's
  example holds `follower_count` and `following_count`; measure on one
  live call, and record its day, before relying on it. [S3]
- Followers, Facebook page: D `/v1/facebook/profile` (`followerCount`,
  `likeCount`). F none; the posts feed has no follower field in the
  contract. [S3][S14]
- Followers, X, YouTube, LinkedIn: D profile, channel, company
  endpoints. F none (`youtube/channel-videos` lists videos only).
  [S3][S10]
- Post count: D `/v1/instagram/profile/post-count`; TikTok
  `videoCount`. F none.
- Posts and reels with likes, comments, plays: D and F both
  (`instagram/user-posts`, `user-reels`, `tiktok/user-videos`,
  `facebook/profile-posts`, `profile-reels`, `x/user-posts`,
  `youtube/channel-videos`). F offers fewer options (no `region` on
  Instagram, no `require_play_counts`).
- One post with detail: D and F (`instagram/post`, `tiktok/video`,
  `facebook/post`, `youtube/video`, `x/post`).
- Comments: D and F (Instagram, TikTok, Facebook, YouTube, Reddit,
  Threads); replies on F for Facebook, TikTok, YouTube only.
- Transcripts: D only (Instagram, TikTok, Facebook, YouTube, X,
  LinkedIn, Twitch, ads). Costs in credits-and-costs.md.
- Hashtag and sound work: D for TikTok hashtag, song, trending;
  F has `tiktok/search-videos` and `instagram/hashtag-posts` only.
- Ads: D for Meta, Google, TikTok, LinkedIn and Reddit libraries;
  F through Adyntel, Upspring and the Microsoft library (9 credits a
  page on Adyntel). ad-libraries.md.
- Account balance and spend: D `credits_charged` and the balance
  endpoint; F the Firecrawl meter only.
- Creator emails and social-profile finder: D only; a person's
  release (terms-and-privacy.md).

## Choosing

1. Need on route F's list and not a profile: use F; it is the
   connected route.
2. Need only on D (profiles, transcripts, vendor ad libraries): do
   not call; report the need and the cost of D to a person, since D
   means a vendor key and a payment (SKILL.md, Acting alone).
3. Price both before asking: D credits against F at twice that in
   Firecrawl credits, at the plan's rate (credits-and-costs.md).
4. A follower figure not served by the chosen route is named in
   `notRead` (adapter.md), never guessed from a feed.
