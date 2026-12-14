# X: posts, media, profile

Verified: 2026-12-14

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

## Conflict found 2026-12-14 [S14405]
X's help pages returned a bot check today and could not be re-read.
The developer documentation, read today, states for a Post: video up
to 20 minutes and 512 MB by default; Premium or verified accounts up
to 6 hours and 16 GB; images 5 MB; a GIF 15 MB when chunked;
characters 280 unless Premium [S14405][S14406]. The 140 second figure
below is from the help page read 2026-12-06 and is now doubtful. Use
the documentation figure for scheduled posts and check the account's
status in the composer [unverified until the help page loads].

## Video [S29][S30]
- Without a subscription: up to 140 seconds, 512 MB.
- Premium plans: under 4 hours at 1080p, up to 16 GB; between 2 and
  4 hours must be 720p.
- Android Premium uploads are limited to 10 minutes [S30].
- Resolution 32 x 32 to 1920 x 1200 (or 1200 x 1900); ratio 1:2.39
  to 2.39:1; maximum 40 fps and 25 Mbps [S29].
- Videos of 60 seconds or less loop automatically [S29].
- Timestamps in text become clickable on iOS for a post with one
  video; up to 50 per post [S29].

## Profile [S31]
- Profile photo: JPEG, GIF or PNG, up to 2 MB, 400 x 400 advised.
- Header: 1500 x 500 advised; about 60 px can be cropped at the top
  and bottom on some screens, so keep the logo and text central.

## Failure modes
- Text placed in the top or bottom 60 px of a header is lost on some
  screens; keep the wordmark in the centre band [S31].
- A video over 140 seconds from a non-Premium account fails at
  upload; trim, or confirm the subscription before scheduling
  [S29].

## Traps
- A successful media upload does not mean the Post will accept it;
  duration and size are checked again at post creation against the
  posting account's status, not the developer plan [S14405].
- Quote posts through the API need an Enterprise plan, so a tool
  cannot promise quote-style posts on a self-serve plan [S14406].
- A 4,000-character post is possible only for Premium accounts; a
  tool that tests with a Premium account will fail for a normal one.
- A GIF cannot be combined with other media in a Post [S28].

## Choosing
- Event live updates in Arabic: short posts, one image of 16:9 to
  2:1 so it shows in full [S28]. Not a video unless it is under 140
  seconds and the account is confirmed.
- Long announcement: a post with an image of the text, or an
  Article, rather than 4,000 characters, unless the account is
  Premium and the audience reads long posts [judgment].
- Header image for a brand: 1500 x 500 with the mark in the centre
  band [S31]. Not a wide logo at the edges.
