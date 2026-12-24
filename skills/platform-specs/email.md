# Email: widths, weights, client quirks, dark mode

Advice only: not a service we sell.

Verified: 2026-12-14

## Re-read 2026-12-14 [S14485]
Klaviyo's clipping page still says to keep sent email code below 102 KB
for desktop Gmail, about 20 KB on iOS and 75 KB elsewhere on mobile.
Google's bulk sender page still requires one-click unsubscribe for
marketing and subscribed messages from senders above 5,000 messages a
day, with the List-Unsubscribe-Post header, and asks senders to monitor
spam rate in Postmaster Tools. The Gmail CSS page was read again with
no change.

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
- Therefore: table layout, width set in attributes, a still first picture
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

## Advanced methods
1. **Weight budget.** Build the template at under 60 KB of HTML before
   content; each section of copy and each tracked link costs more.
2. **Test matrix.** The client tests in Gmail web, Gmail iOS, Gmail Android,
   Apple Mail dark mode, Outlook desktop and Outlook.com for every new template
   and keeps the screenshots.
3. **Dark-mode logo pair.** Supply a light and a dark logo through
   transparent PNG with a halo, or a solid tile that survives inversion.
4. **RTL test.** For Arabic, the client sends a test and checks bullet and
   button order, and confirms numerals and punctuation sit on the correct side.

## Choosing
- Newsletter with images: 600 px, table layout, live text buttons.
  Not one large image with baked text.
- Transactional receipt: minimal HTML, plain-text part, no web fonts.
- Dark-sensitive brand: `color-scheme: light dark` with tested pairs,
  or `light only` to block inversion where the brand needs it.
- High volume sender over 5,000 a day to Gmail: one-click unsubscribe
  headers before launch.

## Traps
- Content hidden after the clip, including the unsubscribe link.
- `<style>` blocks beyond 16,384 characters in Gmail.
- Web fonts that do not load in Gmail; use a fallback stack.
- Pasting HTML into compose; head and style are stripped.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S14485]
[S49] [S50] [S62] [S48] [S51] [S52].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
