# Playbook: bilingual and right-to-left pages

Verified: 2026-12-06

**Trigger**: a spec asks for Arabic, an Arabic version breaks, or a
store has "a partial Arabic version" (Rimal Roastery).
**Inputs**: approved Arabic copy from the copywriter (never machine
translate and publish), brand fonts from the graphic-designer,
`landing-page-spec`.
**Output**: Arabic and English versions with matching tracking, in the
`landing-page-build` and checked in the `qa-report`.

## Steps

1. **Choose the URL model.** Separate URLs per language
   (`/ar/` folder or subdomain); not a toggle that changes text on one
   URL, because search engines and ads need a page per language.
   Done when each language has its own URL that returns 200.
2. **Set document language and direction.** `<html lang="ar" dir="rtl">`
   for Arabic, `lang="en" dir="ltr"` for English. `lang` does not set
   direction, so always add `dir`. [S13][S55] Use plain `ar` and `en`;
   Google does not read `lang` to detect language, and the UAE Design
   System itself uses plain codes. [S51][S12]
3. **Write the CSS with logical properties** from the start:
   `margin-inline-start`, `padding-inline`, `inset-inline-end`,
   `text-align: start`. [S49] Never switch direction with CSS; put
   `dir` in the HTML. [S13] Done when removing every `left` and
   `right` rule from the stylesheet changes nothing for English.
4. **Mirror what has direction.** Mirror arrows, carets, back and next
   icons and progress bars; do not mirror clocks, magnifying glasses,
   check marks, play buttons or logos. [S48]
5. **Isolate mixed text.** Wrap phone numbers, URLs, brand names and
   user-entered text in `<bdi>` or set `dir="auto"` so punctuation does
   not jump. [S50][S14] Do not swap parentheses by hand; they mirror.
   [S14] Set `dir="auto"` on form fields where users may type either
   language. [S13]
6. **Fonts.** Load an Arabic face with a Latin partner, two weights,
   WOFF2, subset, inside the font budget of the
   [performance budget](../frameworks/performance-budget.md). See
   [media and fonts](../frameworks/media-and-fonts.md).
7. **Numerals.** Choose Western (0 to 9) or Arabic-Indic digits for the
   whole page and keep them consistent; ask the copywriter and client
   which. Which style UAE readers prefer was not confirmed, so follow
   the client's brand and existing materials. [S56][S57] Prices and
   phone numbers: Western digits are safest for copy-paste and
   `tel:` links. [judgment]
8. **hreflang.** Each version lists itself and the other, plus
   `x-default`; links must be reciprocal or are ignored; URLs fully
   qualified; language first, then region (`ar`, `en`, `ar-AE`). [S51]
9. **Forms.** Labels and errors in the page language; placeholders are
   hints. Keep the same field names and hidden fields in both languages
   so the CRM sees one structure; add a `language` field.
10. **Tracking.** Same events and names in both languages; add a
    `page_language` parameter; test each language in preview.
11. **Test layout.** At 320, 375, 768 and 1280 px, in RTL: no
    horizontal scroll, buttons aligned to the reading side, sliders
    and carousels move the right way, sticky bars not overlapping,
    emoji or icons not reversed. Done when every viewport passes by
    eye and with screenshots saved.
12. **Test real copy.** Use the approved Arabic, with tashkeel absent
    or present as supplied, long words, and a product name in Latin
    inside an Arabic sentence.

## Decision points

- **Machine-translated text offered to speed up**: decline; ask the
  copywriter. Mistakes in Arabic harm trust faster than missing Arabic.
- **Dialect**: pages use Modern Standard Arabic unless the creative
  brief calls for Khaleeji; you do not choose.
- **Partial Arabic** (some pages only): link the language switch to
  the equivalent page if it exists; if not, link to the Arabic home
  and tell the account-manager the gap.

## Language switch

Place it where people look (top of the page, on the reading end in
each direction), label it in its own language ("English", "العربية"),
and set `hreflang` and `lang` on the link. It must keep the current
page, not return to the home page. [judgment]

## Failure modes

- Arabic text pasted as an image: unreadable to search and assistive
  tools.
- `text-align: right` hard-coded; flips wrongly in English.
- Form on the Arabic page with English validation messages.
- Phone numbers reversed by the bidirectional algorithm: wrap in
  `<bdi>` or `<span dir="ltr">`. [S14]
- Different consent banner text or missing Arabic banner.

## Effort

Retrofitting RTL to a finished English page: half a day to two days,
depending on how many physical properties it uses. Building bilingual
from the start adds about 20% [judgment].
