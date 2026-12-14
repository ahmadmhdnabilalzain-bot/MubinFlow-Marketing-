# Delivery ceilings: the rule for choosing an output

Verified: 2026-12-14

The other files in this pack say what a platform accepts. This file
says what a platform delivers, and how to choose the smallest output
that loses nothing. The ceilings themselves are in two files:
[organic ceilings](organic/ceilings-organic.md) and
[paid ceilings](ads/ceilings-ads.md). Accepted limits stay in the
platform files; this file links to them and does not repeat them.

## The rule: a procedure

1. List every destination of the piece: platform and placement, for
   example Instagram Reel or LinkedIn document post.
   Done when each destination is one line in a table.
2. For each destination, read its ceiling in the organic or paid
   ceilings file, in six dimensions: pixels, frame rate, bit rate,
   length, sound and, for video, the destination's GOP (keyframe
   interval). Done when no cell is empty. A cell with no
   published ceiling takes the figure marked `[judgment]` there.
3. For each dimension take the highest ceiling among the
   destinations. The master is the smallest output that meets it:
   one pixel size, one frame rate, one bit rate, one length, one
   audio spec. Done when the master has a value in every dimension.
4. Make one master at that size. Cut each destination's file from
   the master by scaling down, trimming or re-wrapping. Done when no
   destination file is larger than its own ceiling.
5. Never upscale to reach a ceiling. A source smaller than the
   ceiling stays at its own size: the platform enlarges it or shows
   it small, and a larger file adds weight, not detail [S74].
6. Never generate, render or upscale to 4K unless the client's brief
   asks for it in writing. The default is the delivery size: 1080 x 1920
   for Reels and Stories, 1080 x 1350 for feed portrait, 1080 x 1080
   square, 1920 x 1080 landscape.
6. When two destinations need different shapes, reframe each from the
   master with a crop or a new layout; do not enlarge the master to
   hold both shapes. Done when each shape has its own cut.
7. Record the table with the destination, ceiling, tag and date. A
   `[judgment]` ceiling is tested once on the live placement and the
   result written in the refresh log.

## Choosing
- One Reel for Instagram, Facebook, TikTok and YouTube Shorts: master at
  1080 x 1920, 30 fps, 12 Mbps maximum, GOP 2 seconds; cut from it.
- Piece includes X and LinkedIn: keep the 30 fps rule and ratio limits;
  the 1:2.4 ratio floor on LinkedIn is not a problem for 9:16.
- Print or cinema as well: separate masters; the digital rule does not
  apply.
- Client asks for 4K: get it in writing; the default is the delivery
  size.

## What going above a ceiling costs

- Money. Generation and rendering are priced by size and length, so a
  larger or longer output costs more to make and to store. Provider
  prices live elsewhere in the agency, not here.
- Time. Larger files render, upload and process more slowly. YouTube
  says higher qualities take longer to process [S77].
- Quality. A platform converts what it receives. YouTube says an
  upload is converted to the highest resolution available for
  playback [S77]. X says it may change resolution and bit rate of an
  uploaded video [S30]. Instagram scales a photo above 1080 px wide
  down to 1080 [S74]. A heavier file is therefore compressed a
  second time and can look worse than a lighter file made well.

## What going below a ceiling costs

- A photo under 320 px wide is enlarged to 320 by Instagram [S74];
  anything enlarged by a platform is soft.
- A video under a platform's stated minimum is refused or shown
  small. The minimums are in the platform files.
- A master smaller than a destination's ceiling forces upscaling for
  that destination, which the rule forbids. Pick the master from the
  highest ceiling, then cut down.
- Paid placements: a creative under the recommended size can be
  served as a thumbnail or not at all; see the paid file.

## Generated media

The rule applies to a picture or clip a model generates, with one
addition: the output is made once, at the right size.

1. Take the master size from the rule above before you generate.
2. Choose the model's smallest output size that meets that master,
   and the shortest length that carries the message. Done when the
   request names size and length.
3. Do not generate larger and scale down. The extra pixels cost
   money and are thrown away.
4. When no model size matches, take the next size up and scale down
   once. Never generate above the next size up.
5. When the model's smallest size is below the master, generate at
   its largest size and say so in the hand-off. Do not upscale with
   a second tool unless the brief allows it.
6. Generate one master for all destinations, not one clip per
   platform. Reframing is done in editing, not by regenerating.
7. Provider prices and size menus are not in this pack.

## Worked table

Each row: the master, then the file for each destination. Sizes and
tags come from the ceilings files; sources are cited there.

### 1. Square post: Instagram and Facebook
- Master: 1080 x 1080 JPEG, sRGB. Instagram caps at 1080 wide
  [S74]; Facebook has no published pixel ceiling [judgment].
- Instagram file: the master, unchanged.
- Facebook file: the master, unchanged. Test on the live feed.

### 2. Vertical short: Instagram, TikTok, YouTube, Snapchat
- Master: 1080 x 1920, 9:16, H.264 MP4, the recorded frame rate
  (30 if the source is 30 or lower), 8 Mbps at 30 fps (12 at 60),
  AAC-LC stereo 48 kHz. Keep it to 60 seconds or less so one cut
  also fits a Snapchat web Story (5 to 60 seconds) [S53]; YouTube
  Shorts takes up to 3 minutes [S45], Instagram Reels 15 minutes
  [S38] and Facebook Reels 3 to 90 seconds [S41].
- Instagram, TikTok, YouTube Shorts: the master, unchanged (GOP 2 s
  closed; for a YouTube-first encode, half the frame rate).
- Snapchat: the master; its listed 720 x 1280 is the floor, so the
  master is not larger than needed [S37][judgment].
- Over 60 seconds: cut a trimmed version for Snapchat web [S53].

### 3. Landscape video: YouTube and LinkedIn
- Master: 1920 x 1080, 16:9, H.264 MP4, recorded frame rate, 8 Mbps
  at 30 fps, AAC-LC stereo 48 kHz [S44][S82]. GOP: YouTube closed at half the
  frame rate (15 at 30 fps) [S30005]; LinkedIn closed 2 s
  [judgment], no figure published for uploads [unverified].
- YouTube file: the master. Use 3840 x 2160 only when the client's
  brief asks for 4K in writing and the source was shot in 4K [S75].
- LinkedIn file: the master; its limits sit above this [S82].

### 4. Carousel: Instagram and LinkedIn
- Master: 1080 x 1350 per slide, 4:5, up to 20 slides in the API and
  the app [S16604]; the older 10 [S74] is superseded.
- Instagram files: each slide as a JPEG, sRGB, 1080 wide [S74].
- LinkedIn file: the same slides in one PDF, 4:5 pages [judgment].
  A LinkedIn ad carousel needs 1:1 cards; reframe, do not enlarge.

### 5. Story: Instagram, Facebook and Snapchat
- Master: 1080 x 1920, 9:16, 60 seconds or less, same video spec as
  row 2; for a still, a 1080 x 1920 JPEG [S79][S53].
- Keep text out of the top 14%, bottom 35% and sides 6% [judgment];
  see the Meta ads file for the source of those margins.
- Facebook file: 30 fps, AAC stereo [S79]; closed GOP 2 s, inside
  the 2 to 5 s range [S30014]. Instagram file: the master, closed GOP
  2 s. Snapchat file: the master, closed GOP 2 s [judgment].

## When the rule is wrong
- The client buys a TV or cinema use of the piece: the ceiling is
  the screen, not the feed; size to that use.
- A destination re-uses the asset in an ad: paid ceilings apply; read
  the paid file before you cut down.
- A source shot in 4K: keep it as the source; deliver at the destination
  size, and at 4K only when the client's brief asks in writing.

## Traps
- Upscaling a source to meet a ceiling.
- Delivering one file to every channel without checking the lowest
  ceiling.
- Forgetting audio ceilings and loudness.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S74] [S77]
[S53] [S45] [S38] [S41] [S37] [S44] [S82] [S75].
Not readable today (bot check, script-only page or empty): [S30] [S79]. Lines
resting only on them keep the earlier dated reading and are [unverified] until
a person opens the page.
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
