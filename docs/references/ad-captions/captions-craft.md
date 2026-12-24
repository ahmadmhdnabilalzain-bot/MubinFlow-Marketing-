# Playbook: timed captions for a reel or a story

Use when a UAE client's video carries speech and the order asks for
captions, when a caption looks late, crowded or hidden behind the
platform's own buttons, when the sound is too quiet or too loud
against the next video, or when an Arabic caption looks broken. The
captions step of the order is `motion.captions` (see "The order's
option"); this note is how to judge what it made.

## What the step does, in order

1. Hears the voice-over locally (faster-whisper, MIT). Nothing is
   uploaded. The word times come from the sound, never from the script.
2. Groups the words to reading speed (below) and breaks lines.
3. Writes SRT and ASS with pysubs2 (MIT). The ASS holds the style, the
   frame size and the safe margin; the SRT holds the words and times.
4. Sets the sound to the product level in two passes (measure, then
   apply), and measures the result again.
5. Burns the ASS into the film, inside the safe zone.

The step returns the numbers it measured. Read them before the film.

## Reading speed: the numbers

- At most 20 characters a second, 32 characters a line, two lines.
  Source: the Netflix English and Arabic timed-text guides give 42
  characters a line and 20 a second for adult programmes; 32 a line is
  the product's narrowing for a phone held upright (judgement).
- A caption stays up at least 5/6 s and at most 5 s (the guides allow
  7 s; the shorter ceiling is judgement for a feed that moves on).
- Break at a sentence end, at a pause of 0.9 s, or at the line limit.
  Break lines near the middle so both lines are about as long.
- Speech faster than 20 characters a second cannot be fixed by timing
  and must not be hidden: the step lists such captions as reading
  faults. Cut the script, or let the speaker slow down; do not shrink
  the type.

When the standard is wrong: a hook of three or four words at the very
start may stay up for the 5/6 s minimum even when it is read faster
than the speech; never hold a caption into the next speaker's words.

## Safe zones: where the type may sit

- 9:16 (reel, story): keep 14 percent clear at the top, 35 percent at
  the bottom, 6 percent at each side. Source: the margins Meta
  publishes for 9:16 placements, kept as `META_ZONE` in the delivery
  profiles. The captions sit at the bottom edge of that margin.
- 4:5 and 1:1 feed posts: 6 percent at the top and the sides, 14 percent
  at the bottom. No platform publishes these; they are judgement. Check
  them against the platform's own preview before a client sees the
  film.
- A caption laid for one ratio is never burned onto another: the order
  refuses it in words. To change the ratio, make the film in that ratio.
- First check when a caption is hidden: the ratio of the film against
  the ratio asked. Then the platform's buttons, which move.

## Arabic

- The ASS style is Encoding 178 and the font is Noto Sans Arabic Bold,
  shipped in the brand kit; the type is set about 10 percent larger
  than the Latin so the two read as one size.
- Write the words in logical order, as they are spoken. Do not reverse
  them and do not add direction marks: the player applies the
  right-to-left rules, and a reversed string breaks the joins.
- English words inside an Arabic caption keep their own order; check
  the line where a number or a brand name sits beside Arabic words.
- Hand the first Arabic caption of every client to the Arabic editor
  before the film goes out: speech engines make more errors in Arabic
  than in English, and a wrong word on screen is the client's name on
  it. The accuracy of the engine on UAE voices is not measured yet.
- This step captions English and Arabic only. A third language the
  client asked for gets no burned captions from it: report that as a
  gap, never drop the language silently.

## Sound: one level for every film

- The target is -14 LUFS integrated, -1 dBTP. It is the product's
  delivery level (no platform page states a target for a reel or a
  story), the same as the delivery profiles. The measure is the
  ITU-R BS.1770 loudness that EBU R 128 uses.
- Pass one measures. Pass two applies a straight gain when the true
  peak has room for it. A dry voice often has not: its peaks sit only
  13 to 20 dB above its loudness, so reaching -14 LUFS would pass
  -1 dBTP. Then the step applies the gain and a peak limiter, and
  measures again, up to five times. The record says which was used.
- Accept a result within 1 LU of the target and under -1 dBTP (the
  tolerance is judgement). A file that cannot reach it is reported, not
  passed.
- A silent file is refused: there is no loudness to set.
- First check when a film sounds quieter than its neighbours: the
  measured "after" figure in the record, then the music bed, which the
  caption step does not mix.

## Burn-in or caption file

- Burn in when the platform's own captions are off or unstyled (most
  feeds), and for every Arabic film.
- Deliver the SRT beside the film for any platform that takes a caption
  file, for the client's own re-use and for accessibility. A burned
  caption cannot be turned off; say so to the client.
- `burn: false` delivers files and sound only.

## The order's option

`motion.captions` is `{ lang, audio, ratio?, model?, burn? }`.
`audio` is a plain file name of the voice-over kept beside the film.
The order refuses, in words: another language, a path in the file name,
a ratio the film does not have, a model that is not listed, an English
only model for Arabic, a key it does not know. A missing voice-over is
reported in the film record and the film is still delivered.

## Failure modes and what to read first

- Words missing or wrong: the engine and model in the record; a
  larger model is slower and more exact.
- Captions late by a fraction: the voice-over and the film are not the
  same take; check the start of both.
- Two lines of different length, one very short: the break fell near a
  clause; read the text, not the numbers.
- Type too close to the side: the style margins in the ASS against the
  safe zone table above.

## What the client needs to hear

- "The captions come from the sound, not the script, so they match
  what was said." True for this step; say it once.
- "The Arabic editor has checked the Arabic." Only say it when the
  editor agent has done it. No person reads it, so never say one did.
- Never say the engine is accurate for Emirati voices until it has been
  measured on them.
