# Studio catalogue: Stylise

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## halftone (finish)

Use for: Prints the frame as a screen of round dots on paper, bigger where the
picture is darker: a newsprint or poster look that holds on moving footage.
Never for: Small text or fine detail in the footage (cells swallow it), or a
cell below 6 px on a phone screen (it turns to grey).

Properties:

- `cell` (number, 4 to 48, default 14): Distance between dots in pixels at
  1080 wide.
- `angle` (number, 0 to 90, default 45): Turn of the screen in degrees.
- `mode` (one of mono | colour, default "mono"): mono: ink dots on paper;
  colour: dots keep the colour of their cell.
- `ink` (colour #rrggbb, default "#1b2a41"): Dot colour in mono mode.
- `paper` (colour #rrggbb, default "#f5f1e8"): Paper colour between the dots.
- `soft` (number, 0 to 1, default 0.1): Softness of the dot edge, 0 crisp to 1
  soft.
- `strength` (number, 0 to 1, default 1): Share of the look over the picture;
  0 leaves the frame exactly as it was.

Worked entry, in the composition's "finish":

```json
{
  "id": "example",
  "kind": "halftone",
  "props": {
    "cell": 14,
    "angle": 45,
    "mode": "mono",
    "ink": "#1b2a41",
    "paper": "#f5f1e8",
    "strength": 1
  }
}
```

## dither (finish)

Use for: Cuts the frame to a few tones and breaks the steps up with a Bayer
screen or Atkinson error spread: a chunky, early-screen look, in two inks or
in colour.
Never for: Footage with fine gradients you must keep (skin, sky), or a cell of
1 px on a phone (it reads as noise).

Properties:

- `style` (one of bayer2 | bayer4 | bayer8 | atkinson, default "bayer4"):
  Screen: three ordered sizes, or error spread.
- `levels` (whole number, 2 to 8, default 2): Tones kept per channel, 2 to 8.
- `cell` (whole number, 1 to 12, default 3): Size of one dither cell in pixels
  at 1080 wide.
- `mode` (one of duotone | colour, default "duotone"): duotone: ink and paper
  only; colour: each channel dithered.
- `ink` (colour #rrggbb, default "#1b2a41"): Dark colour of the duotone.
- `paper` (colour #rrggbb, default "#f5f1e8"): Light colour of the duotone.
- `boil` (true or false, default false): Move the screen one step each frame,
  so the grain shimmers; off keeps it still.
- `strength` (number, 0 to 1, default 1): Share of the look over the picture;
  0 leaves the frame exactly as it was.

Worked entry, in the composition's "finish":

```json
{
  "id": "example",
  "kind": "dither",
  "props": {
    "style": "bayer4",
    "levels": 2,
    "cell": 3,
    "mode": "duotone",
    "ink": "#1b2a41",
    "paper": "#f5f1e8",
    "strength": 1
  }
}
```

## posterise (finish)

Use for: Cuts the frame to a few flat tones: a screen-print or cel look with
the colours kept, or in tone only.
Never for: Smooth gradients you want kept (a sunset sky bands into rings), or
levels above 12 (it stops reading as a look).

Properties:

- `levels` (whole number, 2 to 12, default 5): Flat tones kept, 2 to 12.
- `soft` (number, 0 to 1, default 0.1): Rounding of each step, 0 hard to 1
  soft.
- `mode` (one of colour | tone, default "colour"): colour: every channel cut;
  tone: only the brightness is cut and the hue kept.
- `strength` (number, 0 to 1, default 1): Share of the look over the picture;
  0 leaves the frame exactly as it was.

Worked entry, in the composition's "finish":

```json
{
  "id": "example",
  "kind": "posterise",
  "props": {
    "levels": 5,
    "soft": 0.1,
    "mode": "colour",
    "strength": 1
  }
}
```

## ink-edge (finish)

Use for: Draws ink outlines along the edges of the picture, and can flatten
the tones under them: a cel or comic-panel look.
Never for: Soft, out-of-focus or very noisy footage (every speck becomes a
line), or a width above 4 px on small text.

Properties:

- `threshold` (number, 0 to 0.6, default 0.12): Edge strength below which no
  ink is drawn, 0 to 0.6.
- `width` (number, 1 to 6, default 2): Line width in pixels at 1080 wide.
- `flatten` (number, 0 to 1, default 0.5): Share of the tones flattened to
  four steps under the lines.
- `ink` (colour #rrggbb, default "#1b2a41"): Line colour.
- `strength` (number, 0 to 1, default 1): Share of the look over the picture;
  0 leaves the frame exactly as it was.

Worked entry, in the composition's "finish":

```json
{
  "id": "example",
  "kind": "ink-edge",
  "props": {
    "threshold": 0.12,
    "width": 2,
    "flatten": 0.6,
    "ink": "#1b2a41",
    "strength": 1
  }
}
```
