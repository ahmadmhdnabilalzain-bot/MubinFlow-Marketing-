# Questions D25: platform-specs depth

Answer from the pack alone. Dated 2026-12-14. Expert items are
marked (expert); selection items (selection).

### Q1 (expert)
How many containers can an Instagram account create in 24 hours and how long
does a container last?

Expected: 400 in a rolling 24 hours; containers expire after 24 hours. Whether
  carousel children count is not stated.

File: organic/instagram.md

### Q2 (selection)
Reach non-followers: which format and size?

Expected: Reel 9:16 at 1080 x 1920; not a feed carousel.

File: organic/instagram.md

### Q3 (expert)
Which Instagram field is accepted on images only?

Expected: alt_text; not on Reels or Stories.

File: organic/instagram.md

### Q4 (expert)
Caption limits through the API for video and photo posts?

Expected: Video caption 2,200 UTF-16 runes; photo title 90, description 4,000,
  up to 35 photos.

File: organic/tiktok.md

### Q5 (selection)
A scheduler says posted but the post is private: why?

Expected: The client is unaudited; unaudited clients post private-only.

File: organic/tiktok.md

### Q6 (expert)
Chunk rules for file upload.

Expected: 5 to 64 MB per chunk, last up to 128 MB, 1 to 1,000 chunks,
  sequential, 206 then 201.

File: organic/tiktok.md

### Q7 (expert)
Error codes for Reels uploads.

Expected: 1363040 aspect ratio outside 16:9 to 9:16; 1363127 resolution
  unsupported.

File: organic/facebook.md

### Q8 (selection)
Cover logo placement on mobile?

Expected: Right of centre, because the profile picture hides the left.

File: organic/facebook.md

### Q9 (expert)
Reels API limits.

Expected: 3 to 90 seconds; 30 API posts per 24-hour moving period; Story share
  60 seconds.

File: organic/facebook.md

### Q10 (expert)
Why does a MOV phone export fail on a Page video?

Expected: The page no longer supports MOV; use MP4 H.264.

File: organic/linkedin.md

### Q11 (selection)
Thought leadership explainer: format?

Expected: Document post in 4:5; not for news since it cannot be edited.

File: organic/linkedin.md

### Q12 (expert)
Photo post rules.

Expected: 5 MB, 552 x 276 minimum, ratio 3:1 to 4:5, up to 20 images, link or
  image not both.

File: organic/linkedin.md

### Q13 (expert)
What changed in Shorts view counting on 31 March 2025?

Expected: A view counts at start or replay; Engaged views kept for Partner
  Programme eligibility.

File: organic/youtube.md

### Q14 (selection)
45-second recipe teaser: format?

Expected: Short at 1080 x 1920; not a 16:9 upload.

File: organic/youtube.md

### Q15 (expert)
Upload maximum.

Expected: 256 GB or 12 hours, whichever is less; over 15 minutes needs a
  verified account.

File: organic/youtube.md

### Q16 (expert)
Threads character count with emojis.

Expected: 500 characters, emojis counted as UTF-8 bytes; carousel up to 20 and
  counts as one post.

File: organic/pinterest-threads.md

### Q17 (selection)
Furniture ideas people save: Pinterest or Threads?

Expected: Pinterest 2:3 at 1000 x 1500 with the keyword in the title.

File: organic/pinterest-threads.md

### Q18 (expert)
Pinterest safe zone.

Expected: 270 px top, 65 left, 195 right, 790 bottom.

File: organic/pinterest-threads.md

### Q19 (expert)
What conflict was found on X video limits?

Expected: Developer docs say 20 minutes and 512 MB by default; the help page
  said 140 seconds. The docs figure is the API; the free app cap stays
  140 seconds; keep our films under it.

File: organic/x.md

### Q20 (selection)
Event live updates in Arabic: format?

Expected: Short posts with one image of 16:9 to 2:1; video only if confirmed.

File: organic/x.md

### Q21 (expert)
Quote posts through the API.

Expected: Need an Enterprise plan.

File: organic/x.md

### Q22 (expert)
Web upload limits.

Expected: 5 to 60 seconds, minimum 540 x 960, desktop only.

File: organic/snapchat.md

### Q23 (selection)
Direct reply campaign: format?

Expected: Sponsored Snap with 25-character brand, 34-character headline, chat
  message up to 500.

File: organic/snapchat.md

### Q24 (expert)
Why pad a 3-second clip?

Expected: Web upload rejects under 5 seconds.

File: organic/snapchat.md

### Q25 (expert)
Photo and video limits.

Expected: Photo 10 KB to 5 MB, 720 px recommended, 250 minimum; video 30
  seconds, 75 MB, 720p.

File: organic/google-business-profile.md

### Q26 (selection)
Weekly offer: post type?

Expected: Offer with title, dates and coupon, scheduled on repeat; not Update.

File: organic/google-business-profile.md

### Q27 (expert)
Post statuses.

Expected: Pending, Not approved, Live.

File: organic/google-business-profile.md

### Q28 (expert)
Marketing on Cloud API sunset dates.

Expected: New accounts from 13 April 2027 cannot; global stop 13 October 2027;
  successor Marketing Messages API.

File: organic/whatsapp.md

### Q29 (selection)
Order updates: template type?

Expected: Utility, not marketing.

File: organic/whatsapp.md

### Q30 (expert)
Messaging limits path.

Expected: 250, then 2,000 by scaling path, 10,000, 100,000, unlimited;
  throughput 80 mps default, 1,000 upgrade, 20 shared.

File: organic/whatsapp.md

### Q31 (expert)
Instagram hashtag limit and effect of exceeding it.

Expected: 5 tags; a comment with more does not post.

File: organic/hashtags-and-handles.md

### Q32 (selection)
UAE launch tag: choose?

Expected: A short Latin tag working in both languages plus an Arabic tag
  tested in the app.

File: organic/hashtags-and-handles.md

### Q33 (expert)
Why are Arabic rules unverified?

Expected: X help blocked and Instagram and TikTok username pages returned
  shells.

File: organic/hashtags-and-handles.md

### Q34 (expert)
Difference between a cap and a ceiling.

Expected: A cap is an upload limit; a ceiling is what the platform shows.

File: organic/ceilings-organic.md

### Q35 (selection)
WhatsApp image: size to what?

Expected: The 5 MB weight cap, not pixels.

File: organic/ceilings-organic.md

### Q36 (expert)
Which X ceiling line is doubtful today?

Expected: Delivered sizes resting on the help page that did not load.

File: organic/ceilings-organic.md
