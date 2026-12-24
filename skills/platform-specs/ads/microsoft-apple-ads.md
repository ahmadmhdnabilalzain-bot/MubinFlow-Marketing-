# Microsoft Advertising and Apple Ads

Verified: 2026-12-14

Microsoft's help pages loaded only as an empty shell on 2026-12-10
and again on 2026-12-14, so limits below come from its API reference
pages, which state what the service accepts. The Ads Editor and web
app can be stricter.

## Re-read 2026-12-14 [S14476]
Microsoft's responsive search ad reference still states 3 to 15 headlines
and 2 to 4 descriptions; the character limits are on the data-object page
read later the same day [S16613]. Apple's creative asset page still gives 3:2,
1920 x 1280 minimum to 3840 x 2560 maximum for images and video, and
video in search results only. The placement page gives 91 countries and
regions for Today tab, Search tab and search results and 90 for product
pages; the country list page, opened later the same day, names the United
Arab Emirates [S16614]; confirm the account's own storefront in Ads.

## Microsoft Advertising: responsive search ads [S101]

- 3 to 15 headlines and 2 to 4 descriptions per ad; each must hold at
  least one word. Pinning is optional; unpinned text is combined.
- Domain plus Path1 plus Path2 cannot exceed 67 characters.
- Final URL up to 2,048 characters; up to 10 final URLs.
- Read 2026-12-14 on the data-object page [S16613]: each headline counts
  30 final characters and each description 90 after dynamic text is
  substituted (text may be entered up to 1,000 with dynamic strings);
  Path1 and Path2 up to 15 characters each; double-width scripts and
  emoji halve these (15, 45, 7). Arabic is not double-width, so the
  full counts apply; check Arabic in the editor preview.

## Microsoft Advertising: audience ads and image extensions [S102][S103]

- Image extensions take up to 4 images; each must be a different
  aspect ratio. Supported ratios: 16:9, 1.5:1, 4:3 and 1.2:1.
- Minimum one image; for all placements supply four ratios [S102].
- Image alt text 35 characters; the extension display text 35
  characters, needed for the SearchMultiple layout [S102].
- Audience campaigns need `CampaignType` Audience and a landscape
  image at minimum; they run on MSN, Outlook and partner sites [S103].
- Pixel sizes and file weights per ratio sit on the Image data object
  page, which returned 404 on 2026-12-10 [unverified].
- Reach in the UAE is small against Google; plan Microsoft as an
  import-and-extend line, with spend set by audience size
  [judgment].

Naming: Apple Search Ads is now called Apple Ads, because the offer has
grown beyond search [S818]. Older notes and tools still say Search Ads.

## Apple Ads: creative assets [S104]

- Images for search results and Today tab ads: 3:2, 1920 x 1280 to
  3840 x 2560 px; JPEG, JPG or PNG. Make 1920 x 1280; the top of the
  range only for a still that needs it, never a film.
- Video (search results only): 3:2, same pixel range; 5 to 30 seconds;
  30 or 60 fps; MP4, M4V or MOV. Audio may be included but does not play.
  The size is above our 1080p ceiling (4vz, 5ay): we make none and use a still.
- Embedded text is allowed and can be localised by country.
- Assets are uploaded in App Store Connect and approved there, then
  approved again in Apple Ads. The page says use "at a later date";
  confirm the feature is live in your account [S104].
- Art-safe area: use Apple's Photoshop templates. No blurry images or
  cropped brand text. Arms, weapons, graphic violence banned on Today.

## Apple Ads: placements and variations [S105][S106]

- Four placements: Today tab, Search tab, search results, and product
  pages while browsing (not in mainland China). 91 countries and
  regions for the first three [S105]. The countries page names the
  UAE [S16614]; confirm the account's storefront.
- Ad variations exist only in search results ad groups. Up to 70
  custom product pages per app; the page you pick sets both creative
  and landing [S106].
- Ads use metadata and assets from App Store Connect: the icon, name
  and subtitle come from the listing, not the ad [S105].

## When the standard move is wrong

- Sending 16:9 art to Apple: it is 3:2 [S104].
- Expecting sound in Apple video: it will not play [S104].
- Buying Microsoft audience ads with one landscape image: you lose
  placements that need other ratios [S102].

## Advanced methods
1. **Import and adjust.** Import Google Ads search campaigns into
   Microsoft Advertising, then check ad lengths, remove unsupported
   assets and set bids at 60 to 80 percent of Google as a start
   [judgment].
2. **Apple creative from App Store Connect.** Prepare a 3:2 image set
   tied to each custom product page so the ad variation and landing
   page tell the same story [S106].
3. **Separate reporting.** Report Microsoft by its own audience; do not
   blend with Google until volume is above about 100 conversions a
   month [judgment].

## Choosing
- B2B client with desktop-heavy audience: add Microsoft search by
  import. Not a separate creative build.
- App marketing on iOS: Apple Ads with 3:2 art. Not a 16:9 asset.
- Small consumer budget in the UAE: skip Microsoft until Google is
  efficient.

## Traps
- Expecting sound in Apple video ads; it does not play.
- Using 16:9 art for Apple.
- Reading Microsoft help pages that load as empty shells; use the API
  reference.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S14476]
[S101] [S102] [S103] [S818] [S104] [S105] [S106].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
