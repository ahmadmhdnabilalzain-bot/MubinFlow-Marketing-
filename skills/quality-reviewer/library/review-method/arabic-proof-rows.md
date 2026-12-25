# Arabic proofreading rows: what the reviewer reads, in what order

Read when Arabic copy reaches the reviewer for a final read before it
goes out: an advert, a page, a caption file, a post. It sets passes, the
mechanical checks a script can do, the spelling rows that need an eye, and
the diacritics rule. Deep spelling, grammar and term work belongs to the
Arabic editor; this file is the reviewer's own pass and the line at which
a piece is sent to that editor. Verified: 2026-12-14.

Tags: [S#] source; [judgment] pack rule; [run here] executed on this host
(Node, `scripts/arabic-lint.mjs`).

## What was read and run

- Read: the W3C Arabic Layout Requirements, characters, digits and
  punctuation [S7504], re-opened 2026-12-14 at its current edition, the
  Group Draft Note of 2 October 2025 [S21007]; Unicode Standard Annex 9
  on bidirectional text [S7505].
- Run here: `scripts/arabic-lint.mjs` on a line with a wrong letter, a
  space before a mark, a Latin question mark and mixed digits; it listed
  all four by code and position [run here].
- Not run: no spell-checker or Arabic NLP library was installed; spelling
  rows are read by eye. The brief names no Arabic tool and none is
  claimed.

## 1. The passes

Rule: four passes, in this order, each with one question.

1. **Mechanics (script):** read the lint's output; you have no command
   line, so with none, check section 2's list by eye and say so. Done
   when each finding is fixed or marked intended with a reason.
2. **Sense (as speech):** read it at speaking pace. Does it say what the
   brief says, once, with nothing added? Done when the line can be
   paraphrased in English and matches the approved English.
3. **Spelling and grammar (eye, slowly):** the rows in section 3, one pass
   per row family, never all at once.
4. **Display (rendered):** the line as it will show: joined letters,
   order of mixed text, punctuation sides, line breaks. Done when read
   from the rendered file, not the source text.

Trap: proofing from the source document. Direction, joining and line
breaks are made by the renderer; a source that reads right can display a
number or a brand on the wrong side [S7505].

## 2. What the lint finds, and why each matters

- A letter from the extended Arabic-script block (for example U+06CC or
  U+06A9 where the Arabic yeh U+064A or kaf U+0643 belong) looks almost
  right and fails a search, a font check and a copy match
  [S7504]. Generated and pasted text carries it most.
- Pasted presentation forms (U+FB50 to U+FDFF, U+FE70 to U+FEFF) are
  shaped glyphs, not letters; they break search and reshape wrongly
  [judgment].
- Latin comma, semicolon and question mark after Arabic: the Arabic marks
  are U+060C, U+061B and U+061F [S7504].
- Tatweel (U+0640) used to stretch a word to fit a box is a layout fault
  ([letterforms](../../frameworks/arabic-letterforms.md)).
- Mixed digits: Arabic-Indic digits (U+0660 to U+0669) are of bidi class
  AN, Western digits EN, and they order differently inside a line [S7504]
  [S7505]. A piece uses one family, the sheet's choice, in the same
  place all through.
- Direction controls (LRM, RLM, isolates): neutral characters such as
  spaces and punctuation take the direction of what surrounds them
  [S7505]; a mark may be right where a mixed line needs it, and wrong
  where a copy-paste left it.

The lint finds form, never meaning. A clean lint is a precondition.

## 3. Spelling rows the eye owns

Check each family on the whole text before the next.

1. **Hamza seats:** أ, إ, ؤ, ئ, ء. Start of word: أ with fatha or damma
   (أحمد), إ with kasra (إسلام); article and linking alef take no hamza
   (الكتاب). A missing hamza on a place name or a proper noun is a spelling
   fault, in a headline it is a major.
2. **Final taa marbuta and haa:** ة in a noun (مدرسة), ه as a pronoun
   (مدرسته, "his school"). Added a possessive pronoun, the ة becomes ت
   (مدرستها). A ة typed as ه everywhere is a pattern of the writer, not
   a slip: count it.
3. **Alef maqsura and yaa at the end:** ى in على, إلى, حتى, متى, مستشفى,
   مبنى; ي in في, الذي, دبي (the emirate's name is written with ي).
   Confusion here is the commonest mechanical error.
4. **Hamza in the middle and at the end:** مسؤول, شيء, جزء, بطيء are
   frequent errors; check against a dictionary or the client's term base.
5. **Spacing and joiners:** the "و" conjunction attached to the next word,
   "ال" attached, and the "لا" ligature. A detached و is a fault.
6. **Count words:** numbers 3 to 10 take the opposite gender of the counted
   noun and a plural (ثلاث بنات, ثلاثة أولاد, خمسة دراهم); 11 and above
   take a singular noun (أحد عشر درهماً) [judgment]. Currency and number
   lines are critical rows.
7. **Names:** the client's own Arabic spelling of its brand, owner and
   products, taken from the signed sheet. A name is never corrected from
   memory; a place name keeps one form across the set (أبوظبي or
   أبو ظبي, not both).

Depart when: a dialect word is deliberate (the sheet lists it). Check it
against the register rubric, not against standard spelling
([register rubric](gulf-register-rubric.md)).

Trap: correcting what is right. The client's name, a quoted line, a
deliberate dialect spelling and a listed product term are not errors; mark
the line "as the sheet" and leave it.

## 4. Diacritics: when to add them

Diacritics (harakat) are short-vowel marks. Everyday copy is unvoweled;
readers add the vowels. Add a mark only where an unmarked word can be read
two ways that change the meaning, where a name is rare, or where a
learner's or child's text needs it [judgment].

Rules:
- Shadda (ّ) and tanween on a final alef (ً) are the marks most often
  needed in plain copy; a mark with no reason is clutter.
- One style per piece: fully voweled, selectively voweled, or none. A line
  half-voweled with no pattern is a fault.
- Marks must sit on the letter in the rendered text; a mark floating or
  colliding with the next line is a layout fault
  ([letterforms](../../frameworks/arabic-letterforms.md)).
- Religious and quoted text is copied exactly from its source with its
  marks, never retyped.

## 5. When to send it on

Send to the Arabic editor, with the lines marked, when: the same spelling
fault appears in more than five places; a register change is suspected; a
word is in doubt after the dictionary and the sheet; the piece is a
transcreation rather than a translation. State what was done and what was
not.

## 6. Choosing

- **A short line, a caption or a banner:** all four passes by one reader,
  lint first.
- **A page, a long document, a video script:** lint, then two readers on
  different passes (sense, then spelling), then the rendered read.
- **A bulk of 100 or more lines:** lint on all; read a sample by the plan
  ([acceptance sampling](acceptance-sampling.md)); send clustered faults to
  the Arabic editor as one cause.
- **A translated line with no English twin:** add a back-translation
  ([back-translation](back-translation-panel.md)) before the spelling
  pass; spelling right on a wrong meaning is waste.
- Rejected here: using a spell-checker's "no errors" as a pass. A checker
  cannot see register, a wrong but real word, a hamza that happens to be a
  valid word, or a display fault.
