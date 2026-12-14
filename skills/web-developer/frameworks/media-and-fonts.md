# Images, video and fonts

Use when placing any image, video or web font, and when choosing
fonts for Arabic. Pair with the [performance budget](
performance-budget.md).

Decision rule for Arabic and Latin type: judge size, loading and zoom on
a real mixed line, never on one `font-size`. Equal sizes look unequal
across scripts, so correct per script (below), keep the pair inside
the font budget, and test 200% text and 320 px reflow.

Map: images from "Images"; video from "Video"; web fonts from "Fonts";
Arabic files and budget from "Arabic fonts"; size, loading, variable
fonts and zoom for two scripts from "Bilingual type".

Verified: 2026-12-14

## Images

0. **Ask first whether an image is needed.** A CSS gradient or shadow
   stays sharp at every zoom for a fraction of the bytes, and text
   never goes into an image: it cannot be selected, searched,
   zoomed or read by a screen reader. Use a web font. [S12320]

1. Give every `img` `width` and `height` attributes. Done when the
   browser reserves the space before load (no layout shift). [S6]
2. Lazy-load only images below the first screen with `loading="lazy"`.
   Never lazy-load the likely LCP image. [S3][S6]
3. Make the LCP image discoverable in the initial HTML. If it is a CSS
   background or injected by script, preload it. [S3]
4. Add `fetchpriority="high"` to the one LCP image, at most two images
   per page. It is a hint, and preload alone does not raise priority.
   [S3][S37]
5. Serve several widths with `srcset` and `sizes`. A real example:
   a 480-wide file at 63 KB against 128 KB at 800 wide. [S7]
6. Serve AVIF or WebP with a JPEG fallback via `picture`. AVIF is
   supported in current Chrome, Firefox and Safari. [S38][S7]

```html
<img src="hero-800.jpg" width="800" height="600" alt="Clinic reception"
  srcset="hero-480.jpg 480w, hero-800.jpg 800w"
  sizes="(max-width: 600px) 100vw, 600px" fetchpriority="high">
```

Checked: HTML5 as parsed by current Chromium (Playwright build in the
agent environment), 2026-12-06.

## Video

- Never autoplay a video with sound; mute, `playsinline`, and a
  `poster` image sized as the LCP candidate. [judgment]
- Load the video file only after interaction or when scrolled into view
  unless it is the hero; use `preload="none"` otherwise.
- Prefer a short MP4 (H.264) under 1 MB for a looping background; ask
  the graphic-designer for a poster and a still fallback for
  reduced motion (`prefers-reduced-motion`).
- Embedded players (YouTube, Vimeo) add hundreds of KB: use a poster
  with a click-to-load facade. Video embeds and thumbnails for search
  are in seo-specialist frameworks/youtube-and-video-seo.md.

## Fonts

1. Use WOFF2 only; it is about 30% smaller than WOFF and is supported
   everywhere that matters. [S9]
2. Subset and use `unicode-range` so only needed scripts download;
   preload ignores `unicode-range`, so preload one or two critical
   files only. [S9]
3. Choose `font-display`: `swap` shows text at once with a later swap;
   `optional` avoids shift but may never show the web font. Use
   `swap` for body text and brand headings; use `optional` for
   decorative text. [S8]
4. Do not rely on the default: Chromium and Firefox block text for up
   to 3 s, Safari without limit. [S9]
5. A variable font beats many static files when you use four or more
   weights; one variable file can be larger than one static file, so a
   page using two weights is cheaper with statics. [S9]
6. Match the fallback's metrics with `size-adjust` so the swap does
   not shift the layout (check in the Chrome performance panel). 
   [judgment]

## Arabic fonts

- Arabic font files are larger than Latin ones because of shaping
  tables and many glyph forms. The font budget is the one in the
  [performance budget](performance-budget.md): 60 KB on a landing
  page and 100 KB on a store page, for the whole Arabic and Latin pair
  at two weights, as WOFF2. Measure the real files against it.
- Candidates on Google Fonts include Cairo (Arabic with Latin, variable
  axes), Noto Naskh Arabic, Tajawal and IBM Plex Sans Arabic. [S42]
  Their file sizes were not confirmed; download and measure. For a
  verse with full vowel marks, test Amiri, Scheherazade New and Noto
  Naskh Arabic first [unverified]; see the
  [RTL playbook](../playbooks/bilingual-rtl-pages.md).
- Limit to two weights: regular (400) and bold (600 or 700). Every
  extra weight spends budget you do not have.
- Self-host the font files (fewer origins) with long `Cache-Control`
  on hashed filenames: `public, max-age=31536000, immutable`; HTML
  gets `no-cache`. [S40] Self-hosting alone is not faster; pair it
  with a CDN and HTTP/2. [S9]
- Pair the Arabic face with a Latin face of similar x-height so mixed
  lines do not look uneven; ask the graphic-designer for the pair.

## Bilingual type: size, loading, variable fonts, zoom

Use when Arabic looks smaller than English beside it, a font swap
jumps, one variable file is proposed for both scripts, or text is
zoomed.

1. **Look first.** Render a line holding Arabic and Latin (a product
   name inside an Arabic sentence) at 16 px and at the display size.
   Done when a screenshot shows both scripts at the same visual size.
2. **Correct size per script, not globally.** `font-size-adjust`
   scales a font to a chosen metric such as the height of lowercase
   letters; it is Baseline since July 2024 and meant for matching a
   fallback to the first-choice font. [S248] Set it per language, for
   example under `:lang(ar)`, and judge by eye; the right number is
   found in the mixed-line look, not computed. [judgment]
3. **Match the fallback.** In `@font-face` for a local fallback,
   `size-adjust` is a percentage multiplier on glyph outlines and
   metrics, Baseline since September 2023. [S249] Done when the swap
   moves no line (layout shift near zero in the panel).
4. **Loading.** `font-display: swap` for body and headings; preload one
   Arabic and one Latin file at most; subset with `unicode-range`
   (Fonts 2 and 3 above). The text must be readable on first paint
   ([never ship, may bend](never-ship-may-bend.md)).
5. **One variable file for both scripts?** A variable font holds
   several styles on axes (five registered: weight, width, optical
   size, slant, italic). [S266] It pays when you use four or more
   weights (Fonts 5); at two weights, measure it against two static
   files and the font budget. The Arabic and Latin faces rarely come
   from one file; if one family has both, check the pair as in step 1.
6. **Zoom and reflow.** Text must scale to 200% without loss of content
   or function [S251]; content must reflow at 320 CSS px wide, which is
   a 1280 px window at 400% zoom, without sideways scrolling. [S250]
   Use relative units for type, no fixed-height boxes around text,
   and test Arabic at 200% as it wraps differently. Done when 320 px
   and 200% screenshots show no clipped or overlapping text
   ([accessibility AA](accessibility-aa.md), check Zoom).

## Choosing

- **SVG**: logos, icons, simple shapes. Does not fit photographs;
  a traced photo is larger than the JPEG.
- **AVIF with JPEG fallback**: photographs and hero images where
  bytes matter, which is every paid page. Does not fit a page built
  for an old in-app browser list; check the client's analytics.
- **WebP**: a middle choice when AVIF encoding is too slow for the
  catalogue size; near alternative to AVIF, a little larger.
- **Video loop**: motion that is real footage. Does not fit a diagram
  or logo animation; use SVG, CSS or Lottie.
- **Facade for embeds**: a single video on a page below the fold.
- **Static fonts at two weights**: most client sites. **Variable
  font**: four or more weights or a width axis, measured against the
  font budget. **System font stack**: a dashboard or tool page with
  no brand type in Arabic or Latin.
- Decide by the brief's job and the byte line in the budget, not by the
  newest format. [judgment]

## Failure modes

- Text invisible for seconds on mobile: no `font-display`, large file.
- Arabic text falling back to a system font on iOS or Android: the
  font file lacks the glyph subset you cut. Test with real Arabic copy
  and numerals, not Latin lorem text.
- Assuming `@font-face` downloads a font: it loads only when styling
  used on the page asks for it, so a preload for an unused face is
  wasted bytes. [S12321]
- Hero as CSS background: found late by the browser. Move to `img`.
