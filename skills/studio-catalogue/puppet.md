# Studio catalogue: Layered 2D character rig

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## puppet

Use for: A flat character made of layers on joints: a hand waves, a head nods,
a cloth tail swings and settles. The rig is JSON (joints with pivots and
limits, layers hung on joints); the layers may be drawn shapes or pictures
from the composition.
Never for: Lip sync; a character the brand has not cleared; a figure whose
layers were not cut apart cleanly.
Languages: en and ar.

Properties:

- `rig` (text, required): Rig JSON: size, joints (id, parent, pivot, min, max,
  rest, spring) and layers (id, joint, kind, box, source, fill, d).
- `motion` (one of wave | nod | wave-nod | still | tracks, default
  "wave-nod"): Motion: wave, nod, wave-nod, still, or tracks (your own).
- `tracks` (text, optional): For motion tracks: JSON list of {joint, keys:
  [{f, a, ease}]}; angles in degrees from rest.
- `x` (number, 0 to 1, default 0.1): Box left in the safe zone, 0 to 1.
- `y` (number, 0 to 1, default 0.05): Box top in the safe zone, 0 to 1.
- `w` (number, 0.05 to 1, default 0.8): Box width, share of the safe width.
- `h` (number, 0.05 to 1, default 0.9): Box height, share of the safe height.

Worked example (frames 0 to 71):

```json
{
  "id": "example",
  "component": "puppet",
  "from": 0,
  "to": 71,
  "props": {
    "rig": "<1192 characters of path data>",
    "motion": "wave-nod"
  }
}
```
