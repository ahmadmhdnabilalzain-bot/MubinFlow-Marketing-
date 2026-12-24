# Tested Arabic and Latin pairings

Use when a brief asks for a font pair, when Arabic looks wrong beside
the Latin, or when you need the `size-adjust` number for a pair.

Map: how it was tested from "Test"; the pairs from "Pairs"; picking
from "Choosing".

Verified: 2026-12-14

## Test

Each pair was loaded from the repository files [S3] into one Chromium page,
with a Latin line and an Arabic line at 24 px, line-height 1.5 for Latin and
1.7 for Arabic. The console was clean and every face reported `loaded`; frames
ran at 60 fps (16.7 ms). Static families used their Regular file. The Arabic
face carries `size-adjust` = Latin cap ink ÷ Arabic alef ink [S14], measured
from the files; ten families were measured again on 2026-12-14 [S20700]
([read](google-fonts-read.md)). "x match" is Latin x ink ÷ Arabic x ink, shown
to flag pairs where the two rules disagree: trust the alef figure for
headings, and look at both for body. Comments below are judgment from the
screenshot [judgment]. A pair is a start, not a verdict: render the client's
real strings.

## Pairs

Default for our own work and a client with no brand font: Inter (Inter
Display from 20 px) with IBM Plex Sans Arabic. A client brand font is
kept (4lu). The other pairs serve a client brand or a brief that asks.

- **IBM Plex Sans + IBM Plex Sans Arabic** · tech, government-style
  Arabic `size-adjust: 94.3%`; x match 102%. Line box
  1.3 em Latin, 1.5 em Arabic.
  Even colour; Arabic reads a touch lighter. Digits ١٢٣ sit lower.
  Set: Use 400/500; Arabic 500 for small labels under 16 px.
  Watch: Plex Arabic ships no variable file; load two weights only.

- **Inter + Noto Sans Arabic** · SaaS, neutral
  Arabic `size-adjust: 102%`; x match 101.9%. Line box
  1.21 em Latin, 2.112 em Arabic.
  Neutral and sturdy; Arabic slightly heavier at 400.
  Set: Arabic 400 is fine; keep line-height 1.7 in Arabic.
  Watch: Noto Arabic variable is large (346 KB); consider Cairo.

- **DM Sans + Almarai** · clean modern retail
  Arabic `size-adjust: 97.8%`; x match 101.3%. Line box
  1.302 em Latin, 1.116 em Arabic.
  Latin round, Arabic compact and light.
  Set: Arabic 700 for headings; 400 for body.
  Watch: Almarai has no 500; weights jump 400 to 700.

- **Lexend + Readex Pro** · education, health, readable
  Arabic `size-adjust: 94.6%`; x match 100%. Line box
  1.25 em Latin, 1.25 em Arabic.
  Best match in the set: overlapping designers, same colour.
  Set: Same weights both sides; Readex HEXP axis stays at 0.
  Watch: Looks plain for luxury; use for health and learning.

- **Montserrat + Noto Kufi Arabic** · confident, geometric
  Arabic `size-adjust: 92.1%`; x match 96.5%. Line box
  1.219 em Latin, 1.897 em Arabic.
  Wide Latin beside a heavier Kufi Arabic.
  Set: Latin 400, Arabic 400; tracking 0 on both.
  Watch: Long lines tire: keep paragraphs under 3 lines.

- **Playfair Display + El Messiri** · luxury, hospitality
  Arabic `size-adjust: 107.3%`; x match 109.6%. Line box
  1.333 em Latin, 1.563 em Arabic.
  High contrast Latin, warm Arabic; luxury feel.
  Set: Headlines only; Latin 600, Arabic 500 to 600.
  Watch: El Messiri weak at 14 px; body needs a quieter face.

- **Cormorant Garamond + Amiri** · luxury, editorial
  Arabic `size-adjust: 89.9%`; x match 91.9%. Line box
  1.211 em Latin, 1.758 em Arabic.
  Elegant but Latin looks small beside Amiri.
  Set: Raise Latin 8 to 10 per cent or use 24 px and up.
  Watch: Not for UI text; both have small bodies (x under 0.45).

- **Plus Jakarta Sans + Alexandria** · lifestyle, real estate
  Arabic `size-adjust: 90.9%`; x match 100.9%. Line box
  1.26 em Latin, 1.219 em Arabic.
  Smooth match; Alexandria alef is tall.
  Set: Weights 400 to 700; Arabic leading 1.8.
  Watch: Alexandria file is large (1,935 glyphs); subset it.

- **Space Grotesk + Reem Kufi** · tech display
  Arabic `size-adjust: 87.5%`; x match 116.3%. Line box
  1.276 em Latin, 1.5 em Arabic.
  Poor: Reem Kufi is cramped and brings its own Latin.
  Set: Use only as short display, with unicode-range set.
  Watch: Not for body in either script.

- **Source Sans 3 + Mada** · government-style
  Arabic `size-adjust: 105.8%`; x match 98.4%. Line box
  1.424 em Latin, 1.3 em Arabic.
  Calm and even; fits forms and tables.
  Set: Mada inserted extended joins in the test string.
  Watch: Check shaping of every Arabic string before launch.

- **Nunito Sans + Lemonada** · playful, food
  Arabic `size-adjust: 91%`; x match 80.5%. Line box
  1.364 em Latin, 1.998 em Arabic.
  Playful; Lemonada is slanted and soft.
  Set: Short lines, 20 px and up; Latin 400, Arabic 400.
  Watch: Never for formal copy or legal pages.

- **Outfit + Kufam** · bold display
  Arabic `size-adjust: 88.9%`; x match 84.6%. Line box
  1.26 em Latin, 1.3 em Arabic.
  Bold geometry; Kufam looks smaller and lighter.
  Set: Raise Kufam 8 to 10 per cent beyond the match.
  Watch: Display and short copy only.

- **Barlow + Changa** · sport, automotive
  Arabic `size-adjust: 111.1%`; x match 100.2%. Line box
  1.2 em Latin, 1.84 em Arabic.
  Sporty; Changa 400 looks much heavier than Barlow 400.
  Set: Use Changa 300 to 350 beside Barlow 400.
  Watch: Tall Changa line box (1.84 em); set line-height.

- **Instrument Sans + Fustat** · modern editorial
  Arabic `size-adjust: 95.4%`; x match 102%. Line box
  1.22 em Latin, 1.42 em Arabic.
  Modern editorial; both have an even rhythm.
  Set: Weights 400 to 600; Fustat leading 1.7.
  Watch: Fustat is newer; check brand fit and file size.

- **Source Serif 4 + Scheherazade New** · long reading
  Arabic `size-adjust: 95.7%`; x match 117.6%. Line box
  1.371 em Latin, 2.04 em Arabic.
  Reading pair; Scheherazade New is airy and tall.
  Set: Body 18 px, leading 1.7 (Latin) and 1.8 (Arabic).
  Watch: Scheherazade line box 2.04 em; budget the height.

- **Newsreader + Noto Naskh Arabic** · editorial news
  Arabic `size-adjust: 99.9%`; x match 79.5%. Line box
  1 em Latin, 1.703 em Arabic.
  News pair; Naskh is steady beside the serif.
  Set: Body 18 px; Arabic leading 1.8.
  Watch: Noto Naskh has no OS/2 x-height; trust the alef match.

- **Figtree + Tajawal** · friendly UI
  Arabic `size-adjust: 108.5%`; x match 110.1%. Line box
  1.2 em Latin, 1 em Arabic.
  Friendly UI; Tajawal is slightly lighter.
  Set: Latin 400 with Arabic 500 for body.
  Watch: Tajawal static files: load only 400 and 700.

- **Manrope + Cairo** · fintech, UI
  Arabic `size-adjust: 100.4%`; x match 108%. Line box
  1.366 em Latin, 1.874 em Arabic.
  Clean fintech pair; near 1:1 size match.
  Set: Weights 400 to 600 on both sides.
  Watch: Cairo line box 1.87 em; set line-height explicitly.

- **Poppins + Rubik** · shops, apps
  Arabic `size-adjust: 93.9%`; x match 103.8%. Line box
  1.4 em Latin, 1.185 em Arabic.
  Round, retail; Rubik is soft and slightly heavy.
  Set: Poppins 400, Rubik 400; Rubik also carries Latin.
  Watch: Poppins static files add up; load two at most.

- **Bebas Neue + Changa** · poster headlines
  Arabic `size-adjust: 111.1%`; x match 140%. Line box
  1.2 em Latin, 1.84 em Arabic.
  Capitals beside heavy Arabic; poster pairing only.
  Set: Single weight Latin; Changa 500 to 600.
  Watch: No lower case; never for sentences.

- **DM Serif Display + Markazi Text** · premium headline
  Arabic `size-adjust: 128.9%`; x match 132.1%. Line box
  1.371 em Latin, 1.2 em Arabic.
  Heavy premium headline pair.
  Set: Headlines 36 px and up; Markazi 500 to 600.
  Watch: Markazi has a small body; never below 20 px.

- **Public Sans + Noto Sans Arabic** · gov forms
  Arabic `size-adjust: 101.3%`; x match 96.5%. Line box
  1.175 em Latin, 2.112 em Arabic.
  Plain forms pair; exact and neutral.
  Set: Weights 400 to 700; Arabic leading 1.8.
  Watch: Dull for consumer brands; fine for services.

## Choosing

1. Start from the register in [by register](choose-by-register.md).
2. Take the pair, apply the `size-adjust`, then judge on a real
   bilingual line, not a pangram.
3. Where a pair says "display only", use it for headings and give the
   body a quieter pair (Inter with IBM Plex Sans Arabic).
4. A single family for both scripts (Cairo, Rubik, Noto, Readex Pro,
   Alexandria) is a low-risk choice for a client brand's UI; our own
   default stays Inter with IBM Plex Sans Arabic.
5. Never pair two display faces, or a decorative Arabic face with a
   decorative Latin one. One loud, one quiet. [judgment]

Method and traps: [Arabic with Latin](../type/arabic-latin-pairing.md).
