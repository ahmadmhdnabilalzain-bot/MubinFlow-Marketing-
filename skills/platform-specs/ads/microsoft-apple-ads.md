# Microsoft Advertising and Apple Ads

Verified: 2026-12-10

Microsoft's help pages loaded only as an empty shell on 2026-12-10,
so limits below come from its API reference pages, which state
what the service accepts. The Ads Editor and web app can be stricter.

## Microsoft Advertising: responsive search ads [S101]

- 3 to 15 headlines and 2 to 4 descriptions per ad; each must hold at
  least one word. Pinning is optional; unpinned text is combined.
- Domain plus Path1 plus Path2 cannot exceed 67 characters.
- Final URL up to 2,048 characters; up to 10 final URLs.
- Headline (30) and description (90) character counts were not on
  the reference page: confirm in the editor [unverified].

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
  range only when the client's brief asks for 4K in writing.
- Video (search results only): 3:2, same pixel range; 5 to 30
  seconds; 30 or 60 fps; MP4, M4V or MOV. Audio may be included but
  does not play.
- Embedded text is allowed and can be localised by country.
- Assets are uploaded in App Store Connect and approved there, then
  approved again in Apple Ads. The page says use "at a later date";
  confirm the feature is live in your account [S104].
- Art-safe area: use Apple's Photoshop templates. No blurry images or
  cropped brand text. Arms, weapons, graphic violence banned on Today.

## Apple Ads: placements and variations [S105][S106]

- Four placements: Today tab, Search tab, search results, and product
  pages while browsing (not in mainland China). 91 countries and
  regions for the first three [S105]. UAE listing: check the
  countries page [unverified].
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
