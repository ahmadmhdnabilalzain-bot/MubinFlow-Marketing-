# 3D: A lit lamp, and dusk turning to night by scroll

A glow set by one number looks like peach plastic. A lit shade is bright
near the light inside and falls off to both ends. Ran at both sizes:
`docs/verification/clean-pool/make-3d-live/dusk.html`.

## D24. The shade's falloff
Paint a 4 x 256 upright gradient (dark, mid, white at .62, mid) and use it
as the shade's `emissiveMap`, stretched ONCE over the part. Files often
tile their maps, so measure the UV box and set repeat and offset:
```js
const t = new THREE.CanvasTexture(gradientCanvas);
t.colorSpace = THREE.SRGBColorSpace; t.flipY = false;
t.repeat.set(1 / size.x, 1 / size.y);      // size, min: the UV box
t.offset.set(-min.x / size.x, -min.y / size.y);
m.emissive.set(0xffc27a); m.emissiveMap = t; m.needsUpdate = true;
```
Shade `emissiveIntensity` 1.25, inner core 2, a status ring .8 in the
same warm colour (a mint ring fought the palette). Cloth: `materials.md`.

## D25. The pool of light
`ShadowMaterial` cannot show light. Use a `MeshStandardMaterial` table
(`roughness:.85`), fog in the background colour so it has no edge, and
three point lights just outside the shade:
`PointLight(0xffa34a, .22, 2.5, 2)` at (.42,.22,.36), (-.42,.22,.28) and
(0,.22,-.5), for a lamp .6 high.

## D26. Change the light by scroll
One eased number, `t = p*p*(3-2*p)`, from the scroll (`animation.md`),
drives everything, so it runs both ways:

| Value | dusk | night |
|---|---|---|
| background and fog | ground | ground x .25 |
| table colour | ground x 5 | ground x 1.6 |
| `environmentIntensity` | .75 | .2 |
| key intensity | 2.2 | .5 |
| point lights | 0 | .22 |
| shade / core / ring glow | .03 / .04 / .1 | 1.25 / 2 / .8 |

No bloom was needed. Reduced motion: hold night, track `height:auto`.
