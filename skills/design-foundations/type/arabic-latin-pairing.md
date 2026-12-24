# Pairing Arabic with Latin

Use when a page, deck or mark carries Arabic and English together, or
when Arabic looks too small, too heavy or too tall beside Latin.

Map: the method from "Method"; the code from "Stack"; faults from
"Traps"; ready pairs in [tested pairings](../fonts/pairings-tested.md).

Verified: 2026-12-13

## Method

1. Choose the Arabic face first. Fewer Arabic faces are good, so it sets
   the pair. Read the catalogue by use: [Arabic sans](
   ../fonts/catalogue-arabic-sans.md), [Arabic display](
   ../fonts/catalogue-arabic-display-serif.md).
2. Choose a Latin face of the same construction (geometric with Kufi,
   humanist with Naskh, serif with Naskh or Ruqaa), the same contrast
   and a similar weight range. [judgment]
3. Match the size. Arabic has no x-height line, so use the alef: scale
   the Arabic face so its alef equals the Latin cap height.
   `size-adjust` = Latin cap ink ÷ Arabic alef ink [S14]. Example:
   Inter cap 0.73 ÷ Cairo alef 0.72 = 101.5 per cent. The pairing table
   gives the number for each pair, measured from the font files [S3].
4. Match weight by looking, then by number: Arabic at 400 often reads
   lighter than Latin at 400 at small sizes; try +100 on the Arabic.
   [judgment]
5. Set one `line-height` for the block, tall enough for Arabic (see
   [measure and leading](measure-leading-tracking.md)). Never mix two
   line-heights in one line.
6. Check digits and punctuation: pick one digit set, and Arabic comma
   (،) and question mark (؟) in Arabic runs.
7. Test the real strings at 14, 16, 24 and 48 px on 360 px and 1440 px.

Decision rule: when Latin is the brand and Arabic the translation, scale
the Arabic up to the alef-to-cap match and no more. When both are
equal, give Arabic +5 to +10 per cent over the match. [judgment]

## Stack

Restrict each face to its script with `unicode-range`, so the Arabic
face never supplies the Latin letters [S27]. Observed: with an Arabic
face listed first, its own Latin glyphs replaced the Latin font's (Reem
Kufi, built and run). Built and run in Chromium, console clean:

```css
@font-face { font-family: "Brand"; src: url(inter.woff2) format("woff2");
  font-weight: 100 900; font-display: swap; }
@font-face { font-family: "Brand"; src: url(cairo.woff2) format("woff2");
  font-weight: 200 1000; font-display: swap; size-adjust: 101.5%;
  unicode-range: U+0600-06FF, U+0750-077F, U+FB50-FDFF, U+FE70-FEFF; }
body { font-family: "Brand", system-ui, sans-serif; }
[lang="ar"] { line-height: 1.8; letter-spacing: 0; }
```

One family name with two faces and ranges: the browser picks per
character. Both faces loaded (`document.fonts` status `loaded`).

`font-size-adjust: from-font` is a second route: it keeps the first
face's x-height across fallbacks [S19]. `CSS.supports` returned true in
Chromium and Inter computed 0.5356. Use it for fallbacks, and
`size-adjust` for a chosen Arabic face. [judgment]

## Traps

- Arabic face first in the stack: its Latin letters appear (observed).
- `size-adjust` applied to the Latin face to shrink it: it shrinks the
  layout. Adjust the Arabic face only.
- Latin tracking rule reaching Arabic: reset to 0 on `[lang=ar]`.
- `text-transform: uppercase` on a bilingual label: Arabic ignores it;
  the Latin half shouts.
- Bidi: wrap a Latin brand name inside Arabic text in `<bdi>` or a
  `dir="ltr"` span so punctuation does not jump [S58]. Set `dir` on the
  `html` element, never by CSS [S59].
- A single font with both scripts (Rubik, Cairo, Noto): fine for UI, but
  the Latin half is often the weaker one. Compare before accepting.

## Read again (2026-12-14)

`font-size-adjust` is baseline since 2024 and accepts `from-font`
or a named metric such as `ex-height` or `cap-height` with a number or
`from-font` [S16008]. For a bilingual block, `size-adjust` on the Arabic
@font-face (as above) fixes the pair; `font-size-adjust` keeps
the first face's size across fallbacks. Do not use both on one face.

## Choosing

- Which webfonts: own work and sites with no brand font use Inter and
  IBM Plex Sans Arabic, never a system face as the design face (it is
  only the fallback); a client brand keeps its own pair. A pair adds weight;
  budget it. [judgment]
- One family with both scripts or two: one family (Cairo, Noto, Rubik)
  for UI and tools; two matched families for brand work, where the
  Latin half should be the brand's own.
- Arabic scale: match alef to cap height for translations; add 5 to 10
  per cent when both languages are equal; check at 14 px, where Arabic
  loses most.
- Weight: try +100 on the Arabic; keep both within one stack so a
  weight token means one thing in both scripts.
- Which leads: the language of the audience on the page leads in size
  and position; the other follows at the same level, not smaller by
  habit.

Traps: Arabic first in the stack; shrinking the Latin face with
`size-adjust`; mixed line heights in one line; a Latin brand name
inside Arabic text without `bdi`.
