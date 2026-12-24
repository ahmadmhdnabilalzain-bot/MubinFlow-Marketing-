# Studio look: HDRI, tone map, lights, floor, shadows

Verified: 2026-12-14

When you need X, read from the line of Y: the code is under "Minimal
code"; the numbers are under "Settings".

## Technique

Light every scene from one HDRI through PMREM, add one key and one rim
light, map tones with Neutral (or AgX), and ground objects with a
contact-shadow decal over a blurred reflective floor.

## Who uses it

Lusion ships a matcap `.exr` and packed base, normal and ARM textures,
on one fixed canvas [S39216]. Its tiles read as lit, soft objects on a
pale field. The lab demo `01-studio` copies the intent, not the code.

## Minimal code

```js
renderer.outputColorSpace = SRGBColorSpace;
renderer.toneMapping = NeutralToneMapping;
const pmrem = new PMREMGenerator(renderer);
const hdr = await new HDRLoader().loadAsync('/hdr/studio_1k.hdr');
hdr.mapping = EquirectangularReflectionMapping;
scene.environment = pmrem.fromEquirectangular(hdr).texture;
scene.environmentIntensity = 0.9;
hdr.dispose(); pmrem.dispose();
const key = new DirectionalLight('#fff3e6', 2.4);
key.position.set(-4, 6, 5);
const rim = new DirectionalLight('#cfe0ff', 2.8);
rim.position.set(5, 3.5, -5);
```

Contact shadow: render everything above the floor with a depth
override from below, blur twice, draw as a decal at y = 0.004
(after the three.js example webgl_shadow_contact [unverified]). Call
`render(scene)` after
objects move.

Reflective floor: `Reflector` with a custom shader that blurs 24 taps,
clamps each tap to 1.4 and fades to the backdrop colour by radius
[S39212]. Not buildable today: the build refuses a floor plane with no
picture (5ad), so the camera starter has none.

## Settings that matter

- `environmentIntensity` 0.9 with the 1k studio HDRI. One build set
  it to 0.14 and the scene went dull; below 0.6 PBR metal turns grey
  [judgment].
- HDRI size 1k (1.6 MB .hdr) is enough for reflections; 2k is 6.3 MB
  [S39221].
- Neutral tone mapping keeps brand colours true; ACES shifts blues
  [judgment].
- Key 2.4, rim 2.8, fill 0.35; camera fov 30 (a long lens reads as
  product photography) [judgment].
- Contact shadow: res 512 (256 on phones), blur 3, darkness 1.6,
  opacity 0.7 [judgment].
- Floor: strength 0.12, blur 0.03, fade to the backdrop by 85% of the
  radius, mirror target 256 to 512 px. It must read as a soft satin
  floor; at 0.32 with blur 0.012 a saturated blue object bled a bright
  sharp column down the page [judgment].
- Copy never sits over or under an object: fit the objects into the
  band below the copy block (see portrait fit), at every width.

## Failure it prevents

- Flat grey look: no environment, so metal and glass reflect nothing.
- Floating objects: no contact shadow, or the shadow decal clears to
  an opaque colour (set clear alpha to 0 during the shadow pass).
- A visible floor edge: tone mapping on the floor shader changes the
  plain ground colour; leave tone mapping out of that shader.
- A sparkle trail in the reflection: unclamped taps on small highlights.
- A hard mirror: strength above about 0.2 or blur under 0.02 repeats
  every bright object, sharp, on the floor.

## Phone version

Floor off on the low tier (`floor.visible = false`), shadow res 256,
no mirror target. Keep the environment: it is the cheapest quality.

## Sources

[S39212] three.js r187. [S39213] WebGLRenderer. [S39216] Lusion.
[S39221] Poly Haven files. [S39211] licence.
