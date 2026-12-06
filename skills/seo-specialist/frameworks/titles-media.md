# Framework: titles, descriptions, images and video

Verified: 2026-12-06.

Use when: writing the metadata fields of a `seo-change-set`, or
reviewing snippets and media. Not for: ad copy (see the copywriter).

## Titles

- Google states there is no limit on `<title>` length; it truncates to
  fit the device width. Any "60 characters" rule is a heuristic, not a
  Google limit. [S34]
- Working rule: front-load the main phrase, aim for roughly 50 to 65
  characters in Latin script and about 45 to 60 in Arabic, and check
  rendered width in a snippet tool [judgment].
- Every page needs a unique, descriptive title; avoid vague text such as
  "Home", keyword stuffing and repeated boilerplate. [S34]
- Google can rewrite titles that are empty, boilerplate or inaccurate;
  it builds title links from the title, the main visible heading, other
  headings and more. Align the H1 with the title so the rewrite is
  unlikely. [S34]
- Titles use the page's own language and script; a mismatch can trigger
  a rewrite. [S34]
- Changes take days to weeks to show. [S34]
- Formula for commercial pages [judgment]: primary phrase, qualifier
  (place, price cue, proof), brand. Example: "Laser Hair Removal in
  Jumeirah, Dubai | Sahaab Skin Clinic".
- Arabic: write the Arabic title natively, with the Arabic brand name if
  the brand uses one; never reuse a transliterated English title.

## Descriptions and snippets

- No limit on length either; truncation depends on device width.
  Google uses the description only when it describes the page better
  than the page content. [S35]
- Write a unique description for key pages; programmatic descriptions
  are acceptable on large sites if readable and varied. [S35]
- Purpose: win the click, not repeat keywords; state the offer and the
  proof, then a reason to click.
- Controls: `nosnippet`, `max-snippet`, and `data-nosnippet` exist; use
  `data-nosnippet` for content that must not appear in a snippet
  (for example price tables under dispute) rather than blocking the
  whole page. [S16][S35]

## Headings and body

- One H1 that states the page's subject; H2s that follow the questions
  buyers ask; headings are for structure, not keyword placement.
  [judgment]
- Put the answer to the main question near the top, then the detail; the
  reader and snippet systems both reward it. [judgment]

## Images

- Use `<img>` or `<picture>` elements with descriptive alt text and
  filenames that name the subject; CSS background images are not
  indexed [unverified].
- Alt text describes the image for a person who cannot see it, in the
  page's language; do not stuff keywords [unverified].
- Compress and size images; they are the usual cause of poor LCP
  ([Core Web Vitals](core-web-vitals.md)).
- Original photographs beat stock for trust; for a clinic, the images
  must also meet healthcare advertising rules, see
  [compliance](../../compliance/SKILL.md).

## Video

- A video earns video results only when it is on a page that is indexed
  and the video is visible, not behind a user action, with a valid
  thumbnail [unverified]. Use `VideoObject` markup or a video sitemap
  on pages where the video is the main content [unverified].
- A YouTube video is a separate search asset; see
  [other engines](other-engines.md).

## Failure modes

- Rewriting titles for 300 pages at once with no test. Detect: no
  control group. Use [testing](forecasting-testing.md).
- Titles that are identical across language versions. Detect: crawl
  duplicates across `/ar/` and `/en/`.
- Truncated brand names on mobile: shorten the brand suffix.
