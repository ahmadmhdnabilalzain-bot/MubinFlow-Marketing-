# Open Graph and share previews

Use when links shared in WhatsApp, LinkedIn, X or Facebook show the
wrong image or title, when Discover needs a chosen image, or when a
site is being rebuilt.

Verified: 2026-12-14.

Decision rule: every indexable page carries the four required Open
Graph properties, with an image chosen on purpose; test by sharing.

Map: tags from "Tags"; image from "Image"; Arabic from "Arabic pages";
test from "Test"; choice from "Choosing".

## Tags

The protocol requires four properties: `og:title`, `og:type`,
`og:image` and `og:url`. [S9507] Optional: `og:description`,
`og:locale`, `og:site_name` and alternates. [S9507]

```html
<meta property="og:title" content="Page title">
<meta property="og:type" content="website">
<meta property="og:url" content="https://example.com/page/">
<meta property="og:image" content="https://example.com/img/page.jpg">
<meta property="og:description" content="One sentence.">
<meta property="og:locale" content="ar_AE">
<meta property="og:locale:alternate" content="en_AE">
```

- `og:url` equals the canonical URL, in the same string form.
- Platform extras (such as card type for X) are the platform's own
  documentation; read it on the day [judgment].

## Image

- Google may use `og:image` as the preferred image for results and
  Discover; avoid a logo, text-heavy or extreme-ratio images, and pick a
  high resolution. [S9504]
- For Discover, 1200 px wide or more. [S9506]
- Starting point [judgment]: 1200 by 630 for general sharing, with the
  subject inside the centre so crops stay safe; absolute `https` URL,
  stable, not blocked by robots.txt or a login.

## Arabic pages

- `og:locale` `ar_AE`; title and description written in Arabic, not the
  English tags left in place.
- Right-to-left text in an image: check it renders correctly at
  small size; do not rely on text in the image at all.
- Share through WhatsApp tests the preview a customer sees; apps cache
  previews, so a changed tag may need a scrape refresh on the platform.

## Test

1. View source: all four properties present once per page.
2. Paste the URL into the platforms' own debuggers or send it in a
   private chat; record what each shows.
3. Crawl for missing or duplicate tags ([crawler
   reference](screaming-frog-reference.md)).

Trap: one site-wide default image; every share looks the same and Google
may pick it as the preview.

## Choosing

- Page-specific image: fits articles, products and services; does not
  fit a template-only site with nothing distinct (use a designed card).
- One default image: fits a home page; does not fit deep pages.
- Generated cards from the page title: fit large sites; do not fit
  Arabic unless the generator shapes Arabic text correctly.
- Schema `primaryImageOfPage`: fits steering Google's preview; does not
  replace `og:image` for social platforms. [S9504]
