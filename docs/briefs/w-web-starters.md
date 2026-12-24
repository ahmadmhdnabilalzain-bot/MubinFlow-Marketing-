# W-WEB-STARTERS: every website starter passes our own build

ROLE: WORKER

Read `docs/briefs/attachments/lean-rules.md` first. Do the work yourself,
start no sub-sessions. Branch `claude/w-web-starters`, from
`claude/adoring-rubin-ijyjx6`. No pull request.

## Why

The reader of the web packs ran our starters through the build's look check
and seven are refused by our own rules: cap-camera and cap-transitions (a
floor made of a circle shape), cap-physics (flat panel, SVG), cap-shaders
(a list of points), hero-glass (convex shape, `glyph.js`; `cap-layoutsys`
seeds from it), micro (SVG drawn in code), spatial (glyph extrusion). An
agent told to start from them loses its first build.
`docs/verification/line-audit/45-faults.md` has the detail.

## Goal and done-when

`node tools/starter-look*` (find the command) refuses no starter that any
guide offers, and a test runs it over every starter so it stays so.

## Decided

- Objects are never made from shapes in code (his word: "objects or anything
  else is a no"). Where a starter needs an object it loads a supplied model
  or a generated picture; the starter ships with a neutral stand-in model
  file of ours, named as a stand-in the build must replace, and the build
  refuses a page that still holds it.
- A plain floor, a plain light, a shadow catcher and fog are staging, not
  objects: allowed if the settled answers and the check already allow them;
  if the check refuses a staging plane, name it to the lead, do not loosen.
- Lettering in code only at top craft: real type, never an extruded glyph.
- A starter whose whole idea is the refused thing is dropped, with every
  line that offers it.
- Recipes for libraries the allow list lacks (mp4box, splats, Next, Astro,
  MJML): the text keeps the "not offered" mark; add no library.
- Never GSAP, Lenis or Remotion.

## Proof

Each kept starter built and opened in Chromium at 390 and 1440 wide, no
console error, one screenshot each looked at by you, sizes and frame rate in
`docs/verification/w-web-starters.txt`.

## Report

Head, the table of starters (kept, mended, dropped and why), what is not
done. Only tests that name your files.
