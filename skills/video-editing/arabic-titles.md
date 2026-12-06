# Arabic and bilingual titles

Read when any title holds Arabic, or Arabic and Latin on one line or
one screen. Caption wording and subtitle files are in video-production
captions.md. Output: rows of the title sheet
([artifacts-look-and-titles.md](artifacts-look-and-titles.md)). An agent
can look at a frame to see that text is present and where, but cannot
judge whether Arabic is shaped correctly: a person who reads Arabic
confirms every Arabic row (`person to confirm`).

## What the text standards say

- Arabic script is joined and written right to left; layout needs for
  it, including numerals, are set out by the W3C. [S26]
- Mixed right-to-left and left-to-right text is ordered by the
  Unicode bidirectional algorithm, and its isolate controls let a
  short run of one direction sit inside the other without disturbing
  the order. [S25]
- Drive a renderer with text direction set explicitly per line, not
  guessed from the first character. Done when each title row names
  `direction: rtl` or `ltr`.

## Rules for Arabic titles

1. Right-to-left: the block aligns to the right edge, reading starts
   at the right, an animation enters from the right and leaves to the
   left. Mirror a left-to-right layout; do not just translate text
   inside it.
2. Use a font family with both Arabic and Latin glyphs, or a pair
   designed to match in weight and x-height. Done when a test line with
   both scripts shows no weight jump.
3. Set Arabic one step larger than Latin of the same line, about 10 to
   15 per cent, since it reads smaller at the same size. [judgment]
4. Line height 1.3 to 1.5 times the size, because marks sit above and
   below the line. Do not clip descenders in a tight box.
5. Never add letter-spacing to Arabic: it breaks the joins. Never
   animate Arabic letter by letter or by character; animate by word
   or by line so letters stay connected.
6. No italic and no faux-bold on Arabic; use the font's real weights.
7. Keep diacritics (tashkeel) only where they remove ambiguity, such as
   a name that can be read two ways; give them space and size.
8. Long Arabic lines break at word boundaries; do not break inside a
   word and do not justify with stretched joins.
9. Numerals: Western (0 to 9) and Eastern Arabic-Indic digits both
   appear in the Gulf. Follow the client's existing material and keep
   one family within a video. [judgment] Phone numbers and prices in
   Western digits are the safe default for readability.
10. Currency: put "AED" or "د.إ" in the same direction and spacing
    as the client's price lists; test the line in both orders.

## Mixed Arabic and Latin lines

- A Latin brand name, number or product code inside an Arabic line is
  an isolated left-to-right run; the line order stays right to left.
  Example: `اشترِ Rimal Roastery اليوم` ("Buy Rimal Roastery today").
- Punctuation sits wrong when the direction is guessed: a full stop
  at the end of an Arabic sentence belongs on the left end of the
  line. A person checks every mixed line on a frame
  (`person to confirm`). [S25]
- A phone number, date or percentage inside Arabic keeps its digits
  left to right: `٥٠٪` or `50%` stays in reading order.
- Use direction isolates (or separate text boxes) around each run
  instead of adding spaces or reversing the string by hand.
- If a renderer cannot shape Arabic (letters appear separated and
  reversed), stop and report; do not hand-reverse letters.

## Bilingual titles

One layout rule for every bilingual card: two blocks stacked, the
Arabic block above the Latin block, each block aligned to the edge its
direction starts from (Arabic right, Latin left), both on the same
box. [judgment]

- Same style, same weight, same duration for both blocks; a 4.0
  second card in and out together.
- Read-only text in two languages shares one in and out, held for the
  longer of the two reading times plus 0.5 s (reading time:
  rhythm-by-format.md); a name card keeps its fixed duration.
  [judgment]
- Keep the same message, not necessarily a literal translation; a
  person fluent in both checks that no claim differs.
- At most 4 lines on one screen.

## Example

The name card for Rimal Roastery, as in the title sheet:
```
ليلى الراشد        (Arabic, 55 px, bold, right)
المؤسِّسة          (Arabic, 41 px, regular, right)
Layla Al Rashid    (Latin, 48 px, bold, left)
Founder            (Latin, 36 px, regular, left)
```
(Gloss: Layla Al Rashid; the founder.) Four lines, one box of 936 by
288 pixels, 4.0 seconds, in 8 frames. Arabic is 14 to 15 per cent
larger than its Latin partner.

## Checks for a person who reads Arabic (`person to confirm`)

- Letters connect with no gaps; no reversed order.
- Names spelled as the person writes them.
- Punctuation and brackets on the correct side.
- Digits match the client's convention.
- No text clipped by the safe zone or covered by captions.

## Failure modes

- Text pasted from a source that stores letters in presentation
  forms or reversed: re-enter from the approved copy.
- Latin tracking applied to an Arabic line.
- A single bidi guess for a line holding a brand name and a number.
- Arabic and Latin from two unrelated fonts: baselines differ.
