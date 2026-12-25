# Facebook: feed, Reels, Stories, cover, events

Verified: 2026-12-14

## Page profile picture and cover [S40]
- Profile picture: shown at 176 px on computers and 196 px on
  smartphones; cropped to a circle; upload 320 x 320.
- Cover on computer: 16:9 left-aligned full bleed; minimum 400 x 150;
  loads fastest as an sRGB JPG, 851 x 315, under 100 KB.
- Cover on mobile: 2.4:1; same minimum and best-load size.
- The profile picture overlaps the mobile cover by about 40 px and
  covers part of the left side, so keep the logo right of centre.
- Maximum upload file size for a cover: not on the page [unverified];
  keep under 100 KB for fastest load and test larger files. Page
  re-read 2026-12-14 [S40]: figures unchanged since 2026-12-06.
- PNG gives better results for covers with a logo or text.

## Reels [S41]
These are the Reels Publishing API limits for Pages.
- MP4 recommended; 9:16; 1080 x 1920 recommended, 540 x 960
  minimum; 24 to 60 FPS; 3 to 90 seconds.
- A Reel published as a Story cannot exceed 60 seconds.
- Video: H.264 or H.265, closed GOP of 2 to 5 seconds, 4:2:0, fixed
  frame rate, progressive scan; audio AAC-LC stereo 48 kHz, 128
  kbps or more.
- Aspect ratio must fall between 16:9 and 9:16 or the upload fails
  with error 1363040 [S41].
- Page updated 2026-07-30; re-read 2026-12-14 [S14404]. Rate limit,
  as the page states it: "limited to 30 API-published
  posts within a 24-hour moving period", enforced on the Reels
  publish endpoint [S41].
- Only Pages can be published to through this API [S41].

## Feed posts
- Organic Facebook feed image and video limits were not on a page
  read this session. The paid feed specs are in the Meta ads file;
  use 4:5 at 1440 x 1800 as the master, which also suits organic
  [S11][judgment].

## Stories and events
- Story safe-zone rules follow the Meta safe zone page [S15].
- Event cover size: not read this session [unverified]. Test the
  upload and record the result in the refresh log.

## Failure modes
- A cover with the brand name at the far left is hidden behind the
  profile picture on mobile [S40].
- An 8-second API Reel under 540 x 960 is rejected for resolution
  [S41].

## Errors a scheduler returns [S14404]
- 1363040: aspect ratio outside 16:9 to 9:16. Re-cut; padding with
  blur bars to 9:16 is accepted but wastes the frame.
- 1363127: resolution not supported for this product; the message
  on the page names a 540p minimum for Reels.
- A copyright check runs at upload; a hit can restrict access or
  monetisation before you publish, so read the check result first.
- A Reel shared as a Page Story must be 60 seconds or shorter even
  when the Reel itself may run 90.

## Choosing
- Local shop opening, Page followers: Reel 9:16, 30 to 45 seconds
  [judgment], posted as a Reel and shared to Story. Not a 16:9
  video; Reels reject nothing between 16:9 and 9:16, but the frame
  is mostly black bars on a phone.
- Cover with logo and Arabic text: PNG at 851 x 315 for sharpness
  only if under about 100 KB; otherwise JPG sRGB. Place the logo
  right of centre on mobile because the profile picture hides the
  left [S40]. Mirror the layout when the Page is Arabic-first,
  since Arabic readers start from the right [judgment].
- Many Pages posted by one tool: count against 30 posts per 24 hours
  per Page; a daily post plus Stories is far below it. Not a
  concern except for bulk back-fills [S14404].

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S40] [S41]
[S14404] [S11] [S15].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
