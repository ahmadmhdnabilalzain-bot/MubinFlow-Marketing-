# Handing specifications to a developer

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
4. Walk the developer through states and the Arabic layout.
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
  font Inter 600 16/24  focus ring 2px colour.focus offset 2px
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
