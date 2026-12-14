# Portrait fit: frame from the bounding box

Verified: 2026-12-14

## Technique

Never hand-place the camera for a phone. Fit the object's bounding box
into a free band of the viewport: it cannot be cropped and cannot sit
under text. Copy never sits over or under a 3D object, at any width:
fit into the band below the copy block. Demos: `08-phone`, and every
demo at 375.

## Who uses it

Umbrel serves a separate portrait hero (`console-portrait.webm`) next
to the wide one [S39220]; Apple serves `small.mp4` under 735 px
[S39218]. Both re-compose for portrait rather than scale down.

## Minimal code

```js
const rect = fitObject(camera, hero, target, dir, {
  margin: 0.05,
  band: portrait ? [-0.96, 0.5] : [-0.9, 0.95],  // NDC y range free
  xband: portrait ? [-1, 1] : [-0.2, 1],         // NDC x range free
});
```

`fitObject` (`src/lib/fit.js`): project the eight box corners; binary
search the camera distance until all fit inside the band minus the
margin; pan the look-at so the box centre lands at the band centre;
repeat four times. Then test against the DOM:

```js
const copy = document.querySelector('.copy').getBoundingClientRect();
const clear = px.top >= copy.bottom - 2 || px.left >= copy.right - 2;
const inside = px.left >= 0 && px.right <= w && px.top >= 0
  && px.bottom <= h;
```

## Settings that matter

- Band: text owns the top 35 to 40% in portrait (NDC top 0.5), and
  the left 38% on desktop (xband starts at -0.2) [judgment].
- Margin 0.05 NDC; camera elevation 0.34 in portrait, 0.22 on desktop.
- Refit on resize and on orientation change; never fit once at load.
- Recompute with the canvas `clientWidth` and `clientHeight`, not
  `innerWidth`.
- The result goes to `data-ok` so a script can fail the build.

## Failure it prevents

Cropped phone compositions; objects under the headline; a composition
tuned at 1440 and simply scaled.

## Phone version

This is the phone version. Measured in the lab at 375x812: object
width 640 of 750 device px, `cropped false`, `under text false`.
Honest limit: width-bound scenes leave empty space above the object;
widen the object or lift the text band rather than zoom past the edge.

## Sources

[S39220] Umbrel. [S39218] Siri. [S39212] three.js r187 projection.
