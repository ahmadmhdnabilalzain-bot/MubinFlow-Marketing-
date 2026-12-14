# Latin fonts on a 360 px phone

Use with the Latin catalogue files; sizes for body and form text.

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
| Inter                    | 0.55 | 16 | ok   |
| Manrope                  | 0.54 | 16 | ok   |
| DM Sans                  | 0.53 | 16 | ok   |
| Plus Jakarta Sans        | 0.54 | 16 | ok   |
| Outfit                   | 0.46 | 18 | ok   |
| Poppins                  | 0.54 | 16 | ok   |
| Montserrat               | 0.52 | 16 | ok   |
| Work Sans                | 0.50 | 16 | ok   |
| Figtree                  | 0.50 | 16 | ok   |
| Space Grotesk            | 0.49 | 18 | ok   |
| Sora                     | 0.53 | 16 | ok   |
| Urbanist                 | 0.50 | 16 | ok   |
| Lexend                   | 0.53 | 16 | ok   |
| Public Sans              | 0.52 | 16 | ok   |
| Nunito Sans              | 0.48 | 18 | ok   |
| Source Sans 3            | 0.48 | 18 | ok   |
| Open Sans                | 0.54 | 16 | ok   |
| Roboto                   | 0.53 | 16 | ok   |
| Barlow                   | 0.50 | 16 | ok   |
| Albert Sans              | 0.50 | 16 | ok   |
| Instrument Sans          | 0.51 | 16 | ok   |
| Onest                    | 0.53 | 16 | ok   |
| Bricolage Grotesque      | 0.53 | 16 | ok   |
| Red Hat Display          | 0.50 | 16 | ok   |
| Red Hat Text             | 0.49 | 18 | ok   |
| IBM Plex Sans            | 0.52 | 16 | ok   |
| Be Vietnam Pro           | 0.53 | 16 | ok   |
| Epilogue                 | 0.53 | 16 | ok   |
| Jost                     | 0.46 | 18 | ok   |
| Syne                     | 0.50 | 16 | ok   |
| Playfair Display         | 0.52 | 16 | ok   |
| Cormorant Garamond       | 0.39 | 24 | ok   |
| Fraunces                 | 0.48 | 18 | ok   |
| Lora                     | 0.50 | 16 | ok   |
| Merriweather             | 0.56 | 16 | ok   |
| Source Serif 4           | 0.47 | 18 | ok   |
| EB Garamond              | 0.41 | 20 | ok   |
| DM Serif Display         | 0.48 | 18 | ok   |
| Libre Baskerville        | 0.53 | 16 | ok   |
| Newsreader               | 0.43 | 20 | ok   |
| Instrument Serif         | 0.51 | 16 | ok   |
| Bodoni Moda              | 0.46 | 18 | ok   |
| Crimson Pro              | 0.42 | 20 | ok   |
| Literata                 | 0.51 | 16 | ok   |
| IBM Plex Serif           | 0.51 | 16 | ok   |
| Noto Serif               | 0.54 | 16 | ok   |
| Cinzel                   | 0.60 | 16 | ok   |
| Marcellus                | 0.50 | 16 | ok   |
| Bebas Neue               | 0.70 | 16 | ok   |
| Anton                    | 0.73 | 16 | ok   |
| Oswald                   | 0.58 | 16 | ok   |
| Abril Fatface            | 0.48 | 18 | ok   |
| Unbounded                | 0.57 | 16 | ok   |
| Big Shoulders Display    | 0.60 | 16 | ok   |
| Staatliches              | 0.70 | 16 | ok   |
| Righteous                | 0.53 | 16 | ok   |
| Pacifico                 | 0.47 | 18 | set  |
| Caveat                   | 0.35 | 24 | ok   |
| Dancing Script           | 0.33 | 30 | ok   |
| Great Vibes              | 0.36 | 24 | ok   |
| Yeseva One               | 0.50 | 16 | ok   |
| JetBrains Mono           | 0.55 | 16 | ok   |
| IBM Plex Mono            | 0.52 | 16 | ok   |
| Space Mono               | 0.50 | 16 | ok   |
| DM Mono                  | 0.50 | 16 | ok   |

19 of 65 families need more than 16 px for body on a phone.

## Choosing

- Body face by size: a face that reaches an 8 px x-height at 16 px
  (most sans and many serifs) for body; faces that need 18 px or more
  (Pacifico, Caveat, Dancing Script, Great Vibes) are for display only.
- Condensed display faces (Bebas Neue, Anton, Staatliches) are for
  headings and labels; body in them is a trap whatever the table says.
- Table or render: shortlist here, then render the real copy at 360 px;
  a numeric x-height does not show weight, contrast or colour.
- Pair with Arabic: size the Arabic first from its table, then match
  this face to it ([Arabic and Latin pairing](
  ../type/arabic-latin-pairing.md)).

Traps: a display face used for body because the brand uses it in
the logo; one size for every face; 12 px legal text in a face with a
small x-height.
