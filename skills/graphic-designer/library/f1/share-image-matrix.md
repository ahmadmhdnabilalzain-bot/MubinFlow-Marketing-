# Share images and link previews: the size matrix

Verified: 2026-12-13

When you need X, read from the line of Y:
- Which size for which place: "Matrix".
- Making the image: "Method".
- Meta tags and refresh: "Tags and caches".
- Which crop approach: "Choosing".

## When to use

Use when a page, article, product or event link is shared and the
preview image is designed: Open Graph and card images, WhatsApp
previews, event covers. Organic and paid post sizes are in
`../../../platform-specs/SKILL.md`; covers and thumbnails are
`covers-thumbnails.md`; app icons and favicons are `iconography.md`.

## Matrix

- Facebook and most Open Graph readers: 1200 x 630 px advised
  (1.91:1); 600 x 315 px is the smallest for a large link image;
  file at most 8 MB [S5118].
- LinkedIn: at least 1200 x 627 px, ratio 1.91:1, up to 5 MB
  [S5119].
- X: the `summary_large_image` card; it falls back to Open Graph
  tags when no card tags are set [S5121]. A 2:1 crop is common
  practice [unverified]; design for 1.91:1 and keep the centre safe.
- WhatsApp: reads Open Graph; shows a small thumbnail beside the
  title in many chats; keep the file small (under about 300 KB)
  and the subject large [unverified].
- Telegram, iMessage, Slack: read Open Graph; each crops its own way
  [unverified].
- Required tags: `og:title`, `og:type`, `og:image`, `og:url`
  [S5120]; the image URL is absolute and public (no login).

Rule: design one master at 1200 x 630 px, keep every key element
inside the central 1000 x 500 px [judgment], and test the crop at
1:1 and 2:1 before release.

## Method

1. Say the one line a person should read from a chat list at 120 px
   wide: the title or the offer. Done when it reads at that width.
2. Text: at least 64 px for the headline at 1200 px wide, at most
   about eight words in Latin, six in Arabic [judgment]; no tiny
   URL or legal text.
3. Logo: the mark only, 12% of the width at most, in a corner away
   from the crop edge (`brand-presence.md`).
4. Contrast: white text on a scrim or a solid brand colour at 4.5:1
   (`wcag-22-design.md`); no thin type on a photograph.
5. Export: JPEG at quality 80 to 85 or PNG-8 for flat art; target
   under 200 KB so slow previews load [judgment]; sRGB.
6. Name: `og-<page-slug>-1200x630.jpg`; one per page type, not per
   page, unless the page is a product or an article.
7. Test with the platform's debugger tools. Done when they show the
   preview; with no chat check, write "not checked in a chat".

## Tags and caches

- Place the tags in the page head; one image per page; set the
  language and locale tags for bilingual pages (`og:locale`).
- Platforms cache previews; after changing an image, rename the
  file or use the platform's refresh tool (Meta's sharing debugger,
  LinkedIn's post inspector) [unverified].
- Do not place text only in the image: the same text goes in
  `og:title` and `og:description` so a fallback reads.

## Choosing

- Article: the headline on a brand colour, a small author or section
  mark. Not a stock photograph with a thin overlay; it fails at 120 px.
- Product page: the product, cut out, on a flat colour, with the name.
  Not a lifestyle scene; the thumbnail loses the product.
- Event: date and place large; a face only if it is the draw
  (`covers-thumbnails.md`).
- Homepage: the brand mark and one line saying what this business
  does, and for whom.
- Arabic page: the headline right aligned, the mark on the left; test
  that the crop does not cut the first Arabic word at the right.

## Checks

- Trap: a platform's old cached preview; the page is right and the
  chat still shows the old image until the cache is refreshed.
- File size, absolute URL, dimensions, ratio, safe centre, readable at
  120 px, no cropped words at 1:1, no text under 36 px at 1200 px
  wide.
- The script `scripts/asset-spec-check.mjs` checks size, ratio and
  weight against this matrix.
