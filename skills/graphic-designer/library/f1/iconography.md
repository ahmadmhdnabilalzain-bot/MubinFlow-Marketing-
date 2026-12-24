# Iconography: icon systems, app icons and favicons

Verified: 2026-12-13

When you need X, read from the line of Y:
- Drawing an icon set: "Building a set".
- App icon, store icon, favicon sizes: "App icons and favicons".
- Choosing outline, filled or duotone: "Choosing".
- Checks before hand-off: "Checks".

## When to use

Use for interface and print icon sets, pictograms and the small
brand marks that sit in app stores and browser tabs. The logo itself is
the `logo-designer`'s; its small-size versions are
`playbooks/logo-identity.md`; screens and hit sizes are `small-screen.md`.

Code draws only the small one-colour menu icons. An illustrated icon set
or pictogram art is made by the picture models; the grid and checks below
apply to both.

## Building a set

1. Fix the grid: a square artboard (24 px is the common UI size),
   a live area inside it (20 px, 2 px padding), and keylines: circle,
   square, portrait and landscape rectangles. All icons obey them
   [judgment].
2. Fix the stroke: one weight (1 to 1.25 px on screen at 24 px; 1.25 at
   16 px or under), one end cap
   and corner style, one rule for gaps (at least the stroke width).
3. Draw on whole pixels where the icon is shown small; check at
   1x, 2x and 3x so no stroke blurs.
4. Draw the ten hardest icons first (settings, share, person,
   calendar, location, chat, filter, cart, play, close); if the
   language holds there, it holds everywhere.
5. Name by meaning, not looks (`calendar`, not `box-with-lines`);
   keep a table of name, meaning, and the alternative word in Arabic.
6. Export: SVG with `viewBox` set, no fixed width, strokes
   converted to outlines for the file the developer uses
   (`dev-handoff.md`); a sprite or an icon font only when asked.

Rule: one metaphor per meaning for the whole product. Start from
the platform's own meaning where one exists (a cog for settings).
Depart when the audience reads the metaphor differently; test with
the machine stranger test before drawing the set.

Right to left: mirror icons whose direction means something (back
arrow, list indent, send); do not mirror a clock, a logo or a tick.

## App icons and favicons

- iOS and iPadOS: a single 1024 x 1024 px square, layered; the system
  applies the rounded mask, so supply square layers with no baked
  corners or shadows; dark and tinted variants are supported [S5117].
- Android adaptive: foreground and background layers each 108 x 108
  dp; the safe zone is the centre 66 x 66 dp, never clipped by any
  maker's mask; no masks or shadows in the layers [S5116].
- Browser: the code's favicon set (see
  [web brand assets](../../playbooks/web-brand-assets-and-icons.md));
  check at 16 px in a tab.
- Social avatar: the platform crops to a circle; keep the mark inside
  the central 80% [judgment] (`platform-specs`).
- Keep one mark across all: detail that disappears at 16 px is cut
  from the small version, not shrunk.

## Choosing

- Outline icons: dense interfaces and small sizes; neutral. Not for
  a playful consumer app that needs warmth.
- Filled icons: tab bars and selected states, strong at 16 to 20 px.
  Not for long lists; they feel heavy.
- Duotone or colour: onboarding and marketing pages where the icon is
  a picture. Not in toolbars; colour competes with state.
- Pictograms for print and signage: bold, filled, a clear space of one
  stroke width; see `large-format-and-objects.md` for distance.

## Checks

- Trap: icons drawn at 24 px and shown at 16 px blur; draw the small
  size on its own grid or snap strokes to whole pixels.
- Read `scripts/asset-spec-check.mjs` for the size and weight limits.
- Every icon sits inside the live area; optical centre, not maths
  centre, for triangles and arrows.
- Contrast of the icon against its background is at least 3:1 for
  graphics (`wcag-22-design.md`).
- An icon without a label has an accessible name in code
  (`accessibility.md`).
- Test at the smallest shown size on a real phone.
