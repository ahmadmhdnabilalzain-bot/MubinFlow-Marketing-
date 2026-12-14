# AR on the web: model-viewer, Quick Look, Scene Viewer, WebXR

Verified: 2026-12-14 (model-viewer 4.4.0 run here; vendor pages read).

Use when: a shop, showroom or property client wants "see it in your
room" on a phone. Not for: a hero 3D scene (see the real-time 3D
index, `../w1/index.md`) or a full configurator
(`../w1/3d-configurator-site.md`); AR is one button on top of those.

Map: paths from "The three AR paths"; files from "Asset rules";
failures from "Traps"; the choice from "Choosing".

## The three AR paths

- iPhone and iPad: Quick Look shows a USDZ (or `.reality`) file in
  Safari and in the built-in apps. [S11203]
- Android: Scene Viewer, a Google app feature, shows a web-hosted model
  in AR on an ARCore device with Android 7.0 or later and current
  Google Play Services for AR; with no ARCore it falls back to a 3D
  viewer. [S11204]
- WebXR: the AR session stays inside the browser, so page DOM can show
  in AR and the model is not downloaded twice. It needs HTTPS, and in
  an iframe the `xr-spatial-tracking` permission. It is not Baseline
  (limited availability). [S11205][S11206]
- Rule: use `<model-viewer>` (Apache-2.0, 4.4.0) with `ar` and
  `ar-modes="webxr scene-viewer quick-look"`; it picks the path per
  device. [S11205]
- Ran here: model-viewer 4.4.0 with a 384-byte GLB in Chrome for
  Testing under Playwright: the element defined, `loaded` true,
  `modelIsVisible` true, `canActivateAR` false on desktop and
  `ar-status` `not-presenting`. A desktop test proves the viewer and
  the fallback, not AR; AR needs a real phone. [judgment]
- Weight: `model-viewer.min.js` is 1,069,272 bytes raw and 289,766
  gzip. Load it on interaction or when the block nears the viewport,
  never in the head of every page. [judgment]

## Asset rules

- Rule: ship one GLB. With no `ios-src`, Quick Look gets a USDZ
  generated in the browser when the user taps AR; the generated file
  does not support animation yet. Supply `ios-src` (a `.usdz` or
  `.reality` file) when you need animation or exact materials. [S11205]
- Starting point: real-world scale in metres, origin at the base
  centre, one material per part, textures in the glTF budget of
  `../w1/3d-gltf-pipeline.md`. Do not repeat that file here.
- `ar-scale="fixed"` stops users resizing the object and applies to
  all three paths; use it for anything sold by size (a sofa, a tyre).
  [S11205]
- `ar-placement="wall"` for art and fixtures; the default is floor.
  [S11205]
- `xr-environment` uses estimated room lighting in WebXR mode only; it
  does nothing in Quick Look or Scene Viewer. [S11205]
- Quick Look can add an Apple Pay button, a custom banner and an audio
  track; they are native features and none of the page's DOM flows into
  Quick Look or Scene Viewer, only into WebXR. [S11203][S11205]
- Scene Viewer modes: `ar_preferred` starts in AR with a switch to 3D;
  `3d_preferred` starts in 3D; `3d_only` never offers AR. [S11204]

## Traps

- Trap: testing AR only on a desktop. The AR button is hidden on
  devices that cannot do it, so a green desktop run says nothing.
  Test one iPhone and one ARCore Android phone, or say it was not done.
- Trap: a model that is right in the 3D view and tiny or huge in AR.
  The unit is the metre; check with a known-size object (a 1 m cube).
- Trap: the AR button on a page whose model is not loaded. Wire it to
  the `load` event; show a still image first (poster) so the block is
  never empty. [judgment]
- Trap: WebXR in an iframe without `allow="xr-spatial-tracking"` on the
  frame; the button never appears. [S11205]
- Trap: `<model>` (Safari in visionOS 26) is not for phones; do not
  build the site on it. [S11203]
- Trap: AR for a product that cannot be placed in a room (a service, a
  menu). Use a normal viewer or photographs.

## Choosing

- One product, a shop wants AR on the page: model-viewer. Not the near one:
  R3F plus own WebXR costs weeks and still lacks Quick Look.
- Furniture or fit-out sold by size: model-viewer, `ar-scale="fixed"`. Not the
  near one: free scaling makes the size claim false.
- Branded 3D page, AR as an extra: R3F page plus a model-viewer button. Not
  the near one: one viewer cannot do both jobs well.
- Animated AR, Apple Pay in AR: model-viewer with `ios-src`. Not the near one:
  generated USDZ has no animation.
- Property or art on a wall: `ar-placement="wall"`. Not the near one: floor
  placement is wrong.
- Product that never sits in a room: no AR. Not the near one: a viewer or
  photos serve it.

Misfit: AR for a client whose users are mostly on desktop; the button
never shows. Read the analytics first. Needs the owner: a paid 3D
scanning or modelling service (nothing bought here).

## Quality gate

- AR tried on one iPhone and one ARCore phone, or the gap stated.
- Real-size check with a known object; `ar-scale` chosen on purpose.
- Poster and `alt` set; the 1 MB script loads late.
- GLB inside the weight budget; `ios-src` present only if needed.
- Desktop and non-AR phone show a 3D viewer, not an empty box.

## Choosing

- **model-viewer with AR, or R3F**: model-viewer for one object seen in
  the room; R3F only if the page is itself 3D or the product is
  configured. Does not fit a desktop-heavy audience.
