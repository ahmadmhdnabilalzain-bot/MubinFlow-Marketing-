# Studio catalogue: Finish

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## vignette (finish)

Use for: Darkens the corners in linear light, smoothly, to hold the eye on the
middle of the frame.
Never for: Hiding a badly framed picture, or a strong dark ring (keep amount
modest: text near the edges loses contrast).

Properties:

- `amount` (number, 0 to 1, default 0.4): Light removed at the very corner, 0
  to 1.
- `radius` (number, 0 to 1.2, default 0.55): Distance from the centre, as a
  share of the way to a corner, inside which nothing changes.
- `feather` (number, 0.05 to 2, default 0.5): Distance over which the
  darkening builds up.

Worked entry, in the composition's "finish":

```json
{
  "id": "example",
  "kind": "vignette",
  "props": {
    "amount": 0.45,
    "radius": 0.55,
    "feather": 0.5
  }
}
```

## grade (finish)

Use for: One colour decision for the whole piece: lift, gamma, gain, a gentle
S-curve, saturation, warmth and a tint in the shadows and highlights. Can
protect one brand colour.
Never for: Changing the grade during a title, crushing the blacks under text,
or moving a logo colour off its sheet (name that colour in "protect").

Properties:

- `lift` (number, -0.2 to 0.2, default 0): Added to the shadows, in linear
  light.
- `gamma` (number, 0.6 to 1.6, default 1): Mid-tone brightness: above 1
  lightens.
- `gain` (number, 0.6 to 1.4, default 1): Multiplier on the highlights.
- `contrast` (number, 0 to 1, default 0.2): Strength of the S-curve, 0 to 1.
- `saturation` (number, 0.6 to 1.4, default 1): Colour strength: 1 leaves it.
- `warmth` (number, -1 to 1, default 0): Negative cools, positive warms.
- `shadowTint` (colour #rrggbb, default "#000000"): Colour pushed into the
  shadows.
- `highlightTint` (colour #rrggbb, default "#000000"): Colour pushed into the
  highlights.
- `tintAmount` (number, 0 to 0.3, default 0): How much of the two tints to
  add.
- `protect` (colour #rrggbb, optional): A brand colour to leave as the sheet
  has it.
- `protectRange` (number, 0.02 to 0.5, default 0.12): How far from that colour
  (0 to 1) it holds.

Worked entry, in the composition's "finish":

```json
{
  "id": "example",
  "kind": "grade",
  "props": {
    "warmth": 0.35,
    "contrast": 0.35,
    "saturation": 1.08,
    "shadowTint": "#0b2a3a",
    "highlightTint": "#ffd9a0",
    "tintAmount": 0.1
  }
}
```

## grain (finish)

Use for: Fine film grain, new on every frame and made from the frame number:
it removes the smooth digital look and hides banding in gradients.
Never for: Amounts above 6 per cent (dirty), or a still picture that should
stay still (grain renews on every frame).

Properties:

- `amount` (number, 0 to 0.08, default 0.03): Strength as a share of the tone
  range: 0.02 to 0.04 is film.
- `size` (number, 1 to 3, default 1.2): Grain size in pixels at 1080 wide.
- `chroma` (number, 0 to 0.4, default 0.12): Share of the grain that carries
  colour.
- `response` (number, 0 to 1, default 0.6): How much less the shadows and
  highlights get than the mid-tones, 0 to 1.
- `renew` (whole number, 1 to 2, default 1): Frames before the grain is new
  again: 1 or 2.

Worked entry, in the composition's "finish":

```json
{
  "id": "example",
  "kind": "grain",
  "props": {
    "amount": 0.03,
    "size": 1.2,
    "chroma": 0.15
  }
}
```

## bloom (finish)

Use for: Bright areas spread a soft light into their surroundings: a screen,
glass or a metal edge feels lit.
Never for: White backgrounds (everything greys), or text that sits on a bright
area (the glow softens its edges).

Properties:

- `threshold` (number, 0.4 to 0.95, default 0.8): Brightness (linear, 0 to 1)
  above which light spreads.
- `knee` (number, 0 to 0.3, default 0.1): Softness of the threshold.
- `radius` (number, 0.01 to 0.1, default 0.05): Widest spread, as a share of
  the width.
- `intensity` (number, 0 to 0.8, default 0.3): How much light is added back.
- `tint` (colour #rrggbb, default "#ffffff"): Colour of the added light.
- `spareFrom` (number, 0 to 1, default 0): Top of a band of rows to leave
  untouched, as a share of the height (where text sits).
- `spareTo` (number, 0 to 1, default 0): Bottom of that band; equal to
  spareFrom is none.

Worked entry, in the composition's "finish":

```json
{
  "id": "example",
  "kind": "bloom",
  "props": {
    "threshold": 0.75,
    "radius": 0.05,
    "intensity": 0.35,
    "tint": "#fff1dc"
  }
}
```

## halation (finish)

Use for: A soft red-orange halo around bright points and edges, as light does
inside film: a warm, nostalgic, expensive edge.
Never for: Cool corporate or medical work, or on top of strong bloom (the two
read as a smear).

Properties:

- `threshold` (number, 0.6 to 0.97, default 0.85): Brightness above which an
  edge glows.
- `radius` (number, 0.005 to 0.04, default 0.02): Halo width as a share of the
  picture width.
- `strength` (number, 0 to 0.5, default 0.2): How much halo is added.
- `tint` (colour #rrggbb, default "#ff5a1e"): Halo colour: red-orange is film.
- `spareFrom` (number, 0 to 1, default 0): Top of a band of rows to leave
  untouched, as a share of the height (where text sits).
- `spareTo` (number, 0 to 1, default 0): Bottom of that band; equal to
  spareFrom is none.

Worked entry, in the composition's "finish":

```json
{
  "id": "example",
  "kind": "halation",
  "props": {
    "threshold": 0.8,
    "radius": 0.02,
    "strength": 0.25,
    "tint": "#ff5a1e"
  }
}
```

## optics (finish)

Use for: A lensed picture: the edges split a little in colour (red out, blue
in) and the frame bends slightly, centre untouched.
Never for: Strong settings over text (colour fringes on letters), or any frame
with a guarded logo in the corners: the logo is bent too, so keep the amounts
small or leave it out.

Properties:

- `aberration` (number, 0 to 3, default 1): Colour offset at the corners, in
  pixels at 1080 wide.
- `barrel` (number, 0 to 0.06, default 0.02): Bend of the frame, 0 to 0.06 (6
  per cent).

Worked entry, in the composition's "finish":

```json
{
  "id": "example",
  "kind": "optics",
  "props": {
    "aberration": 1.2,
    "barrel": 0.02
  }
}
```

## light-sweep (finish)

Use for: One soft band of light crosses the picture and lights what is bright
in it (a product, metal, glass, a logo plate), then is gone before the hold.
Never for: Loops, faces, or a sweep brighter than the picture's own highlights
(it reads as a flash). It cannot be clipped to one object: it follows the
picture's brightness instead.

Properties:

- `at` (whole number, 0 to 100000, required): First frame of the sweep (a
  frame of the piece).
- `duration` (whole number, 6 to 60, default 16): Frames the band takes to
  cross: 12 to 18.
- `width` (number, 0.08 to 0.4, default 0.2): Band width as a share of the
  frame diagonal.
- `angle` (number, 10 to 60, default 28): Tilt of the band from vertical, in
  degrees.
- `strength` (number, 0 to 0.5, default 0.25): Light added at the centre of
  the band.
- `follows` (number, 0 to 1, default 0.7): How much the light only lands on
  bright parts: 0 lights everything, 1 only the highlights.
- `tint` (colour #rrggbb, default "#ffffff"): Colour of the light.
- `ease` (an easing name, see the list above, default "sineInOut"): Curve of
  the crossing.

Worked entry, in the composition's "finish":

```json
{
  "id": "example",
  "kind": "light-sweep",
  "from": 60,
  "to": 80,
  "props": {
    "at": 62,
    "duration": 16,
    "width": 0.22,
    "angle": 28,
    "strength": 0.28,
    "follows": 0.8,
    "tint": "#fff6e6"
  }
}
```
