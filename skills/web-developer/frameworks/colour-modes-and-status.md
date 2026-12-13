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
   If the brand red is also the buy colour, see "When the brand colour
   is also the danger colour" below.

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

## When the brand colour is also the danger colour

A brand red often means three things at once: the brand, "buy" on the
main button and "danger" in error text. Fixing its contrast on a dark
surface with a neutral text colour hides that. Instead:

1. **Name the collision** in the colour note: a red buy button beside
   red error text teaches the visitor the wrong signal, so a red
   "Pay now" and a red "Card declined" read as the same thing.
2. **Keep two tokens.** An error-text token per mode, picked to meet
   contrast on its own surface, and a separate brand-action token for
   the button. Never one token for both. Thresholds from the WCAG text
   read: 4.5 to 1 for text, 3 to 1 for large text (18 point, or 14
   point bold) [S270]; 3 to 1 for the visual parts of a control and its
   states, against adjacent colours [S255].
3. **Check the focus ring** against both surfaces it meets (the page
   and the control) in both modes: 3 to 1 on each, drawn with
   `outline`, not `box-shadow`. [S255]
4. **Send the colour-pair table with ratios to the brand owner** as the
   decision record (through the account-manager): each pair, mode,
   foreground, background, ratio, pass or fail. The brand owner decides
   if a distinct error hue is wanted; the developer does not choose the
   brand's meaning alone.

Invented case: Oasis Pharmacy's brand red is #C8102E. On a dark surface
(#14161A) error text in it measures 3.1 to 1 and fails 4.5. Fix: dark
error-text token #FF8A8F (8.0 to 1 on that surface), light token
#A30D25 (7.9 to 1 on white); the brand-action token stays #C8102E on
its button. Focus ring #7FB2FF is 8.4 to 1 on the page but only 2.7 to 1
against the red button, so it sits in a 2 px gap on the page surface
instead of touching the button. The pair table (each pair, mode and
ratio) goes to the brand owner, with the note that the red buy button
and the error text now differ in lightness and error text carries an
icon and words. Ratios come from a contrast tool in Chromium, then
the table.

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
