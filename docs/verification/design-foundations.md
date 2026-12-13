# Verification note: design-foundations

Shared pack, unit W5 (LEDGER 4gw). Neutral record of what was built.

## What was built

- 32 topic files in six folders (type, fonts, space, phone, interface,
  experience), a checker script with tests, 84 sources, 47 eval
  questions (16 at expert depth).
- Font catalogue: 96 families (32 Arabic). Every family's `METADATA.pb`
  and `OFL.txt` were read in the Google Fonts repository on 2026-12-13;
  all are under the SIL Open Font License 1.1. Each font file was
  downloaded and measured with fontTools (x height, cap height, alef,
  line box, glyph count, Arabic digits, tashkeel).
- Code patterns were run in Chromium (Playwright) at 360, 390 and 1440
  px: type scale, fluid clamp, font faces with `unicode-range` and
  `size-adjust`, pairings (22 pairs rendered), layout in RTL, container
  query, safe-area padding, focus, dark mode, reduced motion, text-box
  trim. Console clean and 60 fps in each.

## Coverage map

- Typography: `type/` (5 files).
- Free-font catalogue, licences, pairings, registers: `fonts/` (7).
- Space and layout, RTL: `space/` (5).
- Phone first: `phone/` (4).
- Interface craft: `interface/` (5).
- Experience: `experience/` (4).

## What remains or could not be done

- Real handset values for safe-area insets and the virtual keyboard
  were not measured; desktop Chromium returns zero insets.
- The metric-matched fallback needs a system font; the Linux test
  machine had no Arial, so that face did not load there.
- Safari and Firefox were not run.
- The dirham sign fact rests on two third-party pages.
