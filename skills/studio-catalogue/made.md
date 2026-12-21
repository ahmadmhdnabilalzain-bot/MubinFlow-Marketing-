# Studio catalogue: Layers made for the order

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## liquid-flow

Use for: Moving liquid behind or over the picture: a pool of liquid metal, a
film of oil, a lava lamp or ink drifting in water. The order draws the liquid
with a real shader before the film is rendered and this plays it; it loops
without a seam.
Never for: A look the list does not name; text (it draws none); a plate that
must stay clean behind small type (lower the opacity or choose a blend).
Languages: en and ar.

Properties:

- `look` (one of mercury-pool | oil-film | lava-lamp | ink-marble, required):
  Which liquid to draw.
- `source` (source id, default "layer"): Id of the source the order made for
  this clip; leave it alone.
- `opacity` (number, 0.1 to 1, default 0.85): Strength over the picture under
  it, 0.1 to 1.
- `blend` (one of normal | screen | soft-light | multiply, default "screen"):
  How it joins the picture: normal, screen, soft-light or multiply.

Worked example (frames 0 to 59):

```json
{
  "id": "example",
  "component": "liquid-flow",
  "from": 0,
  "to": 59,
  "props": {
    "look": "ink-marble",
    "opacity": 0.8,
    "blend": "screen"
  }
}
```

## scene-3d

Use for: A lit 3D object over the picture, filmed by a moving camera: a model
(bottle, sculpture or block) or a line of extruded type, with the camera
orbiting, pushing in or flying a curved path through keys. The order renders
the shot with the 3D engine and this plays the frames with their alpha.
Never for: A model the list does not name; type longer than 24 letters; a shot
that must show the brand's real product (a supplied picture does that). A
client's own model is subject "file" with its id.
Languages: en and ar.

Properties:

- `subject` (one of bottle | sculpture | block | text | file, required): What
  stands in the shot.
- `text` (text, optional): For subject text: the line to extrude, up to 24
  letters, one line.
- `file` (text, optional): For subject file: the id of the client's own GLB
  kept with the order.
- `lang` (one of en | ar, default "en"): For subject text: en or ar (Arabic
  keeps its joins).
- `flight` (one of orbit | push | spline | still, default "orbit"): The
  camera: orbit round it, push in, spline (a curved flight through three keys)
  or still.
- `light` (one of sweep | hold, default "sweep"): sweep moves one light across
  it; hold keeps it still.
- `source` (source id, default "layer"): Id of the source the order made for
  this clip; leave it alone.
- `opacity` (number, 0.1 to 1, default 1): Strength, 0.1 to 1.
- `blend` (one of normal | screen | soft-light | multiply, default "normal"):
  How it joins the picture.

Worked example (frames 0 to 59):

```json
{
  "id": "example",
  "component": "scene-3d",
  "from": 0,
  "to": 59,
  "props": {
    "subject": "text",
    "text": "Dubai",
    "lang": "en",
    "flight": "spline"
  }
}
```

## pinned-label

Use for: A label pinned to a point of the picture while the camera moves over
it: the order makes a short clip of the plate with the camera drifting,
follows your point through that clip with the tracker, and the label rides the
track. Where the tracker loses the point the label is hidden, never held.
Never for: A point on a flat colour or sky (nothing to follow: pick a corner,
a sign or an edge); more than one label; text longer than one line.
Languages: en and ar.

Properties:

- `text` (text {text, lang}, required): The label, one line; it says which way
  it is read.
- `x` (number, 0.1 to 0.9, default 0.5): Point to pin: share of the picture
  width, 0.1 to 0.9.
- `y` (number, 0.1 to 0.9, default 0.5): Point to pin: share of the picture
  height, 0.1 to 0.9.
- `drift` (one of left | right | up | down | push, default "left"): How the
  camera moves over the picture while it is tracked.
- `dx` (number, -1080 to 1080, default 0): Label centre right of the point, px
  at 1080 wide.
- `dy` (number, -1920 to 1920, default -90): Label centre below the point, px
  at 1080 wide (negative is above).
- `size` (number, 20 to 160, default 44): Text size in px at 1080 wide.
- `color` (colour #rrggbb, default "#ffffff"): Text and dot colour.
- `dot` (true or false, default true): Draw a dot on the tracked point.
- `source` (source id, default "footage"): Id of the footage the order made;
  leave it alone.
- `track` (text, optional): Filled in by the order from the tracker; never
  write it.

Worked example (frames 0 to 59):

```json
{
  "id": "example",
  "component": "pinned-label",
  "from": 0,
  "to": 59,
  "props": {
    "text": {
      "text": "Al Quoz",
      "lang": "en"
    },
    "x": 0.5,
    "y": 0.5,
    "drift": "left"
  }
}
```

## puppet-figure

Use for: A flat character built from five layers on joints (body, head, arm,
forearm and a cloth tail) painted in colours you choose: it waves, nods, and
the tail swings and settles. The order builds the rig; you give colours and
the motion.
Never for: A character the brand has not cleared; a likeness of a real person;
lip sync; text.
Languages: en and ar.

Properties:

- `skin` (colour #rrggbb, default "#c58b5c"): Head and forearm colour.
- `cloth` (colour #rrggbb, default "#f4efe6"): Body and sleeve colour.
- `accent` (colour #rrggbb, default "#b8323c"): Tail colour, such as the brand
  colour.
- `motion` (one of wave | nod | wave-nod | still, default "wave-nod"): wave,
  nod, wave-nod or still.
- `x` (number, 0 to 1, default 0.1): Box left in the safe zone, 0 to 1.
- `y` (number, 0 to 1, default 0.05): Box top in the safe zone, 0 to 1.
- `w` (number, 0.05 to 1, default 0.8): Box width, share of the safe width.
- `h` (number, 0.05 to 1, default 0.9): Box height, share of the safe height.

Worked example (frames 0 to 71):

```json
{
  "id": "example",
  "component": "puppet-figure",
  "from": 0,
  "to": 71,
  "props": {
    "motion": "wave-nod"
  }
}
```
