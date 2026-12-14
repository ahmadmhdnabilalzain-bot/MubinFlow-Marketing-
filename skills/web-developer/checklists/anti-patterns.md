# Never: template and generic patterns

Verified: 2026-12-14

Owner rule (LEDGER 4ix). A page that shows any item below fails,
whatever else it does well. Check it at plan time (the beat sheet in
[beats](../library/craft/layout-beats.md)), at build time, and in
every review next to the [minimum bar](minimum-bar.md). Each item
says what to do instead.

## Layout and structure

1. No generic three-column feature grid: identical icon, title and
   paragraph boxes in rows. Instead: an asymmetric or bento
   composition with one dominant module, real product evidence in
   the modules, varying scale ([layoutsys](../library/craft/index.md)).
2. No cookie-cutter hero: centred headline, subheadline and two
   buttons over a static image. Instead: the real object or product,
   lit or live, with the headline on or beside it, one action.
3. No repetitive alternating rows (image left, text right, then
   flipped). Instead: the beat sheet; no two neighbouring sections
   share a structure.
4. No boxed-in monotony: not every section in the same centred
   max-width wrapper with uniform padding. Instead: full-bleed
   grounds, breakouts, offset columns and varied section rhythm.
   Running text keeps a readable measure (about 60 to 75 characters).

## Visuals and styling

5. No default library look: no unstyled Bootstrap or Material
   components, no default Tailwind shadows (`shadow`, `shadow-md`,
   `shadow-lg` as shipped). Instead: shadows and radii from the
   project's own tokens, tuned to its light direction.
6. No cliché AI palettes: no dark neon purple-to-blue gradients, no
   bland white-and-slate SaaS theme. Instead: the brand palette with
   one accent carrying every action. A light palette is allowed when
   it has texture, depth and a deliberate accent.
7. No generic stock visuals: no cheesy stock photos, overused 3D
   blobs or uncustomised icon packs. Instead: real product screens,
   modelled objects, art-directed imagery, icons drawn to the brand
   ([imagery](../library/craft/index.md)).
8. No flat, lifeless surfaces. Instead: subtle grain, texture,
   lighting hierarchy and depth on every ground; a flat colour is
   allowed only as a deliberate contrast beat.

## Motion and interactivity

9. No static scroll: sections do not just sit still as they pass.
   Instead: choreographed entrances, pins, scrubs or depth. Reduced
   motion gets a designed still version, never a broken one.
10. No basic hover fades: no lazy colour swap or opacity change as
    the only feedback. Instead: the state matrix with light, depth,
    shape or spring response ([micro](../library/craft/index.md)).
11. No abrupt jumps: no element appears without choreography, no
    instant snapping, no hard reload between pages. Instead: staged
    entrances and seamless page transitions.
12. No janky animation: never animate width, height, top, left,
    right, bottom, margin or padding. Animate transform, opacity,
    clip-path and filters only, with will-change used sparingly.

## How to check

- Mechanical: `tools/site-bar-check.mjs` is being extended to check
  what code can see (layout-thrashing animations, default shadows,
  identical card rows, static scroll). Until it does, check by hand.
  A mechanical pass is necessary, never enough.
- Cold review: the reviewer marks each of the 12 items pass or fail
  from stills and frames; any fail is a page fail.
