# Meta ads: sizes, safe zones and copy lengths per placement

Verified: 2026-12-14 (Meta Ads Guide and Help Center read the same day)

Map: the two 9:16 sizes and which to export, "Two sizes"; the table
per placement, "Per placement"; safe zones, "Safe zones"; copy
lengths and the fit rule, "Copy lengths". Delivery limits and the
Marketing API are in [meta-delivery-limits.md](meta-delivery-limits.md).

## Two sizes for 9:16: which to export

Meta publishes two valid vertical sizes, 1080 x 1920 and 1440 x 2560.
Both are 9:16. Which one a page names depends on the placement.

- 1440 x 2560 is named for Instagram Stories (image and video),
  Facebook Stories (image and video), Instagram Reels (image and
  video) and Facebook Reels video [S30200][S30201].
- 1080 x 1920 is named for Instagram Feed video, Instagram Explore
  home video and Messenger Stories video [S30200]. The Help Center page
  for Instagram Stories ads names 1080 x 1920 as recommended and 600 x
  1067 as the minimum [S30202]; the Ads Guide names 1440 x 2560 for the
  same placement. Both are published; neither is an error.
- Rule: export one 1440 x 2560 master for any ad set that includes
  Stories or Reels, and a 1080 x 1920 downscale for Feed, Explore and
  Messenger Stories. Same ratio, so the safe zone percentages carry
  over unchanged [judgment, from the two pages above].
- A single 1080 x 1920 file is accepted on Stories and Reels (the
  minimum width is 250 to 500 px); it is not the size Meta names for
  them, so it can look softer on a large screen [judgment].

## Per placement (Ads Guide, read 2026-12-14)

Video. File type MP4 or MOV (GIF where marked); H.264, square pixels,
fixed frame rate, progressive scan, stereo AAC at 128 kbps or more;
no edit lists or special boxes in the container [S30200].

- Instagram Stories: 9:16, 1440 x 2560, MP4, MOV or GIF; 1 second to
  60 minutes; 4 GB; minimum width 250 px; ratio tolerance 1%.
- Facebook Stories: 9:16, 1440 x 2560; 1 second to 3 minutes; 4 GB;
  minimum width 250 px; tolerance 1%.
- Instagram Reels: 9:16, 1440 x 2560; MP4 or MOV only; up to 15
  minutes; 4 GB; minimum width 250 px under 30 seconds and 500 px from
  30 seconds. Not allowed: Reels published before 15 October 2021,
  licensed music, face or camera effects, GIFs, product tags.
- Facebook Reels: 9:16 recommended, 1440 x 2560; no maximum length;
  4 GB; edit lists not allowed; auto captioning not supported.
- Instagram Feed: 9:16, 1080 x 1920; 1 second to 60 minutes; 4 GB;
  minimum width 250 px; tolerance 1%.
- Instagram Explore home: 9:16, 1080 x 1920; 1 second to 60 minutes;
  4 GB; minimum width 250 px.
- Messenger Stories: 9:16, 1080 x 1920; 1 to 60 seconds; 4 GB;
  minimum width 500 px.
- Facebook in-stream: 16:9 or 1:1, at least 1080 x 1080; 5 seconds to
  15 seconds on desktop and 5 seconds to 10 minutes on mobile (the
  limit may vary by objective); 4 GB.
- Facebook search results: 1:1, at least 1080 x 1080; 1 second to 241
  minutes; 4 GB; minimum 120 x 120 px.
- Facebook Feed: 4:5, 1440 x 1800; 1 second to 241 minutes; 4 GB.

Image. JPG or PNG [S30201].

- Instagram Stories and Facebook Stories: 9:16, 1440 x 2560; 30 MB;
  minimum width 500 px; tolerance 1%.
- Instagram Reels: 9:16, 1440 x 2560; 30 MB; minimum width 500 px.
- Facebook Reels (the overlay image): 1:1, at least 1080 x 1080; 30 MB;
  minimum 300 x 300 px; tolerance 0%. Meta advises no text on it.
- Facebook Feed: 4:5, 1440 x 1800 (see meta-ads.md).

## Safe zones

- Reels and Stories on both apps: keep roughly 14% of the top, 35% of
  the bottom and 6% of each side free of text and logos [S30200]
  [S30201]. On 1440 x 2560 that is 358 px top, 896 px bottom and 86 px
  each side; on 1080 x 1920 it is 269, 672 and 65 px.
- Messenger Stories: the page asks for roughly 14%, stated as 250 px,
  of the top and bottom free; it names no side margin [S30200]. The 250
  px figure belongs to Messenger only; do not apply it to Reels.
- Instagram Feed and Explore video pages state no safe zone; keep the
  bottom and sides clear as in meta-ads.md.
- With a legal line on a Reels ad, keep the bottom 40% clear (see
  meta-ads.md).

## Copy lengths and the fit rule

Primary text and headline lengths on the Ads Guide [S30200][S30201]:

- Instagram Stories: primary text 125 (video and image); no headline.
- Facebook Stories: primary text 125, headline 40.
- Instagram Reels: primary text 44; no headline.
- Facebook Reels: primary text 40, headline 55 (video); the 1:1
  overlay image takes primary text 60 and headline 10.
- Instagram Feed and Explore: primary text 125.
- Messenger Stories: primary text 125, headline 40.
- Facebook in-stream and search results: primary text 125, headline
  40; search results add a description of 30.

Rule: fit the shortest and the longest placement. When one ad serves
several placements, write the first 40 characters of primary text so
the whole message and the call to action stand on their own (that is
the shortest limit, Facebook Reels at 40 and Instagram Reels at 44);
then add detail up to the longest limit in use (125). Put no promise,
price or legal condition only after the cut. Write the headline for
the smallest headline in the placement set: 10 characters if the
Facebook Reels overlay image is on, otherwise 40 [judgment]. If the
text cannot be made to fit, turn the placement off or give it its own
asset [S30200]. Check Arabic in the preview: right-to-left lines
wrap earlier when mixed with Latin product names [judgment].

## Traps

- Exporting 1080 x 1920 for a Reels-only buy because Feed uses it.
- Reading the Messenger 250 px margin as the Reels rule.
- A 125-character primary text whose offer sits after character 44.
- A headline of 40 characters with the Facebook Reels overlay image
  on; the overlay takes 10.
