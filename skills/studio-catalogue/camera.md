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

## shot (camera move)

Use for: One named camera move over a whole shot: push in, pull out, truck
left or right, pedestal up or down, or a slight roll. Planes at other depths
move by their own share, so a layered shot has parallax. Slow, ends at rest,
and the zoom needed to keep the picture covering the frame is worked out for
you (trucks, pedestals and rolls start already framed in). Give the move the
window of the whole shot: outside its window the camera is neutral.
Never for: A fast whip or a shake (see handheld); a pan or tilt that moves
every plane alike (the studio camera moves planes by depth, so a flat plate
truck is the nearest); text that must stay put (put it on a fixed track); a
push above 15 per cent.

Properties:

- `move` (one of push | pull | truck-left | truck-right | pedestal-up |
  pedestal-down | roll-left | roll-right, default "push"): The move: push in,
  pull out, truck, pedestal or roll, with its direction.
- `amount` (number, 0.2 to 15, default 6): Push and pull: per cent of scale.
  Truck and pedestal: per cent of the width travelled. Roll: degrees (2 at
  most).
- `curve` (one of ease-out | ease-in-out, default "ease-out"): ease-out
  settles at rest; ease-in-out also starts gently.
- `nearest` (number, 0.25 to 20, default 1): The smallest depth of any track
  the camera moves; the covering zoom is worked for it.

Worked entry, in "camera.moves":

```json
{
  "id": "example",
  "kind": "shot",
  "from": 0,
  "to": 119,
  "props": {
    "move": "push",
    "amount": 6,
    "curve": "ease-out",
    "nearest": 1
  }
}
```

## parallax (camera move)

Use for: A slow push with a sideways truck for a layered shot. Each track is
moved by its own depth, so the foreground travels furthest, the hero less, the
ground least: the planes slide against each other and the picture gains depth.
Depths to use: foreground 0.7, hero 1, mid 1.6, far 3.3 (PLANE_DEPTHS). The
covering zoom is worked for the nearest plane so no plate shows its edge.
Never for: A single flat picture with no planes (use shot); planes that
overlap with hard cut-out edges and no gap fill; a hero plane placed farther
than the ground (the hero must never move less than the ground).

Properties:

- `push` (number, 0 to 8, default 5): Per cent of scale gained by the end, at
  depth 1.
- `truck` (number, -80 to 80, default 30): Pixels the camera trucks right over
  the move, at depth 1; negative trucks left. Study range 0 to 40.
- `curve` (one of ease-out | ease-in-out, default "ease-in-out"): Curve of the
  move.
- `nearest` (number, 0.25 to 20, default 0.7): The smallest depth of any
  plane; the covering zoom is worked for it.

Worked entry, in "camera.moves":

```json
{
  "id": "example",
  "kind": "parallax",
  "from": 0,
  "to": 149,
  "props": {
    "push": 6,
    "truck": 36,
    "curve": "ease-in-out",
    "nearest": 0.7
  }
}
```

## dolly-zoom (camera move)

Use for: The dolly zoom: the subject holds its size while the world behind it
swells (the camera backs away and the lens zooms in) or collapses. Built for a
layered shot: put the subject on a fixed track, which the camera never moves,
and the backdrop on a track of depth "plane"; the backdrop is moved by the
exact dolly-zoom law for that depth.
Never for: A subject on a moved track (it would not hold its size); a single
flat picture with no subject plane; a calm brand (it is a beat of unease or
reveal, once in a piece); more than one backdrop depth where the look must be
exact.

Properties:

- `ratio` (number, 0.6 to 1.6, default 1.4): Final camera distance over the
  first: above 1 the backdrop swells, below 1 it collapses.
- `plane` (number, 1.2 to 8, default 2): Depth of the backdrop track, in
  subject distances (the subject is at 1).
- `curve` (one of ease-out | ease-in-out, default "ease-in-out"): Curve of the
  move.
- `bleed` (number, 1 to 1.6, default 1): How much larger than the frame the
  backdrop is drawn; needed only when ratio is below 1.

Worked entry, in "camera.moves":

```json
{
  "id": "example",
  "kind": "dolly-zoom",
  "from": 0,
  "to": 59,
  "props": {
    "ratio": 1.6,
    "plane": 2,
    "curve": "ease-in-out",
    "bleed": 1
  }
}
```

## handheld (camera move)

Use for: A camera that is never quite still: slow drift and breath, a hair of
roll, as if held by hand, and optionally one hit that shakes and settles.
Seeded, so the same numbers give the same shot. It fades in and out at the
ends of its window, and the covering zoom is worked for the movement. Keep
type on a fixed track.
Never for: Anything over copy or a logo (put those on a fixed track and keep
the amplitude under 1 per cent); a looping full-frame wobble; a picture that
must read as locked off.

Properties:

- `amplitude` (number, 0.1 to 1, default 0.4): Drift in per cent of the width,
  at depth 1 (1 at most: more reads as shake).
- `speed` (number, 0.5 to 3, default 1.2): Base rate in hertz.
- `octaves` (whole number, 1 to 3, default 2): Layers of movement, 1 to 3.
- `roll` (number, 0 to 0.5, default 0.15): Degrees of roll at most.
- `seed` (whole number, 0 to 99999, default 1): Seed: the same seed gives the
  same shot.
- `fade` (whole number, 0 to 60, default 15): Frames the effect takes to
  arrive and to leave.
- `impact` (number, 0 to 3, default 0): Extra per cent of the width for one
  hit; 0 for none.
- `impactAt` (number, 0 to 1, default 0.5): Where in the window the hit lands,
  0 to 1.
- `nearest` (number, 0.25 to 20, default 1): The smallest depth of any track
  the camera moves; the covering zoom is worked for it.

Worked entry, in "camera.moves":

```json
{
  "id": "example",
  "kind": "handheld",
  "from": 0,
  "to": 119,
  "props": {
    "amplitude": 0.4,
    "speed": 1.2,
    "octaves": 2,
    "roll": 0.15,
    "seed": 7,
    "fade": 15,
    "impact": 0,
    "impactAt": 0.5,
    "nearest": 1
  }
}
```

## focus-pull (camera move)

Use for: A rack focus: one plane sharp, the others softly blurred by their
distance from it, and focus moves from one plane to another in a short pull,
holding before and after. The blur is by depth (a plane twice as far from the
focus is twice as soft), not one flat blur. Does not move the picture.
Never for: Blur on text the viewer must read (keep type on a fixed track,
which is never blurred); a focus pull with no change of subject; a single flat
plane (there is no depth to blur).

Properties:

- `from` (number, 0.25 to 20, default 3): Depth sharp at the start (the depth
  of a track).
- `to` (number, 0.25 to 20, default 1): Depth sharp at the end.
- `aperture` (number, 1 to 60, default 12): Pixels of blur for each unit of
  the distance |1/depth - 1/focus| (60 at most; 30 px is the most any plane
  may blur at 1080 wide).
- `pull` (whole number, 12 to 24, default 18): Frames the pull takes, 12 to
  24.
- `hold` (whole number, 0 to 120, default 15): Frames held on the first plane
  before the pull.
- `nearest` (number, 0.25 to 20, default 1): The smallest depth of any track;
  the blur limit is measured for it.
- `farthest` (number, 0.25 to 20, default 3): The largest depth of any track.

Worked entry, in "camera.moves":

```json
{
  "id": "example",
  "kind": "focus-pull",
  "from": 0,
  "to": 89,
  "props": {
    "from": 3,
    "to": 1,
    "aperture": 12,
    "pull": 18,
    "hold": 20,
    "nearest": 1,
    "farthest": 3
  }
}
```
