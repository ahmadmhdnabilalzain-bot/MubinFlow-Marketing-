# Questions D47: platform-specs vendor reads

Answer from the pack alone. Dated 2026-12-14. Expert items are marked
(expert); selection items (selection).

### Q1 (expert)
What video length and size may a normal, non-Premium X account post, and which
  figure is the DM cap?

Expected: In the free app 140 s and 512 MB (also the DM cap); by API 0.5 s
  to 20 minutes and 512 MB; Premium or verified by API 6 hours and 16 GB.

File: organic/x.md

### Q2 (selection)
A scheduler posts a 12-minute product film to X for a client account that is
  not Premium. Upload it, trim it or split it?

Expected: Upload as one video: 12 minutes is under the 20 minute default; still
  handle the 403 duration error and check the account.

File: organic/x.md

### Q3 (expert)
How many photos can the X API attach to one Post, and why not rely on it?

Expected: Up to 20 photos, 1 GIF or 1 video through the API; the composer has
  shown 4, so treat 20 as a ceiling to test.

File: organic/x.md

### Q4 (expert)
Three vendor pages give the Instagram hashtag limit. State each figure and the
  working rule.

Expected: Help Center 5; Ads Guide caption row 30; Graph API caption field 30.
  Work to 5 or fewer: 30 is a validation ceiling.

File: organic/instagram.md

### Q5 (expert)
The Instagram publishing guide gives two daily API post caps. What are they and
  which do you plan on?

Expected: 100 API-published posts in a moving 24 hours with a carousel counted
  as one, and 50 in the carousel section; plan on 50 and read
  content_publishing_limit.

File: organic/instagram.md

### Q6 (selection)
A client wants 25 images in one Instagram carousel. What do you do?

Expected: The limit is 20 items (images, videos or a mix); split into two
  carousels.

File: organic/instagram.md

### Q7 (expert)
Give Meta safe-zone margins for 9:16 ads and say which pixel figure is
  withdrawn.

Expected: At least 14 percent top, 35 percent bottom, 6 percent each side; the
  250 px top and 340 px bottom figures are not on the vendor pages and are
  withdrawn.

File: ads/meta-ads.md

### Q8 (selection)
A Reels ad carries a legal disclaimer. Where does it go?

Expected: Keep the bottom 40 percent of the ad free of text and key elements;
  put the line above it or in primary text.

File: ads/meta-ads.md

### Q9 (expert)
What are the TikTok Non-Spark ad minimums and the Spark caption rule?

Expected: Vertical at least 540 x 960, horizontal 960 x 540, square 640 x 640;
  up to 10 minutes, 500 MB, 516 kbps or more; Spark caption shows at most 4
  lines, taken from the organic post.

File: ads/tiktok-snap-ads.md

### Q10 (selection)
An Arabic-audience TikTok ad: which safe-zone files?

Expected: The right-to-left Arabic set, with the anchor version if anchors are
  used; the standard set for other regions.

File: ads/tiktok-snap-ads.md

### Q11 (expert)
What limits does the ChatGPT ads help page state for headline, description and
  images?

Expected: Headline up to 50 characters, description up to 100; 1200 x 1200
  square and 1200 x 675 hero (still rolling out); 4 to 6 square images for the
  carousel; UAE availability is not stated.

File: ads/ai-search-ads.md

### Q12 (selection)
A client in the UAE asks for ChatGPT ads next month. Advice?

Expected: Availability for the UAE is not stated on the pages read; confirm
  with the vendor before planning; write context hints not keywords.

File: ads/ai-search-ads.md

### Q13 (expert)
Microsoft Advertising responsive search ad character limits and the double-
  width rule?

Expected: Headline 30 and description 90 final characters, Path1 and Path2 15
  each, domain plus paths 67; double-width scripts and emoji halve them.

File: ads/microsoft-apple-ads.md

### Q14 (selection)
Does Apple Ads serve in the UAE?

Expected: Yes on the countries page read 2026-12-14; confirm product page
  placement, which sits in a 90-storefront set, in the account.

File: ads/microsoft-apple-ads.md

### Q15 (expert)
LinkedIn Lead Gen Form caps?

Expected: Up to 12 fields in all, 3 custom questions of 100 characters, form
  headline 60, details 160, privacy text 2,000, 5 checkboxes of 500.

File: ads/linkedin-ads.md

### Q16 (expert)
Which standards define the SMS 140 octet limit and the alphabets, and what
  version was read?

Expected: 3GPP TS 23.040 for the message and concatenation, TS 23.038 for GSM
  7-bit and UCS2; version 18.0.0 of May 2024 read as PDF.

File: sms-segments.md
