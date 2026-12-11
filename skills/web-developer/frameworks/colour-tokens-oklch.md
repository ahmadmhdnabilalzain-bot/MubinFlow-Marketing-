# Colour tokens from the client's colours (OKLCH, light and dark)

Use when the client has chosen their colours and a site, scene or
component set must be built from them. The client picks the colours;
you derive a full, accessible set and show it before building.

Verified: 2026-12-11

## Why OKLCH

`oklch(L C h)` writes a colour in the Oklab space: L is lightness
(0 to 1 or a percentage), C is chroma, h is the hue angle. [S224]
Equal steps in L look like equal steps in lightness, so a ramp built
by changing L alone keeps its hue and stays even. That makes light and
dark themes and contrast targets predictable. Keep a hex fallback in
the token file for old tools. [judgment]

## Steps

1. **Take the client's colours** (usually one to three, as hex or
   brand-kit values). Convert each to OKLCH and record L, C and h.
   Done when each source colour has its three numbers.
2. **Assign roles.** One brand colour, one accent (optional), one
   neutral ramp. The neutral takes the brand hue at chroma 0.01 to
   0.02, so greys feel related. [judgment]
3. **Build a ramp per role**: steps 50 to 950, L stepping from about
   0.97 down to 0.15, hue fixed, chroma eased down at both ends
   (high chroma at the extremes falls outside the screen range and is
   clipped). [judgment]
4. **Map to semantic tokens** (see
   [design system and tokens](design-system-and-tokens.md)): surface,
   surface-raised, text, text-muted, brand, brand-text-on, border,
   focus, success, warning, danger. Pages use only these.
5. **Light and dark themes.** Define the semantic tokens twice:
   light uses the high-L steps for surfaces, dark the low-L steps.
   Do not invert; re-pick steps so contrast holds in both. Set
   `color-scheme: light dark`, a `prefers-color-scheme` rule for the
   default, and a visible user switch stored in `localStorage`.
   [judgment]
6. **Check contrast on the pairs used**: text on surface 4.5 to 1,
   large text and controls 3 to 1, focus ring 3 to 1 against its
   neighbours. Fix by moving L, not hue. Done when every pair in both
   themes passes and the numbers are in the build file.
7. **Scene colours.** Feed the same tokens to the 3D scene (clear
   colour, materials, lights): read the CSS custom properties at
   mount and update them when the theme changes. A scene that ignores
   the theme looks pasted on. [judgment]
8. **Show the set to the client** as one picture: ramps, both themes,
   a sample page. Ask for one approval before the build starts.

## Token file shape

```css
:root {
  --brand-500: oklch(0.62 0.17 255);
  --surface: oklch(0.98 0.01 255);
  --text: oklch(0.22 0.02 255);
}
:root[data-theme="dark"] {
  --surface: oklch(0.18 0.015 255);
  --text: oklch(0.95 0.01 255);
}
```

Numbers are an example for a fictional blue; the real ones come from
the client's colours and the contrast check.

## Failure modes

- Changing hue to fix contrast, so the brand drifts. Catch: only L
  moves.
- A pure black dark theme with white text, which glares. Catch: dark
  surface L about 0.15 to 0.2, text L about 0.93 to 0.96.
- Colour as the only signal (red error with no icon or text). Catch:
  the accessibility checks.
