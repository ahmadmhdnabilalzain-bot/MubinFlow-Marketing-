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
