# Lines that mix directions

Read when an Arabic line holds a brand name, a number, brackets, a
hashtag, a handle or a web address, or when a caption must survive
several platforms. The layout of titles and type is for the designer;
this is the text rules the editor checks from the text itself.

## What goes wrong, and why

- The Unicode algorithm orders mixed text by the direction of each
  character; neutral characters (spaces, punctuation) take the
  direction of what surrounds them. [S1]
- Directional isolates keep a short run of one direction from
  disturbing the order outside it; they exist since Unicode 6.3 and
  are the encouraged tool. [S1] In markup the same job is done by the
  dir attribute, the bdi element or CSS `unicode-bidi: isolate`.
  [S3][S13]
- The usual opposite-direction phrases are URLs, formatted numbers,
  phone numbers, addresses, and brand, product and file names. [S3]
- Where the base direction is guessed from the first strong
  character, an Arabic caption that opens with a Latin name or a
  number may be set left to right. [S14]
- Brackets and quotation marks mirror with the direction of the text
  around them. [S6]

## Rules for the text

Apply in order; each ends when the line passes the check beside it.

1. **Start in Arabic.** First word Arabic, not a Latin name, number or
   emoji. Check: the first strong character is Arabic.
2. **Latin name mid-sentence**, in its own run, never the last word of
   a line or caption. Check: an Arabic word follows it.
3. **Prefer the Arabic form** of a name if the sheet gives one.
4. **Numbers beside Arabic words** with spaces on both sides; no
   number touching punctuation at the line end.
5. **Handles, addresses and hashtags** on their own last line after a
   line break. A hashtag is all Arabic with underscores, or all Latin:
   never both scripts in one tag.
6. **Brackets** wrap one run of one direction: "(طازج)" or "(fresh)",
   not "(طازج fresh)".
7. **Phone number** on its own line, or spoken as words in a script.
8. **Marks only when needed**: where a number or name must sit inside
   a line, add a left-to-right mark (U+200E) or an Arabic letter mark
   (U+061C) and state it in the finding. [S1] The product's document
   schema refuses the embedding and isolate characters (U+202A to
   U+202E and U+2066 to U+2069) in stored text, so isolates are the
   designer's markup in the layout (`dir`, `bdi`), not part of the
   copy. [S3][S13]
9. **Page and language**: in web copy the page sets its direction with
   `dir` on the html element, and text inserted at run time takes
   `dir="auto"`. [S4] Each passage each passage in another language has
   its own lang attribute; use `ar` for Standard Arabic, with the
   region AE where the page is for the UAE. [S5][S8][S15][S16]

## Checking without seeing

The agent reads the string, not the screen. Check the code points:
the first strong character, the last strong character before the line
end, each Latin or digit run's neighbours, and whether isolate or
direction marks are present and paired. The rendering of a given
platform is confirmed by the machine render and shaping check; say so in
the finding. [judgment]

## Worked mini-example

Draft: "Rimal Roastery تطلق الاشتراك الشهري (أول شهر 59 درهم)."
Findings: opens with Latin (rule 1; error a reader notices on
platforms that guess direction); bracket holds Arabic and digits, fine;
price is set after "أول شهر" with spaces, fine. Fix: "تطلق رمال
الاشتراك الشهري (أول شهر 59 درهم)." The sheet's Arabic name is used.

## Failure modes

- Fixing a line in the editor's preview and trusting it on every
  platform. Previews differ; one platform's preview proves nothing
  about the next. [judgment]
- Hand-reversing letters or numbers: stop, and report the source of
  the text.
- Invisible marks pasted in and later stripped by a platform.
