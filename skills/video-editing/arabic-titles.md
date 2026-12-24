# Arabic and bilingual titles

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Read when any title holds Arabic, or Arabic and Latin on one line or
one screen. Caption wording and subtitle files are in video-production
captions.md. Output: rows of the title sheet
([artifacts-look-and-titles.md](artifacts-look-and-titles.md)). An agent
can look at a frame to see that text is present and where, but cannot
judge whether Arabic is shaped correctly: the machine Arabic check
(the check runs on your text; steps in
`skills/arabic-editor/playbooks/run-the-arabic-gate.md`)
and the reader panel confirm every Arabic row (`automated check`).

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
3. Size and line height of Arabic against Latin come from one home: the
   creative director's typography framework
   (`creative-director/frameworks/typography-arabic-latin.md`, in the
   creative-director pack), measured per font pair by overlaying
   x-heights. Read the ratio and the Arabic line height from the brand's
   guidelines, write them in the title sheet header, and use the same
   ratio on every title. This pack states no ratio of its own.
4. Do not clip descenders: the box height uses the Arabic line height from
   the guidelines.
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
  line. The machine Arabic check covers every mixed line on a frame
  (`automated check`). [S25]
- A phone number, date or percentage inside Arabic keeps its digits
  left to right: `٥٠٪` or `50%` stays in reading order.
- Use direction isolates (or separate text boxes) around each run
  instead of adding spaces or reversing the string by hand.
- If a renderer cannot shape Arabic (letters appear separated and
  reversed), stop and report; do not hand-reverse letters.

## Bilingual titles: one frame or two files

A frame carries two languages only if all of these hold; otherwise the
piece becomes two files (one per language) or fewer words, never a shorter
hold. [judgment]
1. Each line has at most 7 words, and at most 4 lines are on screen.
2. Reading time: the shared hold is the longer of the two reading times
   plus 0.5 s (formula in rhythm-by-format.md), and that hold fits the
   slot the line has in the cut. Add the holds of every text in the piece;
   if the total, with the end card's minimum, exceeds the length, the
   rule fails.
3. Sizes: no line below the minimums in motion-numbers.md (body 44 px,
   second lines 36 px, on a 1080-wide canvas); the Arabic is sized by the
   ratio from the guidelines (item 3 of the rules above).
4. The box sits inside the destination's safe zone with both blocks
   stacked (below).
5. The piece is silent, or its speech is in one language and the text in
   the other; speech in two languages needs two files.
How the items are counted, so two people get one answer. A word is a
space-separated token of letters. A logo lockup (mark with wordmark)
counts as one word for the cap in item 1 and adds 0.5 s to reading
time; its tagline counts word by word. A web address or a handle counts
as one word for the cap and three words of reading time, since it is
read slowly. A numeral group (9:30, 17:00, AED 450) is no word for the
cap and adds 0.5 s. [judgment] Worked line: "Book now at
mubincafe.example, 9:30-17:00": cap 3 + 1 = 4 words; reading words
3 + 3 = 6, so 1.5 + 0.3 x 6 = 3.3 s, plus 0.5 s for the numerals =
3.8 s. The Arabic twin "احجز الآن عبر mubincafe.example، 9:30-17:00":
cap 4; 1.5 + 0.3 x 6 = 3.3 s, plus 0.5 = 3.8 s. Shared hold = 3.8 +
0.5 = 4.3 s.
When the formula cannot fit the fixed lines into the length, the answer is
two files or fewer words. Do not shorten the hold below the formula, and do
not shrink the type below the minimums.

Layout when the rule passes: two blocks stacked, the Arabic block above the
Latin block, each aligned to the edge its direction starts from (Arabic
right, Latin left), on the same box. Same style and weight; both blocks
share one in and out. A name card keeps its fixed duration. Keep the same
message, not necessarily a literal translation; the back-translation reader of
`reader-panel` checks that no claim differs (checked by automated
readers).

**Language token**: a file that carries two languages takes the token `bi`
in the file name, the code the measurement pack's naming conventions list
for bilingual creative; one-language files take `en` or `ar`
(media-management.md). The leading language (the one in the first block or
on the voice) is recorded in the delivery sheet, not in the name.

## Example

The name card for Rimal Roastery, as in the title sheet:
```
ليلى الرشيد        (Arabic, 51 px, bold, right)
المؤسِّسة          (Arabic, 38 px, regular, right)
Layla Al Rashid    (Latin, 48 px, bold, left)
Founder            (Latin, 36 px, regular, left)
```
(Gloss: Layla Al Rashid; the founder.) Four lines, one box of 936 by
320 pixels, 4.0 seconds, in 8 frames. The Arabic is set at the measured
match of the pair, found by overlaying x-heights.

## Checks for the machine Arabic check and the reader panel (`automated check`)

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

## Shaping, run here (2026-12-14)

FFmpeg's `drawtext` option `text_shaping` (default 1 "if supported") joins
Arabic letters and reverses right-to-left order before drawing; with 0 it
draws the characters exactly as given [S14510]. FFmpeg 6.1.1 here was built
with libharfbuzz, libfribidi, libass and fontconfig. Test: the string
مرحبا بكم in DejaVu Sans at 72 px. With shaping on, the letters joined and
read right to left; with `text_shaping=0` the frame came out unjoined and
in reversed order (the two frames differed, PSNR 12.4 dB). Rules from
the run:
- Never write `text_shaping=0` for Arabic; and check the build with
  `ffmpeg -buildconf` for harfbuzz and fribidi before trusting a title
  render on a new machine.
- A font must hold the Arabic glyphs: only DejaVu Sans of the fonts present
  here did; a Latin brand font will show empty boxes. Pick the Arabic face
  from the brand book or the Arabic editor; check licence for video use.
- Subtitle files (ASS) go through libass, which shapes with the same
  library: prefer them for timed bilingual captions, and `drawtext` for a
  single title card.
- Looking at the frame is `viewer-or-check`; the run above proves the
  setting, not the beauty of the type.

## Choosing

- A one-off title card in a render script: `drawtext` with shaping on and
  a named Arabic font.
- Timed captions in two languages: an ASS or SRT file burned in through
  libass, one line per language.
- Animated title with motion: build in the studio or code path the pack
  names, then check shaping on the first and last frame.
- Mixed Arabic and Latin in one line: direction isolates around each run;
  never pad with spaces to force order.
- A machine with no Arabic font: stop and report; do not substitute a
  Latin face.
