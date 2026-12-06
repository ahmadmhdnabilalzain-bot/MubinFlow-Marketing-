# Studio catalogue: Camera and depth

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## push (camera move)

Use for: A slow push in (or out) with an optional drift, from the camera at
rest to the end state on a curve, then held. Tracks at different depths move
by different amounts, which gives parallax; set focus and aperture for depth
of field.
Never for: A fast whip or a shake (a move is smooth by design), or text that
must stay put (put it on a fixed track).

Properties:

- `zoom` (number, 0.5 to 3, default 1.15): Zoom reached at the end; 1 is none,
  below 1 pulls out.
- `dx` (number, -2000 to 2000, default 0): Pixels the camera drifts right at
  depth 1 by the end.
- `dy` (number, -2000 to 2000, default 0): Pixels the camera drifts down at
  depth 1 by the end.
- `travel` (number, 0.05 to 1, default 1): Share of the window the move takes;
  it holds the end state after.
- `ease` (one of linear | standard | sineInOut | decelerate | expoOut, default
  "sineInOut"): Curve of the move.
- `focus` (number, 0.25 to 20, optional): Depth that is sharp; leave out for
  no blur by depth.
- `aperture` (number, 0 to 60, default 0): Pixels of blur per unit of the
  distance of a track from the focus (|1/depth - 1/focus|).

Worked entry, in "camera.moves":

```json
{
  "id": "example",
  "kind": "push",
  "from": 0,
  "to": 119,
  "props": {
    "zoom": 1.2,
    "dx": 60,
    "dy": 0,
    "travel": 0.8,
    "ease": "sineInOut",
    "focus": 1,
    "aperture": 6
  }
}
```
