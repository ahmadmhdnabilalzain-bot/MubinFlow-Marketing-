# X, Threads, Bluesky and Truth Social

Verified: 2026-12-14

Text platforms. X and Threads give a window, not a history.

## X

- Profile `GET /v1/twitter/profile`: `handle`; name, description,
  `followers_count`, `friends_count`, `statuses_count`,
  `favourites_count`, location, `is_blue_verified`. [S3]
- User tweets `GET /v1/twitter/user-tweets`: "Twitter publicly
  returns only ~100 of the user's most popular tweets, not
  chronological or latest" (vendor note). Items: text, `views`,
  favourites, retweets, replies, bookmarks, quotes, `created_at`. [S3]
  Consequence: it ranks by popularity. Never read it as a posting
  cadence or as a sample of recent output.
- Tweet `GET /v1/twitter/tweet`: `url`, `trim`; engagement and
  media. Transcript for a video tweet is AI only (credits-and-
  costs.md). [S3]
- Search `GET /v1/twitter/search/posts`: Google-indexed discovery,
  "not native X search": coverage incomplete, recent posts can be
  missing, ranking by Google; cursors 1 to 11; each page 1 credit,
  empty included. [S3]
- Communities: `community` (member count, rules) and
  `community/tweets`. [S3]

Rules for X work:
1. For "what does this account say", read `user-tweets` and say it
   is the top-engagement window.
2. For "what is being said about the brand now", X search through
   this API is weak; use the client's own social listening
   (`packages/listening`, `../social-listening/SKILL.md`), and say
   there is no other tool read.
3. `views` exists on tweets; compare views to followers for reach, and
   name the date.
4. Verified checkmarks are paid on X: `is_blue_verified` is not a
   trust signal [judgment].

## Threads

- Profile (`follower_count`, `is_verified`, `bio_links`), user posts
  ("only the last 20-30 posts are publicly visible"), post by URL
  (comments, thread continuations by the author, related posts),
  keyword search (10 results a request, "date filtering is no longer
  supported"), user search. [S3]
- Counters: `like_count`, `reshare_count`, `direct_reply_count`,
  `repost_count`; post `view_counts` where shown. [S3]
- Use for: a quick read of what a rival says in text; not a
  content calendar.

## Bluesky and Truth Social

- Bluesky: profile, user posts, post (reply, repost, like and quote
  counts). [S2][S3] Little UAE audience; read only on a stated need
  [judgment].
- Truth Social: profile, user posts, post (10 credits when media is
  found and downloaded, else 1). [S3] A UAE brief rarely needs it;
  do not read political accounts without the client's release
  (terms-and-privacy.md).

## UAE notes

- X in the Gulf is used heavily for customer complaints and
  government announcements [judgment; no source read]; where that holds for a
  client, route the complaints to the social media manager's queue
  (recipes-community.md) and never reply from a public read.
- Arabic text: expect right-to-left runs mixed with Latin handles;
  store raw and normalised text separately.

## Traps

- Reading `user-tweets` as recent output: it is about 100 top posts,
  not chronological.
- Reading X search as complete: it is Google-indexed discovery; recent
  posts can be missing and the ranking is Google's.
- Reading `is_blue_verified` as trust: the mark is paid.
- Using Threads search for dates: date filtering is gone; sort by
  the post's own time and say the window is 20 to 30 posts.

## Choosing

- "What does this account say": `user-tweets`, labelled as the
  top-engagement window; add Threads posts only as a text read.
- "What is said about the brand now": the client's social listening,
  not this API.
- A complaint on X that needs an answer: the social media manager's
  queue; the agency never replies from a public read.
- A political or personal account: not read without the client's
  written release and a stated need.
- Not suited: a posting-cadence or recent-output analysis on X; use
  the client's own export instead.
