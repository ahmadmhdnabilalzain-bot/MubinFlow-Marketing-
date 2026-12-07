# Studio catalogue: Transitions and joins

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## dissolve (join)

Use for: An eased cross-fade from one clip to the next: the quiet join for a
change of scene or of thought, with no motion of its own.
Never for: A change that should feel like a cut with energy, or two clips of
text that must not overlap on screen (they would show on top of each other
halfway).

Properties:

- `ease` (one of linear | standard | sineInOut | decelerate | accelerate,
  default "sineInOut"): Curve of the fade.

Worked entry, in the composition's "joins" (clips "clip-a" and "clip-b" are on
the tracks):

```json
{
  "id": "example",
  "kind": "dissolve",
  "out": "clip-a",
  "in": "clip-b",
  "at": 60,
  "frames": 12,
  "props": {
    "ease": "sineInOut"
  }
}
```

## whip-blur-push (join)

Use for: A fast push: the old picture is dragged out of the frame on a
directional blur and the next arrives on the same blur, settles, and comes to
rest slightly larger than it finishes.
Never for: A serious, medical or financial piece (use dissolve); a whip at
every cut (one hero join a piece); text on screen during the window, because
nothing is read through a blur.

Properties:

- `way` (one of forward | back | up | down, default "forward"): Where the new
  picture comes from: forward (the end of the line), back, up or down.
- `reading` (one of ltr | rtl, default "ltr"): Reading direction of the piece:
  an Arabic piece mirrors forward and back.
- `blur` (number, 0 to 120, default 70): Peak blur in pixels along the travel,
  at the fastest frame.
- `settle` (number, 0 to 0.12, default 0.04): How much larger the new picture
  starts, as a share; it lands at its own size.

Worked entry, in the composition's "joins" (clips "clip-a" and "clip-b" are on
the tracks):

```json
{
  "id": "example",
  "kind": "whip-blur-push",
  "out": "clip-a",
  "in": "clip-b",
  "at": 90,
  "frames": 9,
  "props": {
    "way": "forward",
    "reading": "ltr",
    "blur": 70,
    "settle": 0.04
  }
}
```

## shape-wipe (join)

Use for: A geometric edge sweeps the frame and the next picture arrives behind
it: a circle opening from a point, an iris closing on one, a rectangle, a
clock sweep, a diagonal or slices. Set the origin on the product or the mark
so the wipe has a reason.
Never for: A wipe from nowhere (put x and y on something), a wipe over text
(hold text off screen through the window), or more than one hero join a piece.

Properties:

- `shape` (one of circle-open | circle-close | rect | clock | diagonal |
  slices, default "circle-open"): The edge: circle-open or circle-close
  (iris), rect, clock, diagonal, slices.
- `x` (number, 0 to 1, default 0.5): Origin across the frame, 0 left to 1
  right.
- `y` (number, 0 to 1, default 0.5): Origin down the frame, 0 top to 1 bottom.
- `feather` (number, 0 to 0.04, default 0.008): Softness of the edge as a
  share of the frame width; 0 is hard.
- `slices` (whole number, 2 to 8, default 4): Bars for the slices shape.
- `ease` (one of standard | decelerate | sineInOut | expoOut, default
  "standard"): Curve of the sweep.
- `settle` (number, 0 to 0.1, default 0.04): How much larger the new picture
  starts, as a share; it lands at its own size.

Worked entry, in the composition's "joins" (clips "clip-a" and "clip-b" are on
the tracks):

```json
{
  "id": "example",
  "kind": "shape-wipe",
  "out": "clip-a",
  "in": "clip-b",
  "at": 90,
  "frames": 14,
  "props": {
    "shape": "circle-open",
    "x": 0.5,
    "y": 0.45,
    "feather": 0.01,
    "slices": 4,
    "ease": "standard",
    "settle": 0.04
  }
}
```

## zoom-through (join)

Use for: The camera dives into the frame: the old picture scales up into a
point, softens and goes to light, and the next appears at that point, a little
large, and settles.
Never for: A change with no matched shape or bright point to dive into (it
reads as a zoom effect); repeated jumps; any text on screen through the
window.

Properties:

- `x` (number, 0.2 to 0.8, default 0.5): Point dived into, across the frame, 0
  to 1. Keep it in the middle third on a phone.
- `y` (number, 0.25 to 0.7, default 0.5): Point dived into, down the frame, 0
  to 1.
- `scale` (number, 1.4 to 2.4, default 2): How large the old picture grows
  before it goes.
- `arrive` (number, 1.05 to 1.8, default 1.4): How large the new picture is
  when it appears; it settles to its own size, so the dive seems to carry on
  through. Below 1 it would show the frame edge.
- `blur` (number, 0 to 24, default 14): Peak softness in pixels, at the
  middle.
- `flash` (number, 0 to 0.4, default 0.3): Light laid over the point at the
  middle, 0 to 0.4.
- `flashColor` (colour #rrggbb, default "#ffffff"): Colour of that light.

Worked entry, in the composition's "joins" (clips "clip-a" and "clip-b" are on
the tracks):

```json
{
  "id": "example",
  "kind": "zoom-through",
  "out": "clip-a",
  "in": "clip-b",
  "at": 90,
  "frames": 15,
  "props": {
    "x": 0.5,
    "y": 0.5,
    "scale": 2,
    "arrive": 1.4,
    "blur": 14,
    "flash": 0.3,
    "flashColor": "#ffffff"
  }
}
```

## cover-reveal-slide (join)

Use for: Panels that slide: the new picture slides over the old (cover), the
old slides off the new (reveal), or both move together with the old a little
slower (push), with a soft shadow on the edge that moves.
Never for: A change against the story direction; text on screen through the
window; energy beyond a clean chapter turn (use whip-blur-push).

Properties:

- `mode` (one of cover | reveal | push, default "cover"): cover, reveal or
  push.
- `way` (one of forward | back | up | down, default "forward"): Where the new
  picture comes from: forward (the end of the line), back, up or down.
- `reading` (one of ltr | rtl, default "ltr"): Reading direction of the piece:
  an Arabic piece mirrors forward and back.
- `drift` (number, 0 to 0.5, default 0.25): In cover, how far the old picture
  moves while it is covered, and in reveal how far the new one has to travel
  under the old, as a share of the frame; push ignores it.
- `shadow` (number, 0 to 1, default 0.7): Strength of the shadow the moving
  edge casts.
- `ease` (one of standard | decelerate | sineInOut | expoOut, default
  "standard"): Curve of the slide.

Worked entry, in the composition's "joins" (clips "clip-a" and "clip-b" are on
the tracks):

```json
{
  "id": "example",
  "kind": "cover-reveal-slide",
  "out": "clip-a",
  "in": "clip-b",
  "at": 90,
  "frames": 12,
  "props": {
    "mode": "cover",
    "way": "forward",
    "reading": "ltr",
    "drift": 0.25,
    "shadow": 0.7,
    "ease": "standard"
  }
}
```

## flash-and-leak (join)

Use for: A pass of light over a cut: the old picture is replaced by the new on
the brightest frame and the light falls away. A flash fills the frame; a leak
is a warm band that sweeps across it. The timing of the piece does not change.
Never for: A flash more than once in two seconds, or a peak above 60 per cent
(it is a hazard to some viewers, and a cheap one); a serious brand (use
dissolve).

Properties:

- `look` (one of flash | leak, default "leak"): flash fills the frame, leak is
  a warm band.
- `color` (colour #rrggbb, default "#ffb066"): Colour of the light, from the
  brand palette.
- `peak` (number, 0.15 to 0.6, default 0.5): Strongest the light gets, 0.15 to
  0.6.
- `cut` (number, 0.25 to 0.6, default 0.4): Where in the window the cut falls,
  on the peak.
- `x` (number, 0 to 1, default 0.5): Where across the frame a leak is centred
  at the cut.
- `blend` (one of screen | plus-lighter, default "screen"): How the light adds
  to the picture.

Worked entry, in the composition's "joins" (clips "clip-a" and "clip-b" are on
the tracks):

```json
{
  "id": "example",
  "kind": "flash-and-leak",
  "out": "clip-a",
  "in": "clip-b",
  "at": 90,
  "frames": 12,
  "props": {
    "look": "leak",
    "color": "#ffb066",
    "peak": 0.5,
    "cut": 0.4,
    "x": 0.5,
    "blend": "screen"
  }
}
```
