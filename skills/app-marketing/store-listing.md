# Store listing: fields, limits and assets

Advice only: app store work is not a service we sell (4vi).

Verified: 2026-12-14. Limits change with each console release; open the
cited page before a listing goes to a client.

Use when writing, auditing or localising an App Store or Google Play
listing. Keyword choice is in [aso-keywords](aso-keywords.md); page
variants and tests are in
[product-page-variants](product-page-variants.md).

## Apple App Store: text fields

- App name: 2 to 30 characters, localisable. Subtitle: up to 30
  characters, shown under the name. [S8]
- Keyword field: 100 bytes in total [S20005], terms separated by commas
  with no spaces; do not repeat words already in the name, subtitle or
  category. [S9]
- Guideline 2.3.7: no trademarked terms, popular app names or prices
  in metadata to game search; names stay within 30 characters. [S13]
- A privacy policy URL is required for iOS apps. [S8]

## Apple App Store: screenshots and previews

- Upload 1 to 10 screenshots per device size, as .jpeg, .jpg or .png,
  with no alpha channel. [S1]
- Required sets: iPhone with Dynamic Island (medium display), and iPad
  13-inch if the app supports iPadOS. [S1]
- If the interface is consistent across sizes and languages, upload
  only the largest set; App Store Connect scales it down [S1], except
  that the medium iPhone set is still required (below).
- Large iPhone portrait sizes include 1260 x 2736, 1290 x 2796 and
  1320 x 2868 pixels. [S1] Re-read the page: new device sizes are
  added every autumn and a size you remember may be retired.
- Read 2026-12-14 [S14420]: the medium Dynamic Island set is 1179 x
  2556 or 1206 x 2622 (portrait), and it is the required iPhone set.
  If a size is not supplied, Apple scales from the next set up. iPad
  13-inch: 2064 x 2752 or 2048 x 2732 portrait.
- New on that page: an iPhone Duo set (1398 x 2034, and 2007 x 2853
  inner display). The page says screenshots become required from
  April 2027 for apps built with the iOS 27.1 SDK or later; plan the
  capture before then and do not promise it to a client as final.
- Images cannot carry an alpha channel or transparency. Flatten the PNG
  before upload or the console rejects it.
- An app preview is a video of up to 30 seconds, captured on device;
  up to three per product page; it autoplays muted, so the first
  seconds must work without sound. [S10]

## Google Play: text fields

- Title: 30 characters or fewer; no emoji, repeated special
  characters, or price and promotion text in title, icon or developer
  name. [S32]
- Short description: 80 characters or fewer. Full description: 4,000
  characters. [S27]

## Google Play: graphics

- Icon 512 x 512 pixels. Feature graphic 1024 x 500 pixels. [S26]
- Phone screenshots: 2 to 8, PNG or JPEG, up to 8 MB each, each side
  between 320 and 3,840 pixels. [S26]
- Foldable screenshots (3 to 8) and Android XR (4 to 8, 8:5) are
  separate, optional sets. [S26]

## Decisions

1. **Which locale first.** Advise a listing for each language the client
   chose (5bf). Each store indexes a localisation as its own text
   [judgment], so an Arabic listing, where chosen, is a second chance to
   rank, not a translation of the first. Write the Arabic from the
   user's search words ([aso-keywords](aso-keywords.md)), not from the
   English title. [judgment]
2. **Screenshots tell a story in the first three frames.** On Apple
   search results the first screenshots show beside the name; judge the
   first three as one ad. [judgment]
3. **Right-to-left screens.** Capture Arabic screenshots from the
   real Arabic build with mirrored layout; a left-to-right frame with
   Arabic text reads as untranslated. [judgment]
4. **Text in images is not searched.** Do not put the only mention of
   a feature in a screenshot caption. [judgment]
5. **Prices and offers.** Keep them out of titles, icons and
   screenshots on both stores [S13][S32]; use promotional text,
   in-app events or a campaign instead.

## Failure modes

- A rejected update because screenshots show features the build does
  not have. Check against the build before submitting.
- Listing in Arabic that is a machine translation of the English
  title: run it through the Arabic gate (`packages/arabic-check`, with
  its second model check)
  ([uae-market](../uae-market/SKILL.md) languages file).
- A new device size missing, so screenshots look scaled. Re-read S1.

## Worked mini-example (fictional)

Rimal Roastery launches a reorder app. Name "Rimal Coffee", subtitle
"Fresh beans, reordered fast" (27 characters). Arabic subtitle
"قهوة طازجة تصلك بسرعة" (21 characters, "fresh coffee reaches you
fast"). Both are inside 30. Keyword field filled with search words
not already in name or subtitle.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Other Apple fields read 2026-12-14 [S14421]
- Promotional text: up to 170 characters, shown above the description
  and editable any time without a new build. It does not affect search
  ranking, so never use it for keywords.
- Description: updated only with a new version; no ranking weight is
  stated for it on the page read. Mention awards at the end.
- Up to 20 in-app purchases and subscriptions can be shown on the
  product page, in two separate sections.
- The in-app rating prompt (SKStoreReviewController) can be shown at
  most three times in 365 days; a prompt after a happy moment, not on
  launch, is the rule.
- Primary and secondary category are both indexed by search; a
  category that does not fit is grounds for rejection [S14422].

## Google Play fields read 2026-12-14 [S14423]
- Title 30 characters, short description 80, full description 4,000;
  each field in Play Console has a counter.
- Do not repeat the short description in the full description.
- No ranking, award or price claims in title, icon, images or short
  description: "#1", "App of the year", "Free", "No Ads". Capitals
  only if the brand is capitalised; no emoji or stray symbols.
- The asset sizes (icon 512, feature graphic 1024 x 500, screenshots)
  sit behind folded sections that did not render again on 2026-12-14;
  the 2026-12-10 reading stands [S26]. A search of Google's own page
  the same day returned the same figures as page text: icon 512 x 512,
  32-bit PNG up to 1,024 KB; feature graphic 1024 x 500, JPEG or
  24-bit PNG without alpha, required to publish; phone screenshots 2
  to 8, PNG or JPEG, each side 320 to 3,840 px, up to 8 MB. The
  snippets disagreed on the alpha and ratio rules, so keep the
  files inside both readings [unverified until the folds render].
- By publishing, the developer licenses Google to reuse icon,
  screenshots and video in promotion; the "External marketing" box
  in Store settings restricts that.

## Choosing
- Arabic-first utility app, both languages chosen: Arabic and English
  listings from the start; screenshots from the Arabic build. Not a
  single English listing with Arabic text in the first screenshot.
- Subscription app with a launch offer: put the offer in promotional
  text (Apple, 170 characters, editable) and an in-app event, not in
  the name or screenshots. On Play, use the custom store listing or
  an in-app message, never the title [S32].
- App with many features: first three screenshots, one idea each;
  later screens for detail. Not a feature grid in screenshot one.
- iPad app with the same UI as iPhone: upload the largest set only
  and let Apple scale it [S1]. Not worth it when the iPad layout
  differs; then upload both sets.

## Traps
- The console accepts the upload and fails on review: screenshots
  that show another platform's device frames or features missing in
  the build.
- A 30-character title with Arabic and Latin mixed counts both; check
  the counter, since Arabic diacritics may count as characters
  [unverified].
- A seasonal subtitle (Ramadan) left up after the season; put a
  diary date in the client calendar to remove it.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S8] [S9]
[S13] [S1] [S14420] [S10] [S32] [S27] [S26] [S14421] [S14422] [S14423].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
