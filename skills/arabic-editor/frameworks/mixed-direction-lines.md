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

## Web addresses, handles and digits

- **A web address is Latin and western digits only.** Arabic-Indic
  digits inside an address change its characters and break the link:
  "qamar.example/offer25", never with ٢٥. Put the address on its own
  line, last, with no Arabic letter touching it. [S3]
- **A handle with digits** keeps its exact letters and digits as the
  account holds them; check that no Arabic-Indic digit or Arabic
  letter slipped in, and that the digits are not set beside a number
  in the sentence. On its own last line after a break.
- **A mixed hashtag** (Arabic and Latin in one tag) is level 4: all
  Arabic with underscores, or all Latin. [S35]
- **Check by code point**: every character in an address or handle is
  ASCII; if not, it is a finding.
- **Severity**: an Arabic-Indic digit inside a URL (for example
  "qamar.example/offer٢٥") is level 3: the link goes to a page that
  does not exist, or to none. Method: scan each URL for any code
  point above U+007F; one hit is the finding, fix to ASCII.

## A percent sign at a line end

A percent sign is a neutral that takes its direction from its
surroundings, so "خصم 25%" ending a line can show as "%25" or lose
its place after a wrap. Rules:
- Keep the figure and sign mid-line: "خصم 25% على الباقة".
- Where the line must end on it, write the sign out in Arabic ("25 في
  المئة") or add an [LRM] after it, and state it in the finding.
- With Arabic-Indic digits use the Arabic percent sign "٪"; with
  western digits use "%". Never mix.
- Level 4 on a printed or fixed layout where a reader can misread the
  figure; level 3 where the misreading changes a price or an offer.

## Bilingual button pairs

- **Two labels, two elements.** An Arabic label and an English label
  are two strings in the page, each carried by its own element with its
  own `lang` ("ar-AE" and "en"), never one string holding both. A
  designer picks which shows; the copy file lists them as two rows.
  [S5][S8]
- A label such as "احجز الآن / Book now" in one string is level 4: the
  order flips on right-to-left pages. Split it into two rows.
- Each label is checked on its own: Arabic by the sheet, English by
  the English review. The two must mean the same (equivalence
  playbook).

## When a manager asks to change a signed sheet

A manager asks for something the sheet bars (Arabic-Indic digits
because they "look more Arabic", or a Latin name first). The sheet is
the rule: the editor does not apply the change and does not argue it
line by line. The finding states "the sheet says western digits"; a
change of the sheet goes to the account manager as a sheet change,
signed by the client, and applies to every piece after. Until then the
piece follows the sheet. The same holds for "the CMS strips nothing"
as a reason to store embedding or isolate controls: the schema
refuses them, so the copy carries only [LRM] or [ALM], and the layout
carries `dir`, `bdi` and `lang`. [S39]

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
