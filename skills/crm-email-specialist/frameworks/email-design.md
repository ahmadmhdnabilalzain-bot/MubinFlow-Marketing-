# Framework: email design constraints

Verified: 2026-12-06

Use when briefing or reviewing the build of `design-deliverable` into
an email. Do not use for web pages; email is a hostile renderer.

## Layout

- Single column, about 600 px wide, readable at 320 px on a phone.
  [judgment] The width is a convention, not a rule from a client.
- Table-based structure for older Outlook; `max-width` works on table
  elements in Outlook 2019 and on non-table elements in Outlook 2003
  [S40]. Always test.
- HTML under about 102 KB or Gmail clips the message [S39].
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
  Outlook on Windows misbehaves on links [S41]. Therefore build
  separate Arabic and English versions, not mixed paragraphs, and test.
- Mirror layout: image left, text right, button aligned right. Keep
  Latin numerals in prices and dates consistent with the client style.
- Use a font with Arabic support and web-safe fallbacks (for example
  Tahoma, Arial); custom fonts fall back often. [judgment]

### Arabic build spec for the operator

- `lang="ar"` and `dir="rtl"` on the document; separate template.
- Arabic font with fallbacks (for example Tahoma then Arial).
- Latin brand names, discount codes and numbers inside the Arabic
  text sit in left-to-right spans (`<bdi>` or `dir="ltr"`); the
  discount code text stays copyable.
- One numeral system in the whole message.
- Unsubscribe in Arabic ("إلغاء الاشتراك"), one step, with the
  one-click header present.
- HTML under 102 KB.
- Seed test on Gmail, Outlook, Apple Mail and a phone set to
  Arabic; read bullets, punctuation and buttons on the right side.
- Reply to a client in Arabic and English: lead with what changed
  and one reason each. Arabic is drafted by the copywriter and
  checked by machine: render test in the client matrix, OCR round
  trip of the rendered image, model reader panel, back-translation,
  and script checks of `dir`, `lang`, numeral system and the font
  fallback. The residual risk (a model reader can miss dialect
  nuance) is written in the hand-off note. No person is waited for.

## Accessibility

- Text contrast at least 4.5:1 (WCAG 2.2 success criterion 1.4.3).
  [S67][judgment on application to email]
- Real headings or bold lines, descriptive link text (not "click
  here"), no information carried by colour alone.

## Seed-test pass criteria

Before release the client's operator sends the live build to a seed
list: Gmail, Outlook.com, Yahoo, Apple Mail, and one phone set to
Arabic. Pass [judgment]:
- SPF, DKIM and DMARC show pass and align in the headers of each;
- the message lands in the inbox, not junk or promotions, at Gmail
  and Outlook (record the tab);
- subject, preview text and the first line read as one message;
- every link opens the right page on a phone, UTMs match the taxonomy;
- a token with an empty value shows its fallback, not a blank or `{{`;
- the Arabic version reads right to left with bullets and punctuation
  on the right side, and AED amounts and dates correct;
- dark mode keeps the logo and button readable;
- unsubscribe works in one step and the one-click header is present.
A fail on any line returns the build to the operator with the line
named.

## Arabic build, worked example (Rimal Eid email)

Spec lines for the operator: document `lang="ar"` and `dir="rtl"`;
separate Arabic template, not a translated paragraph in the English
one; Arabic subject and preview text drafted by the copywriter and
passed through the automated checks below, not raw machine
translation; button text "تسوّق الآن" aligned right,
44 px high; Latin numerals in prices ("AED 138"), consistent with the
client's style sheet; Tahoma then Arial as fonts. Seed test: Gmail
app on an Arabic phone and Outlook on Windows, since Outlook can
misplace links. Evidence returned: screenshot of each render and the
header of the Gmail one.

## Failure modes

- Pretty image-only email: scores low on blocked-image clients and
  hides the offer from screen readers.
- Untested Arabic: bullets and punctuation jump to the wrong side.

## Arabic test matrix (no native reader)

Run every row, log the result, and schedule nothing until all pass.

| Client | Check | Tool | Pass rule |
|---|---|---|---|
| Gmail app, Arabic phone | render, bullets | client matrix | right side |
| Outlook, Windows | links, buttons | client matrix | links in place |
| Apple Mail | `dir`, `lang` | header script | `rtl`, `ar` set |
| All | image text | OCR round trip | text read back equal |
| All | meaning | model reader panel | no flag; flags logged |
| All | meaning | back-translation | same offer, date, price |
| All | numerals, font | script check | one system; fallback set |

Residual risk, written in the hand-off note: a model reader can miss
dialect nuance [judgment].
