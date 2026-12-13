# Colour across themes and modes: brand, semantic, status, forced

Use when dark mode, Windows high contrast or colour-blind staff break
a screen, or before any status badge, error text or chart ships.
Build the ramps first: [colour tokens](colour-tokens-oklch.md).

Decision rule: pages use semantic tokens (danger, success, text,
surface). Each mode re-picks the semantic token. The brand colour is
an input, never what a page reads, and its hue never moves.

Verified: 2026-12-13

## Semantic against brand

1. Brand colours belong to the logo, large fills and display type.
   Give `danger`, `success`, `warning` and `info` their own ramps; a
   brand red that is also the error red fails when the brand changes.
   [judgment]
2. For each semantic token, two values at least: light and dark. A
   pair is checked where it is used: text 4.5 to 1, large text 3 to 1
   (WCAG 1.4.3), icons, borders and control edges 3 to 1 against the
   neighbouring colour (1.4.11). [S10][S255]
3. Fix a failing pair by moving lightness; if the brand red cannot
   pass on dark, the dark `danger` is a lighter step of the same hue.

## Status and error colours

- Colour is never the only signal: add an icon, a word or a pattern
  (WCAG 1.4.1). [S254] A red field with no message fails; "Paid" with a
  tick and "Overdue" with a cross passes for every viewer.
- Do not pair green and red on hue alone: let the two differ clearly in
  lightness too, then check the pair [judgment].
- Look at the page through the emulator: in Chrome DevTools' Rendering
  tab, Emulate vision deficiencies offers blurred vision, reduced
  contrast, protanopia and deuteranopia among others. [S267] It is a
  simulation, not a test with people; write that in the `qa-report`.
- Error text sits next to its field, names the fix, and keeps 4.5 to 1
  on the field's own background in both themes.

## Forced colours and high contrast

- `@media (forced-colors: active)` is true when the browser enforces a
  limited palette, Windows High Contrast being one case; the browser
  supplies the palette through CSS system colour keywords. [S252]
- Shadows do not survive: MDN's own example replaces a `box-shadow`
  with a border in this mode. [S252] So every button, field, badge and
  card edge carries a real border or outline, and icons use
  `currentColor`. [judgment]
- `forced-color-adjust: none` keeps an element's own colours; MDN lists
  it as not Baseline. [S253] Use it only on an element that must keep
  its colours (a colour swatch), and give it a pair that still contrasts.
- `prefers-contrast` reports a request for more or less contrast and is
  Baseline since May 2022. [S265] Treat it as a second, lighter hook:
  raise border and text contrast under `more`.
- Test both in DevTools: Rendering tab, Emulate CSS media feature
  `forced-colors: active` and `prefers-contrast`. [S268] Done when
  each theme and both modes are screenshotted, in both languages, and
  no control loses its edge or its label.

## Failure modes

- Dark theme made by inverting: error red glows or vanishes. Re-pick.
- Focus ring drawn with `box-shadow`: invisible in forced colours. Use
  `outline`.
- A status pair checked on white only. Check on each surface it meets.
- Claiming "accessible" from a scan: say what was looked at and what
  was simulated.
