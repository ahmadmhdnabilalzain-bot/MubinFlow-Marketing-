# Diacritics: when a few are needed, and where

Verified: 2026-12-14

Read when a name, a word or a voice script could be read two ways, or
when a layout shows vowel marks. Not for full vowelling of any text.

Map: the rule, line 17; where marks belong, 24; vowel, reword or leave,
47; layout notes, 114.

## What the standards say

Vowels and other marks are written as combining marks called tashkil;
in normal writing they are omitted. [S6] Fonts place them differently,
so a mark that sits right in one font collides in another. [S2]

## The rule

Add a mark only when all three hold: the consonants allow two readings,
both readings are real words in this context, and the wrong one changes
the meaning or sounds offensive. [judgment] One mark settles most
cases; use the fewest that remove the doubt.

## Where marks earn their place

1. **Names on their first appearance**: a person's name or a brand
   whose reading is not obvious, and every name in a voice script.
2. **Pairs that differ only in a vowel**: المؤسِّسة (the founder, f.)
   against المؤسَّسة (the institution); محمِّصة (a roaster) against
   محمَّصة (roasted, f.); جَمال (beauty) against جِمال (camels).
3. **Voice scripts**: the voice reads what is written. A mark can fix
   the reading of a name, but its effect on a given voice must be
   tested by transcript read-back; the agent cannot hear it. [judgment]
4. **Children's or learner text**: full marks, when the client asks.

## Where marks do not belong

- A caption or headline with more than three marked words: it looks
  like a primer. Ask why each is there. [judgment]
- Case-ending marks (إعراب) in copy: they signal a lecture, and an
  error in them is worse than none.
- Quranic text. Copy it only from a printed standard text, mark for
  mark, and mark it `[unverified]` for the client's brand owner to
  confirm in writing; never write it from memory, and do not use it
  to sell.

## Vowel it, reword it, or leave it

Marks are separate combining characters, not part of the letter [S40],
and fonts place them differently [S2]. So a mark is the fragile fix:
it can be lost in a layout, a subtitle tool or a search box. Ask in
this order and stop at the first yes [judgment]:

1. **Does the context already settle it?** A reader or a voice that
   sees the whole sentence takes the right word: leave it. Done when
   you can say which words in the line fix the reading.
2. **Is it a name or a brand?** Mark it once, on the first appearance
   and in every voice script, and record the reading in the term base
   with who confirmed it ([names](transliteration-of-names.md)).
3. **Can a different word say it?** If both readings are real, the
   line stands alone (a headline, a lettered title) and the wrong one
   changes the meaning or sounds offensive, reword first: add the word
   that carries the context, or use a clearer synonym. Done when the
   new line needs no mark.
4. **Does rewording change the brand's wording or the brief?** Then
   keep the words and add the one mark.
5. **More than three marked words in a piece?** Reword; the piece
   reads as a primer.

For a voice script the rule is stricter: marks only on names and on a
word that stays ambiguous after rewording, because the effect of a
mark on a given voice is settled by a transcript read-back under the
Arabic gate (4me), never by the editor.

Worked case (Sahaab Skin Clinic, fictional): a lettered title reads
"جمال" alone. Beauty (جَمال) and camels (جِمال) are the two readings,
and nothing in the frame settles it. Fix: "جمال بشرتك" (the beauty of
your skin), with context in the words and no mark. In the voice script
the same line needs none: the sentence settles it; the read-back is
the check.

## Stripping marks from data

Read when a search index, a match key or a name list must ignore
vowel marks. Strip only the named set. [unverified here: a given
platform's own normalisation]
1. **Normalise to NFC first.** Decomposed text splits a letter such as
   آ into alef plus madda; strip before composing and the letter is
   damaged. Done when the list is in NFC.
2. **Strip only the named set:** U+064B to U+0652, and U+0670 only if
   asked. Never the whole combining range: it holds the hamza and
   madda marks (U+0653 to U+0655) that letters such as آ أ إ ؤ ئ
   depend on. Done when the pattern lists those code points, not a
   category.
3. **Compare before and after** on a word list and report every
   letter that changed (the check of `scripts/strip-marks.mjs` runs
   on your text). Done when the changed letters, or "none seen", are
   on the note.
4. **Work the cost of the opt-out.** A reader who opts out of
   stripping keeps exact matching but loses recall for unmarked
   queries; state both and who decides.

Worked example (Mizan Library, fictional search index). The client
asks for "all marks stripped". A pattern over the whole combining
range, run on text stored decomposed, turns آمِن (alef, madda, mim) into
امن: the madda is gone and the search key is another word. The script
run on مُحَمَّد، آمِن، مَسْؤُول gives محمد، آمن، مسؤول with no letter
changed, because it composes to NFC first and strips only the named
set. Finished output: the named set only,
NFC first, a before-and-after list of 3 words, 0 letters changed.
Opt-out: keeping the marked form for exact search costs one extra
field per record. The client decides.

## Layout notes for the designer

Arabic with marks needs a larger line height than Latin, so a box set
for English clips them. [S10] Test the final font with the real line.
A mark that detaches or overlaps the next line is a finding for the
design deliverable, not for the copy.

## Worked mini-example

Script line: "تأسست المحمصة على يد ليلى." If the writer means the
roastery was founded, the passive "تأسست" is right and no mark is
needed. If the line says the founder is "ليلى الرشيد، المؤسِّسة", the
mark on the sin settles founder against institution. A mark on every
word of the line would be the finding.

## Failure modes

- Marks added by a tool to every word, then pasted into a caption.
- A mark placed on the wrong letter: المؤسَّسة typed for المؤسِّسة
  changes the noun. Check the vowel, not only its presence.
- A mark kept in the copy and lost in the layout.

## Marks as characters: ran here 2026-12-14

Checked with the Unicode character database in Python on this machine:

| Mark | Code point | Combining class |
| --- | --- | --- |
| fathatan, dammatan, kasratan | U+064B, U+064C, U+064D | 27, 28, 29 |
| fatha, damma, kasra | U+064E, U+064F, U+0650 | 30, 31, 32 |
| shadda | U+0651 | 33 |
| sukun | U+0652 | 34 |
| superscript alef | U+0670 | 35 |

Consequences, each tested: a letter with shadda and fatha typed in
either order is two different strings, and after normalisation (NFC)
both become the same string with the fatha before the shadda. A
أ typed as alif plus a combining hamza also normalises to the single
letter أ. So a search or a name match must normalise both sides, and a
finding about "the same name does not match" starts with a normalise
test, not with spelling. [S13704] says full marks appear in religious
texts and in children's and learners' books, and a single mark is added
to one word where the meaning is otherwise ambiguous: that is the
pack's rule, and it matches how readers meet marks.

Alif with madda (آ) is one letter. Two alifs in a row (اا) for the same
sound is a typing error, not a variant. [S13704]

## Method for a marks pass

1. List every word that carries a mark, and why it is there.
2. For each, apply the ask-in-order rule above; strike a mark the
   context makes unnecessary.
3. Normalise the string, then compare it with the sheet's form.
4. Check the layout: marks present in the proof, not lost, not
   colliding. The agent reads the file, not the render; say so.
Trap: marks stripped by a CMS that sanitises combining characters, so
the review file and the live page differ. Test one live word.

## Choosing: mark, reword or leave

- Name or brand, first appearance: one mark, recorded in the sheet.
  Why not reword: the name is the brand.
- Headline of two readings, no settling context: reword. Why not mark:
  a mark is lost in a layout, a subtitle tool or a search box.
- Voice script: marks on names only, then a transcript read-back.
  Why not marks everywhere: effect on a voice is tested, not assumed.
- Children's or learner text: full marks only when the client asks.
  Why not by default: the text reads as a primer.
Fits: ambiguous words, names, scripts. Does not fit: quotation of
scripture (copy from a printed standard text, mark for mark, and have
the brand owner confirm in writing).
