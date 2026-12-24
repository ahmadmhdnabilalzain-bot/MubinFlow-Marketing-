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
   (U+061C) and state it in the finding. [S1] The bar on embedding
   and isolate characters (U+202A to U+202E and U+2066 to U+2069)
   is for stored agency documents only: the document schema refuses
   them there. In client text and client strings, client text may
   carry isolates: an isolate (U+2066 to U+2069) around a Latin handle
   or code is allowed and often right; an embedding (U+202A to U+202E)
   is still not. [S3][S13] See
   "Isolates in client strings" below. One exception: a subtitle file
   (SRT or ASS) made for a video render. A caption line that mixes
   Arabic with Latin words or numbers needs U+202B at the start and
   U+202C at the end of the line, or the renderer takes the base
   direction as left to right and the line shows in the wrong order;
   a bare U+200F did not fix it in the ffmpeg pack's test. [S8808]
   Check the bytes of the file, then the render, not the text editor.
   See the ffmpeg pack's `arabic-captions-libass.md`.
9. **Page and language**: in web copy the page sets its direction with
   `dir` on the html element, and text inserted at run time takes
   `dir="auto"`. [S4] Each passage in another language has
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
surroundings, so "نمو 25%" ending a line can show as "%25" or lose
its place after a wrap. Rules:
- Keep the figure and sign mid-line: "نمو 25% في الطلب".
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
as a reason to put embedding or isolate controls in the agency's own
stored documents: the schema refuses them there, so those documents
carry only [LRM] or [ALM]. In the client's own text and strings the
client's surface decides: isolates may stay, embeddings may not, and
markup carries `dir`, `bdi` and `lang`. [S39]

## Isolates in client strings

Rule 8 draws one line: the schema bar covers the agency's own stored
documents; client text may carry isolates. Two fixes, say which you
chose and why:
- **Isolates in the string**, where the client's surface stores plain
  text and no markup is available (an app string file, an SMS): wrap
  the Latin run in U+2068 and U+2069 (FSI and PDI) or U+2066 and
  U+2069 (LRI and PDI).
- **`bdi` or `dir` in markup**, where the surface is a page or an
  email: `<bdi>@zaytoon_meals</bdi>` or `dir="ltr"` on the run.

Worked example (Zaytoon Meals, fictional app string). The string
"تابعنا على @zaytoon_meals لعروض الأسبوع" shows the handle with its
underscore and "@" displaced on a right-to-left screen when the
handle is mid-line next to digits. Fix A, a native string file that
stores plain text: "تابعنا على ⁨@zaytoon_meals⁩ لعروض الأسبوع" with
U+2068 before and U+2069 after the handle. Fix B, the web banner:
"تابعنا على <bdi>@zaytoon_meals</bdi> لعروض الأسبوع". Chosen: A for
the app, B for the banner; the string spec says which. No embedding
character is used anywhere. Not run here: the render on a device
[unverified here].

## Marks beside a Latin code

U+061F (؟) and U+061B (؛) are Arabic letters for ordering (class AL),
U+060C (،) is a common separator (CS), U+066A (٪) a terminator (ET).
None is "neutral". [S1] [unverified here: a platform's own handling]
1. **Look the class up, do not guess.** The classes are above; the
   check of `scripts/bidi-class.mjs` also runs on your text.
   Done when each mark beside the code has its class on the note.
2. **Build a table per surface** (SMS, WhatsApp, email subject, app
   string, web, PDF): the string, the expected order, what to test.
3. **State the fix per surface**: a direction character (U+200F after
   a code ending a line, or an Arabic letter mark U+061C), the code on
   its own line, or a reword that keeps the mark off the code.
4. **Say what you did not run**: the render on each surface.

Worked example (Hanin Parcels, fictional order SMS):
"هل وصلك الطرد HN-4821؟". Classes: H, N are L; "-" is ES; 4821 is
EN; ؟ is AL. The query sign is strong right-to-left, so in a
right-to-left line it sits after the code, at its left, which is
right; in a viewer that guesses a left-to-right base it can land
beside the code on the wrong side.
| Surface | Expected | Test |
|---|---|---|
| SMS | ؟ left of the code | two handsets, one with a Latin first line |
| WhatsApp | same | send to a test number |
| Email subject | same | webmail and mobile |
| App string | same | string in a right-to-left locale |
| Web | same | `dir="rtl"` page |
| PDF | same | print preview |
Fixes: SMS and app string, reword to "رقم الطرد HN-4821: هل وصلك؟" so
the line ends on an Arabic word, or move the code to its own
line; email subject, the same reword; web, `<bdi>HN-4821</bdi>`.
Not run here: every row.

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

## How the algorithm settles a line (read in the standard today)

Verified: 2026-12-14. [S1]
- Paragraph direction: rules P2 and P3 take the first strong
  character that is not inside an isolate; with none, the base is
  left to right. So an Arabic string starting with a Latin brand is
  a left-to-right paragraph unless the surface sets the direction.
- An isolate has the same effect on the text around it as one neutral
  character, and its content is ignored by that first-strong rule.
  That is why an isolate stops a Latin run from flipping the line.
- FSI (U+2068) isolates its run in the direction of the run's first
  strong character; LRI (U+2066) forces left to right, RLI (U+2067)
  right to left, PDI (U+2069) closes any of them. An unclosed
  isolate runs to the end of the paragraph.
- Brackets are paired by the algorithm (rules BD14 to BD16, N0): a
  pair takes one direction together, so a bracket holding mixed
  directions can pull the pair the wrong way. Keep one run inside.

## Traps found in practice

- **FSI around a handle that starts with a digit or underscore.** It
  has no strong letter at the front, so FSI follows a later letter and
  may choose wrong. Use LRI for handles and codes. [judgment]
- **An unpaired isolate** left by an edit: everything after it is
  held in the run. Count openers against PDI.
- **A copy tool that strips U+2066 to U+2069** (some CMS and SMS
  gateways). Check one live string, not the draft.
- **U+200F at a line end** fixes a trailing neutral in one surface and
  does nothing in another: test where it ships.
- **dir="auto" on a container** takes the first strong letter, the
  same trap as the first-word rule, now in markup.

## Choosing: mark, isolate, markup, reword or split

- Latin run mid-line in plain text (SMS, app string): LRI or FSI
  isolate. Why not a bare mark: a mark fixes one neighbour, an
  isolate fixes the run.
- Latin run in a page or email: `bdi` or `dir` on the run. Why not
  control characters: markup survives editing; invisible characters do
  not.
- Code or handle with leading digit or underscore: LRI, not FSI.
- Line ending on a neutral (percent, query sign, bracket): reword so
  an Arabic word ends the line. Why first: no invisible character to
  lose.
- Two languages in one button or label: two strings. Why not marks:
  the reader's page may flip the pair.
- Subtitle file for a render: U+202B and U+202C as rule 8 says,
  confirmed by render. Why the exception: the renderer ignores
  isolates.
Fits: lines with one or two Latin runs. Does not fit: a table or a
code listing: set it in a left-to-right block of its own.
