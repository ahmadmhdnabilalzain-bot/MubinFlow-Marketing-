# Framework: the app icon spec, mask preview and device check

Verified: 2026-12-14

## When to use

Use it when a client ships an app or an installed web app, before
any icon file is drawn or promised. The spec is the table below; the
check is the numbered list after it. Apple's own sizes are in
[marks that scale](marks-that-scale.md) (Icons).

## The numbers

| Target | Canvas | Art inside | Source |
|---|---|---|---|
| App icon canvas | 1024 x 1024 px | 60% to 70% of the side | logo-bans 109 |
| Maskable, any size | opaque square | circle, radius 40% | [S38200] |
| Maskable 512 px | 512 x 512 px | circle 409.6 px across | [S38201] |
| Maskable 192 px | 192 x 192 px | circle 153.6 px across | [S38201] |
| Android layers | 108 x 108 dp | square 66 x 66 dp | [S38202] |
| Android logo | at least 48 dp | at most 66 dp | [S38202] |
| Android themed | one mono layer | alpha only | [S38202] |

- Two separate outputs, never one file. The app icon canvas holds
  the mark at 60% to 70% of the canvas (the owner's edge padding
  rule, item 109). The maskable web icon is its own output and keeps
  its safe zone, the circle of radius 40% below; it is not widened to
  the 60% to 70% band.
- The outer 10% of a maskable icon may be cropped [S38201]; the
  outer 18 dp on each side of an Android layer is for masking.

- The maskable safe zone is a circle, not a square. A square mark
  of side s fits a circle of diameter d when s is at most
  d / 1.414. At 512 px: d = 409.6, so s is at most 289 px.
- The Android 66 dp zone is a square the system never clips
  [S38202]; keep the whole foreground inside it.
- Whether the visible mask is 72 dp is stated only by a secondary
  source [S5]; the current Android page gives no such figure
  [S38202]. Design to 66 dp and write no 72 dp.
- A maskable file has no transparent edge: fill the whole canvas
  with the ground colour, or the system adds its own colour.

## The check, in order

1. Draw the maskable file on the full canvas, ground to the edge,
   the mark centred, scaled by the diameter rule above. Done when
   the mark's furthest point is inside the circle.
2. Make the mask preview before you ship: the file under a circle
   at the safe radius, a rounded square, a squircle and the bare
   square, on one sheet at 192 px and at 48 px. Done when the mark
   reads whole in all four.
3. In Chrome DevTools, Application, Icons, tick "Show only the
   minimum safe area for maskable icons" and screenshot it
   [S38201]. Done when nothing of the mark is trimmed.
4. Draw the Android layers at 108 dp: background opaque, foreground
   inside 66 dp, a separate one-colour monochrome layer with a clean
   alpha edge. Done when the foreground's bounding box is 48 to 66 dp.
5. Write the on-device plan before hand-over: the devices the client
   names (ask for two Android makers, one iPhone, one desktop
   browser), the launcher or home-screen state to test (light, dark,
   themed), and the pass line (mark whole, no clipped dot, readable
   at the home-screen size). Done when each row has a device, a state
   and a pass line, and the unrun rows are open items with an owner.
6. Record the plan as rows in the [check plan](check-plan.md).
   Never write "tested on devices" for a row not run; write "mask
   preview made; device check open".

## Worked case

Najma Tea (fictional): the mark is a square tile 300 px wide on a
512 px canvas. Its corners sit 212 px from the centre, outside the
204.8 px radius, so the corners are cut. Scale to 280 px: corners at
198 px, inside. Preview under the circle: the mark is whole. Device
rows: two Android phones, one iPhone, Chrome desktop; none run yet,
so the hand-over says "device check open, owner: client's
developer".

## Failure modes

- A mark that touches the canvas edge, called "maskable".
- One file tagged `any maskable`; draw two files.
- A transparent maskable file: the system's colour shows.
- "Safe zone 80%" read as a square 80% wide; it is a circle.
- A monochrome layer with a halo: its alpha becomes a blob.
