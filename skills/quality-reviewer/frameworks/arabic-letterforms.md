# Arabic letterforms: what the reviewer checks in drawn Arabic

Read when Arabic is drawn, not typed: a logo, a sign, a pack, a title
card, a generated shot with lettering. The words themselves go to the
machine Arabic check and the reader panel
(`docs/standards/automated-review.md`); this file is the eye's pass
on the letters and the sheet. The work is judged as "drawn letterforms
in the manner of" a style; no maker's hand is named. Verified:
2026-12-11.

## Order of the pass

1. **The string.** The word on the sheet equals the approved string,
   letter for letter. Read the brief's string, then the sheet's. A
   changed letter is a stop on words, owner the copywriter, one
   change: make the sheet's string equal the approved one. Never
   write a new line.
2. **Direction and joining.** The word runs right to left; the first
   letter is at the right edge. Letters that join are joined, in the
   right form for their place (initial, middle, final, alone). A
   word set left to right, or with letters in reverse order, is
   critical, and so is a letter that should join and stands alone.
3. **Dots, hamza and the closed ta.** Count the dots and where they
   sit: they tell one letter from another (a base letter with one dot
   below, two above or three above are three different letters). A
   word ending in a plain ha in place of a closed ta (ة, with two
   dots above, the usual end of a feminine word) is a spelling
   fault: the example قهوه for قهوة is such a case. Missing or
   misplaced dots are critical on a pack, a sign or a title.
4. **Diacritics.** Absent unless the brief shows them; added marks
   that change the vowels are a fault of words.
5. **Numerals.** One style across the piece (Arabic-Indic or Western
   digits) as the brand sheet says; a phone number matches the approved
   sheet ([contact points](../playbooks/check-contact-points.md)).

## Drawn beside Latin

Arabic and Latin share a lockup only when drawn as one family
[judgment, from the library's own studies]:
- **Size**: the Arabic body (the height of the toothed letters between
  baseline and tops of the joined letters) sits at 1.0 to 1.2 times
  the Latin x-height. Under 1.0 the Arabic reads small; over 1.2 it
  shouts.
- **Baseline**: Latin baseline and Arabic joining line sit within 3
  per cent of the Latin cap height of each other. 9 per cent apart
  is a stop: the eye sees two logos.
- **Ascenders and descenders**: Arabic stems and tails run further
  than Latin ones, so lines are aligned by the baseline and the
  body, and the tails are given room, not trimmed to match
  [S46].
- **Weight**: the main stroke of the Arabic within 10 per cent of the
  Latin stem at the same size.
- **Proportion**: the Arabic is drawn at its own width. Stretching it
  to match the width of Latin capitals is level 1 by the library's
  rule ([critique rubric](critique-rubric.md)); the nearest study is
  cited by file.

## Stretching, tatweel and kashida

Extending the joining stroke is a classic Arabic means in headlines,
signs and some marks. It is done between letters that join, once in a
word, and not evenly: even stretching between every letter is a sign
the word was widened to fill a space, and too long a stroke gives an
uneven colour [S46]. A tatweel character (U+0640) has one fixed width
and is simple to insert, which is why it is used to fill a width and
why it is a fault when it is the only way a lockup fits [S46].
- Tatweel or kashida inserted to match Latin width in a logo: stop.
- One stroke extended to carry a swash in a drawn mark: allowed if it
  is drawn, not typed.

## Small sizes

Read every size on the size sheet (`testSheet`: 16, 24, 32, 80 px,
one colour, reversed, blurred), then the real sizes of the job.
- **16 px**: loops (ص ع ف ق م و and the initial ه) must stay open; a
  counter that fills is a fault, with the size and the letter named.
- Teeth of the toothed letters (س ش) must stay separate; touching
  becomes a bar.
- Dots stay visible, separated from the body; a dot that merges is a
  stop on a pack and a fault on a favicon.
- At sign size (2.4 m) read the joins: a thick-thin joint that is
  clean at 16 px can show a step at sign size.
Where only a tool can say, write `not checked: <input>`.

## Generated lettering

Models draw Arabic that looks right and reads wrong: letters out of
order, joins that break, invented dots, mirrored forms. Every
generated word in a picture is critical until the machine check
passes. A viewer's "words on screen readable" is not enough alone.
A reversed word in a shot is a fault of the shot, owner the
generation specialist, with the timecode.

## Failure modes
- Passing Arabic because it "looks like Arabic".
- Taking a founder's or client's "it is fine" as a record.
- Cutting a tail to fit a box.
- Retyping a string and calling it the approved one.

## Read today (2026-12-14)

The W3C layout requirements for Arabic script describe kashida as
extending the joining stroke between joined letters; they say excess
or very long strokes give uneven colour, many strokes close together
look unnatural, and typographers choose particular joins rather than
every join [S15614]. That backs the rule above: one stroke, at a
chosen join, drawn rather than typed, never to match a Latin width.
The same source gives no sizing ratio; the 1.0 to 1.2 body ratio and
the 3 per cent baseline figure stay `[judgment]`.

## Choosing

- Logo or sign lockup: judge the Arabic as drawn with the Latin, by
  the size and baseline figures; why: the eye reads one mark. Not
  for a typed headline, which is judged as type.
- Typed headline too wide: change the size or the line, never add
  tatweel; the one allowed stroke is a drawn swash.
- Generated lettering: critical until the machine check passes; a
  viewer's "readable" is not a clearance.
- Favicon or 16 px use: check loops and dots at that size; a merged
  dot is a stop on a pack and a fault on a favicon.
- Cannot measure joins at sign size: `not checked: sign proof`.

## Traps

- Counting dots on a render that has been scaled and softened: read
  the vector or the full-size export.
- Calling a missing closed-ta dots a style choice: it is spelling.
- Trusting "it looks Arabic" from a reader of another script.
