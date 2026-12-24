# Playbook: bilingual and right-to-left pages

Decision rule: set `dir` in the HTML, write logical CSS, mirror only
what shows direction, isolate mixed text, then look at carousels,
numbers and forms in RTL at four widths. Never flip a page with a
transform.

Map: steps 1 to 5 for structure and mixed text; step 6 and 7 for type
and numerals; step 11 for carousels and sliders; steps 13 to 15 for
metadata, tables and images; "Arabic type and motion rules" for vowel
marks and animation; Failure modes at the end.

Verified: 2026-12-16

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
   Fields whose value is always left-to-right (email, URL, phone,
   IBAN, card number) take `dir="ltr"` even on an Arabic page, and a
   bare `<bdi>` is not enough around such digits: set `dir="ltr"`
   on it. Free-text fields keep `dir="auto"`. [S46107][judgment]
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
   `x-default` names the page for a visitor whose language matches
   none. Rule: for an Arabic-first site it points to the Arabic URL
   of that page; if a language chooser page exists, it points to the
   chooser. Both language versions list it. [judgment]
9. **Forms.** Labels and errors in the page language; placeholders are
   hints. Keep the same field names and hidden fields in both languages
   so the CRM sees one structure; add a `language` field.
10. **Tracking.** Same events and names in both languages; add a
    `page_language` parameter; test each language in preview.
11. **Test layout.** At 320, 390, 768, 1024, 1440 and 1920 px and a
    phone held sideways, in RTL: no
    horizontal scroll, buttons aligned to the reading side, sliders
    and carousels move the right way, sticky bars not overlapping,
    emoji or icons not reversed. Done when every viewport passes by
    eye and with screenshots saved.
    Scripted sliders: do not hard-code the sign of a scroll offset or
    a `translateX`. In an `rtl` element `scrollLeft` is 0 at the
    rightmost position, the start, and goes negative towards the end.
    [S269] Read the computed `direction`, or use scroll snap and let
    the browser place the start. Done when the Arabic slider starts at
    the right edge and its arrows follow it.
12. **Test real copy.** Use the approved Arabic, with tashkeel absent
    or present as supplied, long words, and a product name in Latin
    inside an Arabic sentence. Check line height (1.6 to 1.8) and leave
    `word-spacing` and `letter-spacing` at their defaults for Arabic.
13. **Translate the metadata.** Title, meta description, Open Graph
    title and description, and every `alt` and `aria-label` are written
    in the page's language by the copywriter, not left in English.
    Done when a view-source of the Arabic page holds no English
    sentence except brand names. [judgment]
14. **Tables, maps and charts.** In an RTL table the first column sits
    at the right edge and headers align to the start; numbers keep
    their digit order. A map, a chart's time axis, a media-player
    control row and a logo do not mirror; put their labels in Arabic.
    [S48][judgment]
15. **Images and people.** Casting, dress, setting and gesture in site
    images follow [tone and imagery](../../uae-market/tone-imagery.md);
    the art director signs, not the developer. [judgment]

## Arabic type and motion rules

Use for any Arabic display line, a kinetic headline or a verse.

1. **Vowel-mark font test.** Full vowel marks (tashkeel: fatha, damma,
   kasra, shadda, sukun, tanween) sit above and below the letters; a
   font without the mark-positioning tables stacks them wrongly or
   draws boxes. Test the exact string in the exact font file, at the
   display size and at 16 px, in Safari and Chrome. Look at: marks
   attached to their letters, a shadda with a kasra placed as the
   font designer meant, no marks colliding with the line above.
   [S241] Fonts differ: some set marks at one height, others vary
   with the base letter. Done when a read-back of the string, letter
   and mark, matches the copy and a screenshot is saved. Never strip
   the marks to make a font pass; change the font.
2. **Choosing an Arabic display face.** Choose by job, not by looks:
   (a) carries full vowel marks as above; (b) has the weights needed,
   two or three; (c) matches the Latin partner in x-height and
   weight, tested in a mixed line; (d) licence allows web use, kept
   on file; (e) a subset with the Arabic ranges and the presentation
   forms the font needs, `font-display: swap` with a metric-matched
   fallback. A calligraphic face for a verse and a plain face for
   body is the usual pair; "drawn letterforms in the manner of" is
   how to describe a style, never a named hand. [judgment]
3. **Line height 1.6 to 1.8 for Arabic text**, 1.4 to 1.6 for a
   mark-free display line [judgment]; Arabic ascenders and descenders
   run further than Latin ones. [S241] Faces to test first for full
   vowel marks: Amiri, Scheherazade New and Noto Naskh Arabic
   [unverified: named from the open-font catalogues; test each file].
   Cairo and Tajawal: test them before using marks [unverified].
   No italics (there is no Arabic
   italic; a slanted face is a fake), no uppercase logic, no bold by
   smearing: load a true weight.
4. **Never letter-spacing, never per-letter animation.** Letters join;
   a gap breaks the word. CSS says a user agent must not put space
   between joined letters of a cursive script, and Arabic stretching
   is done by elongating the joins, unevenly. [S242][S241] Reveal by
   word or line instead: a mask or clip wipe along the reading
   direction, a weight or blur change on the whole word, a pen stroke
   drawn under or behind the verse, a staggered word fade. Done when
   a screenshot mid-animation shows no broken join.
5. **What to tell a client who wants letter-by-letter.** Courteous and
   plain: "In Arabic the letters join, so spacing or moving them one
   by one breaks the word. Here is the same drama done by word, with
   a drawn line under the verse." Show the alternative as a clip; no
   claim that a native reader approved it, only that automated
   shaping and read-back checks passed.
6. **Mirrored icon versus logo.** Mirror what shows direction: arrows,
   carets, back and next, progress, a "forward" chevron. Do not mirror
   a logo or wordmark, a clock, a play button, a check mark or a
   search glass. [S48] The logo arrow stays as supplied; the page's own
   arrow icons mirror. If the logo has a direction mark that reads
   wrongly in Arabic, ask the graphic-designer for an Arabic lock-up;
   never flip the file. Done when the Arabic page shows mirrored UI
   arrows and an unmirrored logo.
7. **Numerals**: one rule for the page, written in the build file:
   Western digits for prices and phones, or Arabic-Indic for editorial
   text if the client's materials use them. [S241] Never mix in one
   block.
8. **Browsers**: for iPad Safari the route is, in order: a real iPad
   the client lends; a cloud real-device service; the WebKit
   engine in the team's own browser tests with the iPad profile, which
   is the engine, not the device. Write which route was used and never
   write "tested on iPad" for the third. Check in Safari on iPad and
   Chrome on Windows at
   eight widths, read the verse back letter for letter, and run the
   automated Arabic check (text hygiene and dialect markers; the
   Arabic editor runs it) (read-back and shaping), logged beside the
   string. No native-reader approval is claimed.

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
