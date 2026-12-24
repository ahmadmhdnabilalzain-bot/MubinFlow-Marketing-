# Framework: titles, descriptions, images and video

Verified: 2026-12-14.

Use when: writing the metadata fields of a `seo-change-set`, or
reviewing snippets and media. Not for: ad copy (see the copywriter).

## Titles

- Google states there is no limit on `<title>` length; it truncates to
  fit the device width. Any "60 characters" rule is a heuristic, not a
  Google limit. [S12209]
- Rule (owner list, 4tc item 87): writers aim for a title of 55 to 60
  characters and a meta description of 150 to 155, with the main phrase
  first; no length stops a page (4za). Rendered width under about 560 px
  at a 20 px desktop title size (see the next section) is a second check
  [judgment]; the agent cannot render it, so ask the web-developer.
- Every page needs a unique, descriptive title; avoid vague text such as
  "Home", keyword stuffing and repeated boilerplate. [S12209]
- Google can rewrite titles that are empty, boilerplate or inaccurate;
  it builds title links from the title, the main visible heading, other
  headings and more. Align the H1 with the title so the rewrite is
  unlikely. [S12209]
- Titles use the page's own language and script; a mismatch, such as an
  English or transliterated title on an Arabic page, can trigger a
  rewrite. [S12209] Test an Arabic title that carries a Latin brand.
- Changes take days to weeks to show. [S12209]
- Formula for commercial pages [judgment]: primary phrase, qualifier
  (place, price cue, proof), brand. Example: "Laser Hair Removal in
  Jumeirah, Dubai | Sahaab Skin Clinic".
- Arabic: write the Arabic title natively, with the Arabic brand name if
  the brand uses one; never reuse a transliterated English title.

## Title width in pixels

Google truncates a title by the width of the space it has, not by
characters, and publishes no pixel figure. [S12209] A working figure for a
desktop result is about 580 to 600 pixels at the result's title
size; test it, do not trust it. [judgment] Measure rather than count:
render the proposed title in a snippet tool or with the font the results
use, and read its width. Capital letters, wide Latin letters (m, w) and
Arabic letters with long joins take more room than narrow ones, so the
same count of letters can differ by 20 per cent or more. For Arabic,
measure the rendered line in the same way; a title that fits in
English may be cut in Arabic, and the reverse. Put the main phrase and
the brand's key word inside the first 480 pixels, and treat the tail as
optional. If truncation hits the brand, shorten the qualifier first.
Record width, device and tool in the change set, and re-measure after
any font change in the results, since Google may rewrite the display.

Arabic width, measured. Test run in a headless browser at 20 px, the
container's fonts (a fallback for Arabic glyphs, so the live font will
differ): a 65-character English title measured 540 to 590 px (about
8.3 to 9.1 px a character); a 69-character Arabic title, 610 to 630 px
(about 8.8 to 9.1); a 37-character Arabic title, 316 to 327 px (about
8.6 to 8.8). So Arabic runs near 9 px a character with spaces, the same
as Latin, and 69 characters overflow a 580 px line. [judgment]
Method for any title: (1) write it natively in
Arabic; (2) have the web-developer render it at the desktop title
size in a browser canvas or
snippet tool with Arabic set in the results' font; (3) read the width;
(4) if over 560 px, cut the qualifier, then the place, never the main
phrase or the brand; (5) record width, font, size and date in the
change set. An Arabic title with Latin brand text must be measured as
one mixed line, since the two scripts have different advance widths and
the bidirectional order can move the brand to the other end.

## Descriptions and snippets

- Google publishes no character limit for a description; it uses the
  meta description only when it describes the page better than the
  page content, and `max-snippet` sets a maximum length [S14070].
  Truncation by device width is observed, not stated [judgment].
- Write a unique description for key pages; programmatic descriptions
  are acceptable on large sites if readable and varied. [S14070]
- Purpose: win the click, not repeat keywords; state the offer and the
  proof, then a reason to click.
- Controls: `nosnippet`, `max-snippet`, and `data-nosnippet` exist; use
  `data-nosnippet` for content that must not appear in a snippet
  (for example price tables under dispute) rather than blocking the
  whole page. [S14026][S14070]

## Headings and body

- One H1 that states the page's subject; H2s that follow the questions
  buyers ask; headings are for structure, not keyword placement.
  [judgment]
- Put the answer to the main question near the top, then the detail; the
  reader and snippet systems both reward it. [judgment]

## Images

- Use `<img>` or `<picture>` elements with descriptive alt text and
  filenames that name the subject; CSS background images are not
  indexed; Google reads `src` of `<img>`, including inside `<picture>`,
  in BMP, GIF, JPEG, PNG, WebP, SVG and AVIF [S9504].
- Alt text describes the image for a person who cannot see it, in the
  page's language; do not stuff keywords [S9504].
- Compress and size images; they are the usual cause of poor LCP
  ([Core Web Vitals](core-web-vitals.md)).
- Original photographs beat stock for trust; for a clinic, the images
  must also meet healthcare advertising rules, see
  [compliance](../../compliance/SKILL.md).

## Video

- A video earns video results only when its watch page is indexed and
  performing in Search, the video sits in a `<video>`, `<embed>`,
  `<iframe>` or `<object>` element, loads without a click or swipe, is
  not hidden behind other elements, has no URL fragment loading, and
  has a valid thumbnail at a stable URL. Behind a paywall, add paywall
  markup. An indexed watch page does not guarantee the video is indexed
  [S14036]. Use `VideoObject` markup (required `thumbnailUrl`,
  `uploadDate`) or a video sitemap (description up to 2,048 characters,
  duration 1 to 28,800 seconds) on pages where the video is the main
  content [S17023][S17024].
- A YouTube video is a separate search asset; see
  [other engines](other-engines.md).

## Failure modes

- Rewriting titles for 300 pages at once with no test. Detect: no
  control group. Use [testing](forecasting-testing.md).
- Titles that are identical across language versions. Detect: crawl
  duplicates across `/ar/` and `/en/`.
- Truncated brand names on mobile: shorten the brand suffix.


## What Google reads to build the title link (read 2026-12-14)

Sources, in the page's own words [S12209]: the `<title>` element, the
main visual title, headings such as H1, `og:title`, large prominent
text, other page text, anchor text on and to the page, and WebSite
structured data. A rewrite happens when the title is half empty
(`| Site Name`), obsolete, repeated boilerplate, or in another script
than the page. Updates need a recrawl: days to weeks [S12209].
Rules to apply: one distinct title per page, brand once at the start
or end, the same language and script as the page, no price text that
goes stale. Request a recrawl after a change; do not edit again
within the week.

## Choosing

- Brief: rewrite 300 titles. Template formula plus a hand-written set
  for the top 20 pages; test one template group against a control.
- Brief: Arabic titles truncating. Measure rendered width; cut the
  qualifier, then the place, never the main phrase.
- Brief: Google rewrites our titles. Align H1 and title, remove
  boilerplate; do not fight it page by page.
- Brief: image-heavy store. Compress and size before alt-text work;
  LCP gains pay first.
- Brief: video content. Host on a page where the video is the main
  content with a valid thumbnail; YouTube is a separate asset.
