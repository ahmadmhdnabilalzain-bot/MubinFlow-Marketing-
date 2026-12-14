# Editor depth questions, unit D34

Questions on the address framework and the deepened files.

### QE1 [factual]
A client form demands a UAE postcode. What goes in the field?
Expected answer: There is no nationwide postcode; use the PO Box number
or 00000 and keep the PO Box in the address. Never a made-up code.
File: `frameworks/uae-address-format.md`

### QE2 [expert]
A delivery brief gives only "PO Box 4411, Sharjah" for a parcel. Finding?
Expected answer: A courier cannot deliver to a box; ask for building,
area, mobile number and a pin. Makani is not on the northern-emirate
list for Sharjah either.
File: `frameworks/uae-address-format.md`

### QE3 [selection]
Printed footer for a Dubai shop: Makani alone or written address?
Expected answer: The written address (name, building, area, PO Box with
its word, emirate, country); add Makani as well. Makani works only in a
map.
File: `frameworks/uae-address-format.md`

### QE4 [expert]
An Arabic address line shows `12345` after the city with no word. Why a
finding?
Expected answer: It can read as a postcode or a building number; keep
"صندوق بريد".
File: `frameworks/uae-address-format.md`

### QE5 [expert]
A handle `@2go_eats` sits mid-line in an Arabic SMS. FSI or LRI, why?
Expected answer: LRI. FSI follows the first strong letter and the handle
opens with a digit, so it may choose wrong.
File: `frameworks/mixed-direction-lines.md`

### QE6 [selection]
Latin run mid-line: control characters or markup?
Expected answer: Markup (`bdi`, `dir`) where a page or email allows;
isolates only for plain-text surfaces. Markup survives editing.
File: `frameworks/mixed-direction-lines.md`

### QE7 [factual]
What does an isolate do to the first-strong rule?
Expected answer: Its content is ignored by it; the isolate acts like one
neutral character.
File: `frameworks/mixed-direction-lines.md`

### QE8 [expert]
A keyword list shows `هدايه العيد` as the visible hashtag. Fix?
Expected answer: Show #هدية_العيد; send the loose spelling to the
search owner as a variant. Two forms are two tags.
File: `frameworks/arabic-keywords-hashtags-handles.md`

### QE9 [selection]
Can the handle hold the Arabic brand?
Expected answer: No; handles take Latin letters, digits, periods and
underscores (third-party summaries, unverified). The Arabic brand goes
in the display name and bio.
File: `frameworks/arabic-keywords-hashtags-handles.md`

### QE10 [expert]
A copy says Al-Azi "song". Problem?
Expected answer: Al-Azi is recited verse in call and response with no
drums; "song" is a wrong meaning. Check the form's name with the client.
File: `frameworks/verse-and-poetry.md`

### QE11 [selection]
A nabati line has no named source and release is tomorrow.
Expected answer: Use the plain fallback line; the verse waits for the
client's reader. An unsourced verse is a claim.
File: `frameworks/verse-and-poetry.md`

### QE12 [factual]
Can a DeepL formality flag be relied on for Arabic?
Expected answer: Not without checking the live languages endpoint's
features; it fails for an unsupported target unless prefer_more or
prefer_less is used.
File: `frameworks/machine-and-translated-arabic.md`

### QE13 [expert]
A Google glossary term fails on "والقهوة". Why?
Expected answer: Glossary matching of the base form misses prefixed
words; test three inflections per term.
File: `frameworks/machine-and-translated-arabic.md`

### QE14 [expert]
Copy says "معفى" for an item the client says is zero-rated.
Expected answer: Wrong meaning (level 2): zero-rated stays taxable at 0
per cent; exempt does not allow input-tax recovery.
File: `frameworks/sector-vocabulary.md`

### QE15 [selection]
Clinic line wants a guarantee of results with a small disclaimer.
Expected answer: Replace with the hedged form and route the claim to the
medical director. A disclaimer does not cure a headline claim.
File: `frameworks/sector-vocabulary.md`

### QE16 [expert]
A rate reads 3.5% monthly in Arabic and 3.5% flat in English. Action?
Expected answer: Blocker; convert both to a yearly figure; write to the
client through the account manager; pick neither reading.
File: `playbooks/review-bilingual-equivalence.md`

### QE17 [selection]
A subtitle runs 21 characters per second on an advert. Cut, split or
extend?
Expected answer: Shorten or extend if the cut allows; split at a clause
if long. Not speed the edit.
File: `playbooks/review-lettering-and-subtitles-in-motion.md`

### QE18 [expert]
An apology line says "our product is completely safe". English says no
reports so far. Level?
Expected answer: Level 2 claim stronger than the English; return to the
English wording.
File: `playbooks/review-crisis-statement.md`

### QE19 [selection]
Author disputes a level 3 finding. Who decides?
Expected answer: The creative director, with both positions in five
lines; the author cannot overrule levels 1 to 3.
File: `playbooks/handle-disagreement-with-author.md`

### QE20 [expert]
Two client documents spell a name differently. What goes in the sheet?
Expected answer: Both as a conflict, the licence form to use until the
client answers; no silent pick.
File: `playbooks/build-arabic-brand-sheet.md`

### QE21 [selection]
One author makes the same hamza fault in four pieces.
Expected answer: A note with two of their lines and a short list;
count again after five pieces.
File: `playbooks/coach-authors-on-recurring-faults.md`

### QE22 [expert]
A voice script has "من AED 350". Fix?
Expected answer: Write words: من ثلاثمئة وخمسين درهماً; digits and codes
are skipped or spelled by a voice.
File: `playbooks/review-voice-script.md`

### QE23 [selection]
The scan has no hit on a property line. Pass?
Expected answer: No; the scan misses word forms and title status; read
the piece after it.
File: `library/g4/review-sector-copy.md`

### QE24 [expert]
Text in a frame differs from its sheet row. Which is the truth?
Expected answer: The frame; the row is a finding for the designer, and
the copy is checked against the approved line.
File: `playbooks/review-titles-and-graphics.md`
