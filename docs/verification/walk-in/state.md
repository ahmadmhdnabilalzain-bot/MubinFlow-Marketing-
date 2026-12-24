# Walk-in: where it stands (paused)

Paused by the lead: the apps' screens change first. Branch
`claude/w-walk-in`. The nine points are those of 18:06Z. They were written
against 35be4a7754; 2016079c6a came after and touches 1 and 8 only.

| Point | State | What is true now |
| --- | --- | --- |
| 1 Laptop walk in one movement | Open | The screen now grows full |
| 2 Phone walk and first frame | Open | Not looked at again |
| 3 Black shape on the walk | Open | Not looked at |
| 4 Blue flash on tap | Open | Tap highlight not turned off |
| 5 Phone landed screen readable | Open | Still a thin strip |
| 6 Brokers readable, no paper | Open | Faint, empty paper below |
| 7 Marketing last row | Open | Bottom row is cut off |
| 8 Glow and plate | Part | Glow lower; plate still dark |
| 9 Hover keeps colour | Open | Other panels still turn grey |

Point 1 in full: the words block still cuts the screen with a straight edge
from 70 per cent, and the walk ends on a screen that fills the window while
the product page's picture is at most 62 per cent of its height, so the last
frame is not the page's first picture. No measure of bare background or
frame-to-frame jumps exists yet, and no planted-cut test.

Point 8 figures (mean RGB, top right): ours 66/57/40, pick 54/49/39.

## What the new app screens will change

- `jobs/mubinflow-ae-site/walk-in/screens/` and each leaf's `focus` in
  `walk-in.json`; the same crops in
  `engines/blender-image/hero_layout.json`, then a new model export.
- Points 5, 6 and 7 depend on the new screens' shape and density, so set
  their crops once, on the new captures.
- The landed page's first picture, so point 1's end frame and its measure.
- All stills, sheets and recordings here.

## Also left

- The Projects panel is a plain stand-in; no plate picture was made.
  `tools/plate-picture.mjs` has not been run, and is to be removed once the
  directed picture road can make the plate.
- The model is 34,246 triangles and 1.36 MB. 64 walk-in tests passed at
  2016079c6a.
