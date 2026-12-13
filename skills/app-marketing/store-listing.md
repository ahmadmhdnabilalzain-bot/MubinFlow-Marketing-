# Store listing: fields, limits and assets

Verified: 2026-12-10. Limits change with each console release; open the
cited page before a listing goes to a client.

Use when writing, auditing or localising an App Store or Google Play
listing. Keyword choice is in [aso-keywords](aso-keywords.md); page
variants and tests are in
[product-page-variants](product-page-variants.md).

## Apple App Store: text fields

- App name: 2 to 30 characters, localisable. Subtitle: up to 30
  characters, shown under the name. [S8]
- Keyword field: 100 characters in total, terms separated by commas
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
  only the largest set; App Store Connect scales it down. [S1]
- Large iPhone portrait sizes include 1260 x 2736, 1290 x 2796 and
  1320 x 2868 pixels. [S1] Re-read the page: new device sizes are
  added every autumn and a size you remember may be retired.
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

1. **Which locale first.** Build English and Arabic listings together.
   Each store indexes a localisation as its own text [judgment], so an
   Arabic listing is a second chance to rank, not a translation of the
   first. Write the Arabic from the user's search words
   ([aso-keywords](aso-keywords.md)), not from the English title.
   [judgment]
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
  title: run it through `packages/arabic-check` and the reader panel
  (`packages/reader-panel`), checked by automated readers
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
