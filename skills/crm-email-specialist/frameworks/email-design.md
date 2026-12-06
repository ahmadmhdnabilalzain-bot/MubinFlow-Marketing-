# Framework: email design constraints

Verified: 2026-12-06

Use when briefing or reviewing the build of `design-deliverable` into
an email. Do not use for web pages; email is a hostile renderer.

## Layout

- Single column, about 600 px wide, readable at 320 px on a phone.
  [judgment] The width is a convention, not a rule from a client.
- Table-based structure for older Outlook; `max-width` works on table
  elements in Outlook 2019 and on non-table elements in Outlook 2003
  [unverified]. Always test.
- HTML under about 102 KB or Gmail clips the message [unverified].
- Primary call to action is a bulletproof button (text, not an image),
  at least 44 px tall. [judgment]
- Body text 16 px or larger; line height about 1.5. [judgment]

## Images and fallback

- Never put the offer only in an image: images are blocked by default
  in some clients. Alt text on every meaningful image; empty alt on
  decoration.
- Keep the first 100 characters of text meaningful; they become the
  preview text on many phones.

## Dark mode

- Dark mode varies by client: none, partial inversion, or full
  inversion; Windows Outlook ignores `prefers-color-scheme` [S7].
- Use transparent PNG logos with a light outline, avoid pure white
  image backgrounds, and test dark renders in Apple Mail, Gmail app and
  Outlook before any send.

## Right-to-left (Arabic)

- Set `dir="rtl"` on the document element and a `lang="ar"`; use
  `dir="auto"` or `bdi` for mixed or unknown text [S8].
- Support for the `dir` attribute in email is high, but Gmail can
  apply right-to-left to the whole message if any text is Arabic, and
  Outlook on Windows misbehaves on links [unverified]. Therefore build
  separate Arabic and English versions, not mixed paragraphs, and test.
- Mirror layout: image left, text right, button aligned right. Keep
  Latin numerals in prices and dates consistent with the client style.
- Use a font with Arabic support and web-safe fallbacks (for example
  Tahoma, Arial); custom fonts fall back often. [judgment]

## Accessibility

- Text contrast at least 4.5:1 (WCAG 2.2 success criterion 1.4.3).
  [judgment on application to email]
- Real headings or bold lines, descriptive link text (not "click
  here"), no information carried by colour alone.

## Failure modes

- Pretty image-only email: scores low on blocked-image clients and
  hides the offer from screen readers.
- Untested Arabic: bullets and punctuation jump to the wrong side.
