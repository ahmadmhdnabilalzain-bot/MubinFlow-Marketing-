# The shot `source` for `media_render`

Verified: 2026-12-15 against the 3D shot schema and its validator.

A 3D shot is data. For route `shot`, `source` is the shot written as
JSON text, at most 60,000 characters. You describe what stands in the
frame, how it is lit and how the camera moves; the renderer does the
rest. Units: centimetres, seconds, degrees. Y is up. The same shot and
`seed` give the same frames. A shot that breaks a rule is refused with
the field and the reason: fix those fields and render again.

## What a shot must hold

- `version`: the number `1`
- `name`: any text
- `seed`: a whole number from 0
- `canvas`: `width`, `height` (even, 16 to 4096), `fps` (1 to 120), `seconds`
  (above 0, at most 60)
- A film (draft or final) is never wider than 1920 px; cinematic film
  is 24 fps, other motion 30 to 60. Stills may be larger.
- `objects`: at least one object
- `environment`: `kind`: `studio` or `color` (`color`, `intensity` optional)
- `camera`: `position`, `lookAt`, `fov` (5 to 120)

No other key is accepted at any level: a misspelt field is a refusal.
Colours are `#rrggbb`. Points are three numbers `[x, y, z]`.

Optional keys: `surface`, `set`, `lighting`, `lights`, `simulation`,
`render`.

## Objects

Each has an `id` (lowercase letters, digits, `-`; unique), a `model`,
a `material`, a `physics` and a place.

- `model.kind`: only these are accepted. A thing is never built from
  shapes, so no other kind renders.
  - `glb`: a supplied or generated 3D model. `file` (the order's file
    reference), `size` (longest side in cm), `licence` and `source`
    (where the model came from). Use a model with a record only.
  - `text`: extruded type cut from a font file. `text`, `font` (the
    order's TTF or OTF file reference), `licence`, `source`, `size`,
    `depth`.
  - `panel`: a flat panel showing the client's own picture: `width`,
    `height`, `image` (the order's file reference), required.
- `material`: `baseColor` is required; `roughness`, `metallic`,
  `clearcoat`, `texture` (an order file reference) and others are
  optional, 0 to 1.
- `physics.mode`: `dynamic` falls and settles, `static`, or `none`
  (placed; `spinPerSecond` turns it, `[x, y, z]` in rad/s).
- Place: a `position`, or a `scatter` box (`center`, `size`) for a
  `count` above 1 (up to 2,000).
- A `dynamic` object needs a `surface` to land on.

## Light, set, camera

- Light: give `lighting` (a rig: `softbox`, `darkEdge`, `highKey`,
  `top`) or at least one entry in `lights` (`area`, `directional`,
  `point`, each with `position` and `intensity`). With neither, the
  shot is refused.
- `set`: `seamless` (needs `color`), `tabletop` (`material` is
  `paper`, `stone` or `darkGloss`) or `void`. A transparent render
  leaves the set out.
- `camera.frame`: `subjects` (object ids) and `fill` (0.1 to 1) keep
  the subject in a safe zone; the camera's `position` then gives only
  the direction. `push`, `orbit`, `dof` and `focusPull` add moves.
- `camera.position` and `lookAt` must differ. `dof.aperture` is a
  lens radius in cm, such as 0.05, never above 20.
- A `render.shutter` above 0 needs `motionBlurSamples` of 2 or more
  (the default is 8).

## A small valid shot

A supplied jar turning on a seamless dark floor, held in frame,
4 seconds, a portrait canvas. Replace `models/jar.glb` with the order's
own file reference.

```json
{
  "version": 1,
  "name": "jar-turn",
  "seed": 7,
  "canvas": { "width": 1080, "height": 1350, "fps": 30, "seconds": 4 },
  "objects": [
    {
      "id": "pack",
      "model": { "kind": "glb", "file": "models/jar.glb", "size": 12,
        "licence": "client-supplied", "source": "the client's order" },
      "position": [0, 6, 0],
      "spinPerSecond": [0, 1.57, 0],
      "material": { "baseColor": "#c9a24b", "roughness": 0.3,
        "metallic": 0.8 },
      "physics": { "mode": "none" }
    }
  ],
  "set": { "kind": "seamless", "color": "#1b1f2a", "colorTop": "#3a4256" },
  "lighting": { "rig": "softbox", "target": [0, 6, 0] },
  "environment": { "kind": "studio" },
  "camera": {
    "position": [0, 8, 40],
    "lookAt": [0, 6, 0],
    "fov": 35,
    "frame": { "subjects": ["pack"], "fill": 0.7 }
  }
}
```

Send it as the `source` string, with `route: "shot"`.

## The render call

`{ piece, route: "shot", source, mode, times? }`. The
[render page](media-render.md) has the modes and counts. For `stills`, `times`
are seconds into the shot. For `model`, send no `times`: only what the
shot holds is exported (not the floor, the set or the lights), in
metres, with materials kept and procedural bumps not baked. Read the
`draco` flag of the answer; never claim compression from a setting.

## Refusals you will meet

- `objects.<id>: count 5 needs a scatter box`
- `objects.<id>: dynamic objects need a surface`
- `lights: give at least one light or a lighting rig`
- `canvas: width and height must be even for video encoding`
- `camera: position and lookAt are the same point`
- `camera.frame: no object "<id>"`

Each names its field. Fix that field only, then render again. A
refused render still uses one of the renders of its mode (the count
of a task and of a piece), so check the shot against this page first.
