# Facebook: feed, Reels, Stories, cover, events

Verified: 2026-12-06

## Page profile picture and cover [S40]
- Profile picture: shown at 176 px on computers and 196 px on
  smartphones; cropped to a circle; upload 320 x 320.
- Cover on computer: 16:9 left-aligned full bleed; minimum 400 x 150;
  loads fastest as an sRGB JPG, 851 x 315, under 100 KB.
- Cover on mobile: 2.4:1; same minimum and best-load size.
- The profile picture overlaps the mobile cover by about 40 px and
  covers part of the left side, so keep the logo right of centre.
- Maximum upload file size for a cover: not on the page [unverified];
  keep under 100 KB for fastest load and test larger files.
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
- Rate limit, as the page states it: "limited to 30 API-published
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
