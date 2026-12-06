# Display banners and HTML5

Verified: 2026-12-06

Google Display Network uploaded-ad rules; most other networks follow
the IAB sizes below but publish their own weights, so check each.

## Image and GIF ads [S20]

- Formats GIF, JPG, PNG; maximum 150 KB.
- Squares and rectangles: 200x200, 240x400, 250x250, 250x360,
  300x250, 336x280, 580x400.
- Skyscrapers: 120x600, 160x600, 300x600, 300x1050.
- Leaderboards: 468x60, 728x90, 930x180, 970x90, 970x250, 980x120.
- Mobile: 300x50, 320x50, 320x100.
- Animated GIF: 30 seconds or shorter, may loop but must stop at 30
  seconds, and must run slower than 5 FPS.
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
