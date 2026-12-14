# Arabic fonts on a 360 px phone

Use with the Arabic catalogue files; sizes for body and form text.

Verified: 2026-12-14

Computed from the x-heights and line boxes measured in the catalogue
files (fontTools, 2026-12-13) with the rule below. Not rendered on a device;
a rendered check on a 360 px phone still decides. [judgment]

Rule: a phone body size is the smallest pack-scale step (12, 14, 16, 18,
20, 24, 30, 36) whose x-height reaches 8 CSS px, and never below 16 px
for body. Column `lead`: `set` when the font's own line box is over 1.6
em, so `line-height` must be written (Arabic body 1.7, Latin 1.5); `ok`
when the built-in box is usable.

| family                   |   x  | px | lead |
|--------------------------|------|----|------|
| Amiri                    | 0.42 | 20 | set  |
| Scheherazade New         | 0.40 | 20 | set  |
| Noto Naskh Arabic        | 0.54 | 16 | set  |
| Markazi Text             | 0.36 | 24 | ok   |
| El Messiri               | 0.47 | 18 | ok   |
| Reem Kufi                | 0.42 | 20 | ok   |
| Reem Kufi Fun            | 0.42 | 20 | ok   |
| Lalezar                  | 0.46 | 18 | ok   |
| Rakkas                   | 0.45 | 18 | ok   |
| Aref Ruqaa               | 0.46 | 18 | ok   |
| Katibeh                  | 0.33 | 30 | ok   |
| Jomhuria                 | 0.28 | 30 | ok   |
| Lemonada                 | 0.60 | 16 | set  |
| Vibes                    | 0.48 | 18 | set  |
| Qahiri                   | 0.31 | 30 | ok   |
| Blaka                    | 0.50 | 16 | ok   |
| Cairo                    | 0.50 | 16 | set  |
| Tajawal                  | 0.45 | 18 | ok   |
| Almarai                  | 0.52 | 16 | ok   |
| Noto Sans Arabic         | 0.54 | 16 | set  |
| Noto Kufi Arabic         | 0.54 | 16 | set  |
| IBM Plex Sans Arabic     | 0.51 | 16 | ok   |
| Readex Pro               | 0.53 | 16 | ok   |
| Rubik                    | 0.52 | 16 | ok   |
| Alexandria               | 0.53 | 16 | ok   |
| Fustat                   | 0.50 | 16 | ok   |
| Mada                     | 0.49 | 18 | ok   |
| Zain                     | 0.45 | 18 | set  |
| Kufam                    | 0.54 | 16 | ok   |
| Changa                   | 0.50 | 16 | set  |
| Playpen Sans Arabic      | 0.55 | 16 | set  |
| Baloo Bhaijaan 2         | 0.47 | 18 | set  |

17 of 32 families need more than 16 px for body on a phone.

## Choosing

- Body face by phone size: where two faces suit the register, take the
  one whose body size is 16 or 18 px; a face that needs 24 or 30 px for
  an 8 px x-height (Markazi Text, Katibeh, Jomhuria) is for display,
  not body.
- Set or trust the line box: write `line-height` (1.7 for Arabic body)
  for every face marked `set`; trust the built-in box only for `ok`.
- Table or render: use this table to shortlist, then render the real
  string at 360 px on a handset or emulator before the choice is final.
- Size by language: where Arabic and Latin share a block, size the
  Arabic from this table and match the Latin to it with the alef-to-cap
  rule, not the reverse.

Traps: choosing by the specimen at desktop size; 14 px Arabic body to
fit a design; a face that reaches 8 px x-height only above the
design's largest step.
