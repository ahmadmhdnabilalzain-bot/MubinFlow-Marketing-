# Handing specifications to a developer

Verified: 2026-12-14

## When to use

Use when a design will be built in code: web pages, landing pages,
emails, in-app banners. Static exports for social do not need it.

## What a developer needs

1. Tokens: colour, type and spacing values by name (see tokens file),
   exported as JSON or CSS variables.
2. Layout: grid, breakpoints and container widths. Default breakpoints
   360, 768, 1024 and 1440 px [judgment]; state which layouts are
   designed and which are derived.
3. Components: each with states (default, hover, focus, active,
   disabled, error, loading) and the content rules (character limits,
   wrapping, truncation).
4. Assets: names, formats, sizes and density variants, with `alt`
   text and the licence line (naming and formats files).
5. Right-to-left: a designed Arabic layout, not just the instruction
   "mirror". List what mirrors and what does not (see bilingual
   playbook).
6. Motion: duration (ms), easing (cubic-bezier), trigger, and the
   reduced-motion alternative.
7. Accessibility: focus order, visible focus style, contrast pairs,
   target sizes.
8. Content: real copy in both languages, not placeholders.

## Handoff method

1. Build the spec page in the design tool with measurement annotations,
   or generate a spec sheet from the tokens.
2. Export assets via script, from source, to the naming convention.
3. Write a README: file list, token file location, versions,
   known deviations.
4. Write out each state and the Arabic layout for the developer.
5. Review the build against the design at 360, 768 and 1440 px in both
   languages. Done when differences are listed and each is fixed or
   accepted.

## Spec format (exact)

For each component: size in px, padding as top right bottom left,
gap, radius, border width and colour, font family, weight, size and
line height, colour tokens, states. Example:

```
button.primary
  height 48px  padding 0 24px  radius 12px
  bg colour.brand.amber-500  text colour.text.on-accent
  font Inter 600 16/24  focus ring 3px colour.focus offset 2px
  hover bg colour.brand.amber-600  disabled opacity 0.4
```

## Failure modes

- "Looks like the Figma" without numbers: developer guesses.
- Missing hover and focus states.
- Fixed-width text boxes that break when Arabic is longer or shorter.
- Raster text in hero images (not translatable, not searchable): use
  live text over an image.
- Images without width and height cause layout shift.

## If results are bad, check first

A pixel-level overlay of the build on the design at one breakpoint;
list the three largest deviations and fix tokens before components.

## Sourced limits and traps

- Text must keep working when a user sets line height 1.5, paragraph
  spacing 2, letter spacing 0.12 and word spacing 0.16 times the font
  size; the build must not clip or overlap [S15811]. Tell the
  developer not to fix heights on text boxes.
- Anything tapped on a phone is at least 44 by 44 CSS pixels (48 for the
  main action); WCAG AA asks less [S15812].
- Controls and focus states need 3:1 against neighbours [S15810].
- Trap: a spec that gives pixel sizes only; give the token name and
  the unit the code uses (rem, px).
- Trap: assets exported at 1x only; give 2x and 3x or a vector.
- Trap: Arabic "mirror" instructions that flip icons with a direction
  (a clock, a play arrow); list what must not flip.

## Choosing

- A landing page built by a developer: tokens as JSON plus a spec page
  with states. Not a flat image of the page.
- An email: table-safe layout and fallback fonts (see email design);
  not the web spec.
- A one-off banner: a layered export and a size list. Not a full
  token file.
- Client with a design system: use its names; do not invent new ones.
- Near alternative to hand-written specs: a Dev Mode style inspect
  view from the design tool; it costs the content rules and the
  states, which still need writing.
