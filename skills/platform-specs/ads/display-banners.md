# Display banners and HTML5

Verified: 2026-12-14

Google Display Network uploaded-ad rules; most other networks follow
the IAB sizes below but publish their own weights, so check each.

## Re-read 2026-12-14 [S14475]
Google's uploaded display ad page still gives GIF, JPG and PNG up to
150 KB, HTML5 ZIP up to 600 KB with no more than 40 files, and the
HTML5 access gate (account open over 90 days, over USD 9,000 lifetime
spend, reply within 7 business days). The size table also lists
regional sizes (for example 750x100 in Poland, 980x120 in Sweden); use
only sizes the account shows for the UAE.

## Image and GIF ads [S20]

- Formats GIF, JPG, PNG; maximum 150 KB.
- Squares and rectangles: 200x200, 240x400, 250x250, 250x360,
  300x250, 336x280, 580x400.
- Skyscrapers: 120x600, 160x600, 300x600, 300x1050.
- Leaderboards: 468x60, 728x90, 930x180, 970x90, 970x250, 980x120.
- Mobile: 300x50, 320x50, 320x100.
- Animated GIF: 30 seconds or shorter, may loop but must stop at 30
  seconds, and must run slower than 5 FPS. So we ship no animated GIF
  there: a still, or HTML5 at 30 frames or more (5ai).
- Some sizes show only in some regions; confirm in the account [S20].

## HTML5 ads [S20]

- Upload a ZIP; contents HTML, CSS, JS, GIF, PNG, JPG, JPEG, SVG.
- Size: 600 KB or smaller; same dimension list as above.
- Required: doctype, html and body tags, an ad size meta tag in the
  head, for example `<meta name="ad.size" content="width=300,
  height=250">`; explicit end tags.
- Images must be local files inside the ZIP, not referenced.
- Google Web Designer builds: choose the Google Ads environment;
  expandable ads, multiple exits and non-Google web fonts are not
  supported.
- Access gate: the account must be open over 90 days with a good
  policy record and more than USD 9,000 lifetime spend, or meet the
  lower tier in the page; apply and wait up to 7 business days
  [S20]. Plan a static or responsive fallback for new clients.
- AMPHTML ads: ZIP with one HTML file and up to 39 media files, 600
  KB total; clicks cannot use custom exits [S20].

## Industry initial-load weights [S55]
Gzipped, for first display, with a 10-request limit on initial load.
- Smartphone banner 300x50 or 320x50: 50 KB (subload 100).
- Leaderboard 728x90: 150 KB (subload 300).
- Medium rectangle 300x250, skyscraper 160x600: 150 KB.
- Super leaderboard 970x90: 200 KB. Billboard 970x250 and portrait
  300x1050: 250 KB. Interstitial: 300 KB.
- Static images follow the initial figure; on 3G or slower, 30%
  lower [S55].
- These are the industry guidance; the Google upload cap is 150 KB for
  images and 600 KB for the HTML5 ZIP [S20]. Use the lower for the
  placement you buy.
- A ZIP may hold no more than 40 files [S20].
- Page weight budgets belong to the web-developer pack; file naming
  codes to the measurement pack.

## Choosing between them

- New accounts: use responsive display ads (see Google ads) rather
  than waiting for HTML5 access [S18][S20].
- Most volume: 300x250, 728x90, 320x50, 160x600 and 300x600 cover
  common slots [judgment].
- Keep text inside the image 4 px from the edge; Arabic needs mirrored
  layouts, with the logo on the right and flow right to left
  [judgment].

## Weight budget [judgment]

- Target under 100 KB for the GIF or image, not the 150 KB ceiling,
  so slow connections show the first frame.

## Advanced methods
1. **Size set by inventory.** Pull the placement report after 4
   weeks and keep only sizes that served; drop the rest from the
   build list [judgment].
2. **Weight ladder.** Build each banner at three weights: 40 KB for
   mobile 320 x 50, 100 KB for the main set and 150 KB as the
   ceiling; load tests on a throttled mobile connection.
3. **HTML5 fallbacks.** Include a static backup image in the same
   ZIP name set so the ad serves where scripts do not run.
4. **Arabic layout.** Mirror the composition for Arabic: logo and CTA
   on the right edge, text flowing right to left [judgment].

## Traps
- Animation over 30 seconds or 5 FPS in a GIF; rejected.
- External image references inside an HTML5 ZIP.
- A missing ad.size meta tag.
- Building 20 sizes when only 5 serve.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S14475]
[S20] [S55] [S18].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
