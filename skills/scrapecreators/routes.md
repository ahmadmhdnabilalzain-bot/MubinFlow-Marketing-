# Which need is served by which endpoint

Verified: 2026-12-10

One route: the vendor's own API (how-the-api-works.md). It gives the
full catalogue and `credits_charged` in every answer, and it needs a
key held by the owner. It is not yet connected in the product; using
it needs the owner's release of a key. No other provider is part of
the product.

## By need

- Followers, following, verified, bio, Instagram: `/v1/instagram/
  profile` or `basic-profile`. The posts feed carries no follower
  count (its `subscriber_count` is null in the vendor's example).
  [S3][S33]
- Followers, TikTok: `/v1/tiktok/profile` (`stats.followerCount`).
  [S3][S32]
- Followers, Facebook page: `/v1/facebook/profile` (`followerCount`,
  `likeCount`). [S3][S35]
- Followers, X, YouTube, LinkedIn: profile, channel and company
  endpoints. [S3][S10][S36][S37]
- Post count: `/v1/instagram/profile/post-count`; TikTok
  `videoCount`.
- Posts and reels with likes, comments, plays: `instagram/user-posts`,
  `user-reels`, `tiktok/user-videos`, `facebook/profile-posts`,
  `profile-reels`, `x/user-posts`, `youtube/channel-videos`. [S34]
- One post with detail: `instagram/post`, `tiktok/video`,
  `facebook/post`, `youtube/video`, `x/post`.
- Comments: Instagram, TikTok, Facebook, YouTube, Reddit, Threads;
  Reddit search is `/v1/reddit/search`. [S38]
- Transcripts: Instagram, TikTok, Facebook, YouTube, X, LinkedIn,
  Twitch, ads. Costs in credits-and-costs.md.
- Hashtag and sound work: TikTok hashtag, song and trending
  endpoints; Instagram hashtag posts. [S41]
- Ads: the vendor's Meta, Google, TikTok, LinkedIn and Reddit
  libraries, and the official libraries (ad-libraries.md). [S39]
- Account balance and spend: `credits_charged` and the balance
  endpoint. [S40]
- Creator emails and social-profile finder: the client's release
  (terms-and-privacy.md).

## Choosing

1. Find the need above and the endpoint's price (credits-and-costs.md).
2. Price the job before asking; a vendor key and a payment need the
   owner's release (SKILL.md, Acting alone).
3. A need no endpoint serves, or a follower figure not read, is named
   in `notRead` (adapter.md), never guessed from a feed.

## Traps

- Two routes to one datum can differ in source and so in value;
  note which route a figure came from [judgment].
- A route that returns cached data hides change; set the age you can
  accept [S17451].
- A route used by a loop needs the credit budget set first.
