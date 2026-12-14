# Materials: glass, satin metal, paper, lacquer, one set

Verified: 2026-12-14

## Technique

Define one `materialSet()` and use only it. Every surface is
`MeshStandardMaterial` or `MeshPhysicalMaterial`, lit by the same
environment. Demo: `02-materials`.

## Who uses it

Lusion's objects share one look across tiles: matt chalk, lacquer and
satin parts in one palette, lit from one environment [S39216].

## Minimal code

```js
glass: new MeshPhysicalMaterial({
  color: '#dfeaff', roughness: 0.04, transmission: 1,
  thickness: 0.9, ior: 1.45,
  attenuationColor: new Color('#9bb8ff'), attenuationDistance: 2.4,
}),
satin: new MeshStandardMaterial({
  color: '#c4c8d0', metalness: 1, roughness: 0.38 }),
paper: new MeshStandardMaterial({
  color: '#f3efe6', metalness: 0, roughness: 0.92 }),
ink: new MeshPhysicalMaterial({
  color: '#16181d', roughness: 0.42,
  clearcoat: 0.8, clearcoatRoughness: 0.18 }),
foil: new MeshStandardMaterial({
  color: '#e2b04a', metalness: 1, roughness: 0.3, envMapIntensity: 3,
  emissive: '#b07a18', emissiveIntensity: 0.75 }),
```

Consistency test (throws in development):

```js
scene.traverse((o) => {
  const m = o.material;
  if (m && !o.userData.unlit && !m.isMeshStandardMaterial
      && !m.isMeshPhysicalMaterial) throw new Error(m.type);
});
```

Mark studio furniture (floor shader, shadow decal) `userData.unlit`.

## Settings that matter

- Glass: `thickness` 0.5 to 1.2 and `attenuationColor`; without
  thickness it reads as a bubble [S39212]. Put something coloured
  behind it, or there is nothing to refract.
- Satin metal: metalness 1, roughness 0.3 to 0.45. Below 0.2 it
  mirrors the HDRI and looks chrome [judgment].
- Foil (gold stamp): metalness 1, roughness 0.3. A flat face looking
  at the camera mirrors the dark studio wall and goes black, so add a
  faint warm emissive; the bevel then catches the HDRI [judgment].
- Paper: roughness 0.9 or more, metalness 0, no clearcoat.
- Lacquer and paint: clearcoat 0.5 to 0.8, clearcoat roughness
  0.18 to 0.25.
- All maps for colour (`map`, `emissiveMap`) are sRGB; data maps
  (normal, roughness, ARM) stay linear [S39212].

## Failure it prevents

- Mixed materials: Basic and Lambert ignore the environment, so
  they sit on the scene like stickers.
- Black glass: transmission with no environment and no backdrop.
- Chrome plastic: roughness too low on metal.

## Phone version

Transmission re-renders the scene. Set
`renderer.transmissionResolutionScale = 0.5` on the low tier
[S39212], and keep at most one transmissive object in view.

## Sources

[S39212] three.js r187 (`transmissionResolutionScale`, physical
material). [S39216] Lusion.
