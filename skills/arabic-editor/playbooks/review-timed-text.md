# Review Arabic timed text (subtitle files)

## Trigger

A subtitle or caption file with Arabic (SRT, WebVTT, TTML or IMSC) is
ready to ship or to be burned in. For a title or price card, and for
the worked reading-speed arithmetic, open the
[lettering playbook](review-lettering-and-subtitles-in-motion.md).

## Limits (Netflix Arabic guide, read 2026-12-14) [S32200]

- Reading speed: adult programmes up to 20 characters per second;
  children's programmes up to 17. For the deaf and hard of hearing
  (SDH): 23 adult, 20 children's. Count spaces [judgment].
- These are streaming limits; a phone-first social film is at most 17
  a second, aim at 14.
- Line length: 42 characters per line. Two lines at most; avoid one
  word alone on the second line; bottom-heavy pyramid preferred.
- Do not break a line inside: verb and subject, preposition and its
  noun, noun and its genitive, number and counted noun, particle of
  address and the one addressed, exception particle and the excepted.
- No italics in Arabic. No dialect words: Modern Standard Arabic only
  (Netflix names a few it refuses). No space before comma, question
  or exclamation mark; never `?!` or `!?`.
- A sentence split over two subtitles: no ellipsis or dash at the
  join. An ellipsis marks a pause of 2 seconds or more or a cut-off.
- Percent is spelled out; numbers 1 to 10 in words with the right
  agreement, above 10 as digits; thousands with a comma, no comma in
  a year; decimals keep the 0 (`0.5`); ordinals 1 to 9 in words, 10
  and above as digits with kashida (`الـ21`).

Netflix's figures are one platform's rule, not a law. For any other
broadcaster use that broadcaster's own guide.

## Numbers in mixed lines (Unicode bidi, rule W2) [S32201]

The algorithm treats digits as two classes. A European number (EN)
that follows Arabic letters (class AL) is changed to an Arabic number
(AN) by rule W2; one that follows Latin letters is not. Both
display left to right, but a separator or sign beside them behaves
differently: `AN CS AN` stays one number, while `EN ET` and `ET EN`
stay together as a measure (`%`, `$`). A line that starts with a Latin
word and holds Arabic gets a left-to-right base direction, so its
final full stop lands at the wrong end. Test every line that mixes
Latin and Arabic by looking at the rendered result, never by the
text: see [mixed lines](../frameworks/mixed-direction-lines.md).

## Right to left in each format

1. **SRT**: no direction field exists. The base direction of each
   line comes from its first strong character; steer it with a mark
   at the line start (U+200F for right to left). [judgment: SRT has
   no direction rule to cite]
2. **WebVTT**: the base direction of each line is its first strong
   character (the CSS `plaintext` rule). A line that opens with a
   Latin name takes the wrong direction: start it with U+200F, or
   U+200E to force left to right (`&lrm;` is the escape for the
   latter). An embedded run of the other direction needs the paired
   bidi control characters, not a single mark [S32202].
3. **TTML and IMSC**: set `tts:direction="rtl"` (initial value is
   `ltr`) on the `p` or `span`; `tts:unicodeBidi` takes `normal`,
   `embed` or `bidiOverride` and sets an embedding, override or
   isolate. A region's direction decides how its text aligns
   [S32203]. A file that omits `tts:direction` renders as left to
   right: finding.

## Steps

1. Take each event with in-time, out-time and text. Done when every
   event is a row.
2. Compute characters per second per event; mark those over the
   limit for the audience (adult, children's, SDH). Done when each
   row has a figure.
3. Check line length and breaks against the list above. Done when
   each two-line event is ticked.
   Where the article "ال" stands before a quotation mark or bracket,
   apply [punctuation rule 5a](../frameworks/punctuation-and-marks.md)
   (kashida on the article, article outside the marks), and say
   which rule you applied. Done when no article stands bare before a
   mark.
4. Check every mixed line: base direction, number class, final
   punctuation. Done when each is read in the rendered view.
5. Check that the format carries its direction (rule per format).
6. Write findings in the
   [severity ranking](../frameworks/severity-ranking.md).

## Worked case

Event, 2.0 seconds: `سيبدأ العرض في تمام الساعة 7 مساءً` is 34
characters with spaces: 17 per second. Adult: passes. Children's:
at the limit; passes. SDH children's: passes. The same event at 1.6
seconds is 21.25: over the adult, children's and SDH children's limits
(under the SDH adult 23); ask for 1.7 seconds or more for adults, or a
shorter line (`يبدأ العرض في السابعة مساءً`: 27 characters, 16.9).

## Failure modes

- Reading speed counted without spaces: understates the load.
- Digits left as `7` where the guide wants words: check the range.
- Direction mark placed after the first word, not before it.
