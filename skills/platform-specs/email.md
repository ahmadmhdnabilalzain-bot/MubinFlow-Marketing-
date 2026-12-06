# Email: widths, weights, client quirks, dark mode

Verified: 2026-12-06

## Size and clipping
- Gmail clips a message at about 102 KB of HTML on desktop; the cut is
  lower on mobile, roughly 20 KB in the iOS app and 75 KB elsewhere
  [S49]. Treat the figures as approximate [S50].
- Both vendors measure the HTML markup (code, links, styling) [S49]
  [S50]. They differ on images: S49 says image file weight does not
  count, S50 says its estimate includes images. Read this as: the
  image tags count, the image files do not [judgment]. Keep the HTML
  under the limit either way.
- Clipped mail opens as "View entire message" with all `<style>` tags
  removed, so alignment and columns can break [S49].
- Platform estimates: under 85 KB safe, 85 to 95 KB at risk, over 95 KB
  likely clipped [S49].
- Each tracked link adds hundreds of characters; unique subject lines
  stop Gmail grouping and clipping repeats [S50].
- A clipped tracking pixel under-counts opens; put the pixel at the top
  [S49].

## Sender threshold that changes format duties
- A sender above 5,000 messages a day to Gmail accounts must keep the
  spam rate under 0.30% and support one-click unsubscribe on marketing
  mail [S62]. Sender rules themselves sit in the
  [compliance pack](../compliance/SKILL.md); the working spam-rate
  ceiling in use is in the [measurement pack](../measurement/SKILL.md),
  file `kpi-cost-revenue-retention.md`.

## Gmail CSS rules [S48]
- `<style>` blocks go in `<head>`; all blocks together are capped at
  16,384 characters or the offending and later blocks are dropped.
- A CSS syntax error discards the whole block.
- `<link>`, `@import` and `@font-face` are removed, so web fonts do not
  load; set a safe fallback stack.
- Unsupported: `position`, `flex`, `grid`, `box-shadow`, `transform`,
  custom properties, negative margins. Use `<table>` layouts.
- Background images need a fallback `background-color`.
- Media queries: `screen` and `all` only, lowercase, no range syntax.
- Pasting HTML into compose strips `<head>` and `<style>`; send as raw
  MIME HTML.

## Outlook desktop
- Microsoft documents that Outlook 2007 renders HTML with the Word
  engine; no `float`, `background-image`, `max-width`, `position` or
  `overflow`; animated GIFs show only the first frame [S51].
- Later desktop versions are believed to keep the Word engine
  [unverified]; test them.
- Therefore: table layout, width set in attributes, a first-frame GIF
  that carries the message, bulletproof buttons with padding on the
  cell [S51][judgment].

## Dark mode
- Gmail removes `prefers-color-scheme` and `color-scheme`; the Android
  and iOS apps invert colours automatically; Gmail web keeps a light
  body [S48].
- `<meta name="color-scheme" content="light only">` opts out of Gmail
  mobile inversion [S48].
- Apple Mail auto-darkens simple messages; `color-scheme: light dark`
  tells it you handle both, `light only` blocks the transform [S52].
- Dark mode in Outlook (desktop and Outlook.com): not covered by a
  page read; test in the client [unverified].
- Practice: use transparent-background PNG logos with a thin light
  halo or a solid brand tile so they survive inversion [judgment].

## Width and images [judgment]
- Reason for 600 px: it fits a phone screen without scaling and a
  desktop preview pane; Gmail on Android rewrites width queries to
  device width, so fixed wider layouts do not adapt [S48][judgment].
- 600 px container, 2x images (1200 px wide) for retina, under 200 KB
  each and 1 MB total; alt text on every image; button text live, not
  baked into an image.
- Arabic: set `dir="rtl"` on the container and text cells, mirror the
  layout, and test preheader and button order. Gmail keeps the
  `direction` and `unicode-bidi` properties [S48].

## Deliverability limits that shape format
- Consent, sender and unsubscribe rules sit in the
  [compliance pack](../compliance/SKILL.md).
