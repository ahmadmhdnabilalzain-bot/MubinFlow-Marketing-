# Studio catalogue: Picture (part 2)

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## split-grid

Use for: Two, three, four or six pictures in a grid that fills the frame,
revealed tile by tile in reading order; one tile can then expand to the full
frame. For ranges, before and after, and walls of customer pictures.
Never for: More than six tiles (nothing is read); five tiles; tiles that need
different gutters; text over the tiles.
Languages: en and ar.

Properties:

- `sources` (text, required): Ids of the photographs, images or footage, in
  tile order, separated by commas: 2, 3, 4 or 6 of them. Each id must be a
  source of the composition.
- `reveal` (one of mask | slide | scale, default "mask"): mask: each tile
  opens from the reading-start side; slide: rises into place; scale: settles
  from 104 per cent.
- `reading` (one of ltr | rtl, default "ltr"): Reading direction: mirrors the
  grid and the order, so the first tile is at the reading start.
- `gutter` (number, 8 to 24, default 16): Pixels between tiles (the same
  everywhere).
- `margin` (number, 0 to 80, default 16): Pixels between the grid and the
  frame edge.
- `radius` (number, 0 to 40, default 24): Corner radius in pixels.
- `tileFrames` (whole number, 6 to 30, default 12): Frames each tile takes to
  arrive.
- `stagger` (number, 2 to 4, default 3): Frames between one tile and the next.
- `expand` (whole number, 0 to 6, default 0): Number of the tile that grows to
  full frame; 0 for none.
- `expandAt` (whole number, 0 to 600, default 60): Frame the expansion starts.
- `expandFrames` (whole number, 6 to 45, default 15): Frames the expansion
  takes.
- `background` (colour #rrggbb, default "#101010"): Colour of the gutters.

Worked example (frames 0 to 119):

```json
{
  "id": "example",
  "component": "split-grid",
  "from": 0,
  "to": 119,
  "props": {
    "sources": "scene,scene,scene,scene",
    "reveal": "mask",
    "stagger": 3,
    "expand": 1,
    "expandAt": 80
  }
}
```

## speed-ramp

Use for: Footage that changes speed inside one clip: it runs at its own pace,
eases down into a slow hero moment (with a slight push-in) and eases back out.
Rates move on smooth ramps; the frame shown is the exact integral of the rate,
so nothing repeats or skips outside the ramp.
Never for: A photograph (it needs frames); slowing footage below 25 per cent
unless it was shot at a high frame rate (blend smears, nearest stutters); a
ramp on every shot; sound (the audio is not re-timed here: cue a hit on the
slow-in frame).
Languages: en and ar.

Properties:

- `source` (source id, required): Id of a footage source.
- `rateIn` (number, 0.5 to 4, default 1.2): Speed before the ramp, as a
  multiple of normal (1 is 100 per cent).
- `rateSlow` (number, 0.1 to 1, default 0.3): Speed in the slow part (0.3 is
  30 per cent).
- `rateOut` (number, 0.5 to 4, default 1): Speed after the ramp back.
- `lead` (whole number, 0 to 300, default 18): Frames at the first speed
  before the ramp down.
- `ramp` (whole number, 6 to 15, default 9): Frames of each ramp (6 to 15).
- `slow` (whole number, 6 to 90, default 30): Frames held in the slow part (12
  to 45).
- `blend` (one of nearest | blend, default "blend"): nearest repeats the
  closest source frame; blend mixes two neighbours (smoother below 100 per
  cent).
- `startFrame` (number, 0 to 100000, default 0): Source frame the clip starts
  at.
- `slowZoom` (number, 1 to 1.2, default 1.06): Scale reached in the slow part;
  1 is none.
- `moveEase` (an easing name, see the list above, default "sineInOut"): Curve
  of that zoom against the slowing.
- `focusX` (number, 0 to 1, default 0.5): Where a crop keeps the picture, 0
  left to 1 right.
- `focusY` (number, 0 to 1, default 0.5): Where a crop keeps the picture, 0
  top to 1 bottom.

Worked example (frames 0 to 119):

```json
{
  "id": "example",
  "component": "speed-ramp",
  "from": 0,
  "to": 119,
  "props": {
    "source": "scene",
    "rateIn": 1.4,
    "rateSlow": 0.3,
    "rateOut": 1,
    "lead": 20,
    "ramp": 9,
    "slow": 30,
    "slowZoom": 1.08
  }
}
```

## text-matte

Use for: A heavy word as a window onto the picture: footage or a photograph,
slowly drifting and growing, shows only through the letters; around them is a
solid panel colour that belongs to the layout. Lines open from the
reading-start side, one after the other; Arabic is set whole by the renderer,
never split.
Never for: Thin or small type (the picture breaks the letter edge: size 240 or
more, bold); a picture with no tonal difference from the panel (pick a panel
colour far from the picture's tones, or lower brightness); body copy; a word
that must be read at a glance over a busy picture.
Languages: en and ar.

Properties:

- `text` (text {text, lang}, required): The words; \n starts a new line, each
  opens in turn.
- `source` (source id, required): Id of a photograph, image or footage source.
- `size` (number, 240 to 700, default 320): Pixels at the Latin scale, fitted
  to the safe width.
- `y` (number, 0 to 1, default 0.5): Vertical centre in the safe zone, 0 to 1.
- `panel` (colour #rrggbb, default "#f2ede4"): Solid colour around the
  letters; far from the picture's tones.
- `brightness` (number, 0.5 to 1.3, default 0.9): Brightness of the picture
  inside the letters.
- `scale` (number, 1 to 1.3, default 1.12): Scale the picture reaches by the
  last frame.
- `focusY` (number, 0 to 1, default 0.5): Which part of the picture shows in
  the letters: 0 top, 1 bottom.
- `driftX` (number, -200 to 200, default 40): Pixels the picture slides
  sideways over the clip.
- `outline` (number, 0 to 3, default 0): Pixels of an outline round the
  letters; 0 for none.
- `outlineColour` (colour #rrggbb, default "#14110f"): Colour of that outline.
- `reveal` (whole number, 6 to 60, default 18): Frames each line takes to
  open.
- `stagger` (number, 0 to 12, default 4): Frames between one line and the
  next.
- `exitFrames` (whole number, 0 to 60, default 0): Frames of fade at the clip
  end.

Worked example (frames 0 to 89):

```json
{
  "id": "example",
  "component": "text-matte",
  "from": 0,
  "to": 89,
  "props": {
    "text": {
      "text": "SUMMER",
      "lang": "en"
    },
    "source": "scene",
    "size": 300,
    "panel": "#f2ede4",
    "brightness": 0.85
  }
}
```
