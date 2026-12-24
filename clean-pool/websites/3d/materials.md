# 3D: Real materials: metal, glass, liquid, cloth, lamps

## D6. Real materials
A GLB arrives with `MeshStandardMaterial`, or `MeshPhysicalMaterial` when
it uses glass, cloth sheen or clear coat. Change them by NAME:
`o.material.name`. Print the names first. Then look, because exports lie:
our camera's lens glass arrived as flat 0.8 grey and read as a white
plug. Fix:
`m.color.set(0x0a0d14); m.roughness = .03;`

**Metal.** `metalness=1`, `roughness` .2 polished, .3 brushed, .5 satin.
Its colour is the reflection tint. Needs the environment.

**Glass.** Physical material, `transmission=1`, `roughness=.04`,
`ior=1.5`, `thickness=.04` (model units), a faint
`attenuationColor` with `attenuationDistance=.6`. Behind it must be an
opaque `scene.background` (H5) and ideally a soft brand-toned gradient,
so the edges have something to bend:
```js
const card = document.createElement('canvas');
card.width = 4; card.height = 256;       // then draw a vertical gradient
const sweep = new THREE.CanvasTexture(card);  // dark, warm band, dark
sweep.colorSpace = THREE.SRGBColorSpace; scene.background = sweep;
```
**Thin glass panes** (a lantern's sides): cheaper and clearer than
transmission: `transparent=true`, `opacity=.18`, `roughness=.05`,
`depthWrite=false`, no shadow cast.
**Liquid** (weak live; film if it is the point). A second mesh inside the
glass: `transmission` kept,
`ior=1.33`, `thickness` about its width (.25), casts the shadow.

**Cloth: live 3D is weak at it** (`place.md` D30). A near view needs a
scanned weave at real scale; a smooth shade reads as plastic, and ours
did. If cloth is the product, use stills or film. For a small part:
**Cloth settings.** `roughness=.92`, `sheen=1`, `sheenRoughness=.6`, a pale
`sheenColor` (soft rim light), and a woven grain as `bumpMap` if the
model has none. Keep any glow low (`emissiveIntensity=.12`) or the weave
disappears. UVs vary wildly: ours span 8 x 3, so size the repeat from
the span: `bump.repeat.set(3 / spanU, 2 / spanV)`. A weave is a grain on
a real surface; it is not a drawing of a thing.

**Leather, rubber, painted parts.** Trust the maps in the file
(`map`, `normalMap`, `roughnessMap`); do not override roughness.

**Screens and lamps** (a cloth shade needs more: `evening.md`). `emissive` plus
`emissiveIntensity` 1 to 2. Over
that they burn to white.
