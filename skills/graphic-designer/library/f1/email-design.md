# Email and HTML newsletter design

Advice only: not a service we sell.

Verified: 2026-12-13

When you need X, read from the line of Y:
- Layout and file limits: "Layout and limits".
- Dark mode, images off, Outlook: "Client quirks".
- Arabic and bilingual email: "Right to left".
- Template or custom: "Choosing".

## When to use

Use when the designer makes the look of an email: newsletter,
promotion, welcome, invoice, confirmation. The sending platform,
list and consent are the email and lifecycle packs and `compliance`;
sizes and limits shared across channels are `../../../platform-specs/email.md`.

## Layout and limits

- Width: a single column 600 to 640 px wide, centred; phones show
  it scaled or stacked [judgment].
- File size: Gmail clips messages larger than 102 KB behind a "View
  entire message" link [S5123]; keep the HTML under about 80 KB so
  tracking additions do not push it over [judgment]. The limit is on
  the message size, not on how many pictures it links.
- Build with nested tables and inline CSS for the broadest client
  support; check each feature in the support tables [S5124].
- Images: upload at 2x the display width (1200 px for a 600 px slot),
  JPEG for photographs, PNG for flat; always set width, height and
  alt text. A message with 80% image and no text goes to spam and
  fails when images are off.
- Fonts: a web-safe stack with a close fallback; web fonts fail in
  several clients (Gmail on some accounts, Outlook).
- Buttons: "bulletproof" (a table cell with a coloured background and
  a link), at least 44 px high, 16 px text.
- Preheader: 40 to 90 characters of hidden text that follows the
  subject; set it deliberately.
- Body text 16 px, line height 1.5, links underlined, contrast at
  least 4.5:1 (`wcag-22-design.md`).
- Footer: sender identity, an unsubscribe link, the postal or
  business address as the compliance pack requires.

## Client quirks

- Outlook for Windows renders with a word-processing engine: no
  background images without VML, limited padding on some tags,
  and width attributes needed on images and cells [judgment].
- Dark mode: some clients invert colours; use a transparent PNG logo
  with a thin light edge, avoid pure white backgrounds in images,
  set `color-scheme` where supported [S5124] and test both.
- Images off: the layout must still read; use alt text styled
  and a background colour behind the image.
- Phones: stack columns, enlarge tap targets, hide nothing that is
  essential (hidden content is not reliably supported).
- Animated GIF: first frame must carry the message; some clients
  show only the first frame.
- Test: the client sends a real message to a Gmail and an Outlook
  account, a phone and a web client; we send none [judgment].

## Right to left

- Set `dir="rtl"` and `lang="ar"` on the body or table, align text
  right, mirror the order of columns and the image side.
- Mixed text: wrap Latin names and numbers so the bidi order is right
  (`arabic-type.md`).
- A bilingual email: two blocks, English then Arabic or by audience
  preference; never mixed lines. Subject lines in each language
  separately, written by the Copywriter.

## Choosing

- Promotion of a few products: one hero image, one headline, three
  items, one button. Not a magazine layout.
- Newsletter with articles: a table of contents at the top, a card per
  item, one button per item.
- Transactional (receipt, booking): text-first, brand light, no
  image-only content; the data must be selectable.
- A template platform's blocks vs custom HTML: the platform's blocks
  when the team edits it weekly; custom HTML for a one-off with a
  strong layout. Not custom for something edited by non-technical
  staff.

## Checks

- Trap: an image-only email, or a design that works only with images
  on; test with images blocked and in dark mode.
- Read `scripts/asset-spec-check.mjs` for the size and weight limits.
- Size of HTML under the limit, alt text on every image, a plain-text
  part, working unsubscribe, links tagged (`../../../measurement/SKILL.md`),
  test sends done, the preheader read in an inbox list view.
