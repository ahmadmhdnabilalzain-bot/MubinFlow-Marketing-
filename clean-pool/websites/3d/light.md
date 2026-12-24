# 3D: Light: environment, key and contact shadow

## D4. Real light: environment, key
Flat grey 3D is almost always missing an environment: metal and glass
have nothing to reflect. Two ways, both measured here:
- No file: `RoomEnvironment`, with H5's own exposure and key figures.
- A photographed studio (CC0 HDRI, 1k is enough; ours is 1.6 MB):
```js
const hdr = await new HDRLoader().loadAsync('studio.hdr');
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromEquirectangular(hdr).texture;
scene.environmentIntensity = .9;
hdr.dispose(); pmrem.dispose();
const key = new THREE.DirectionalLight(0xffe4c4, 2.2); // warm
key.position.set(-1.2, 2.6, 1.4);   // one side, above, in front
```
Loader: `three/addons/loaders/HDRLoader.js`. These figures go with that
HDRI and AgX; H5's go with its room. Do not mix the two sets.

Light for the mood, keeping one clear key:

| Look | env | key | key from |
|---|---|---|---|
| Product by day | .9 | 2.2 | front left, high |
| Glass and liquid | 1.0 | 1.6 | behind right, high |
| Cloth close-up | .55 | 2.6 | hard from one side |
| Evening, own glow | .25 | .7 | high, plus warm point lights |

A key from the side or behind shows texture and edges. The ground
is the brand's dark or warm ground, never pure white (B8).

## D5. Contact shadow
Without it the thing floats (C45).
```js
key.castShadow = true;
key.shadow.mapSize.setScalar(phone ? 1024 : 2048);
key.shadow.radius = 6; key.shadow.bias = -0.0002;
key.shadow.normalBias = .01;
Object.assign(key.shadow.camera, { left: -1.2, right: 1.2, top: 1.6,
  bottom: -1.2, near: .5, far: 8 }); // tight box = sharp shadow
const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20),
  new THREE.ShadowMaterial({ opacity: .45 }));   // .3 on a light ground
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
model.traverse(o => { if (o.isMesh)
  o.castShadow = o.receiveShadow = true; });
```
Clear glass casts no shadow (`castShadow=false`); its liquid does.

## D32. In a real place (`room.html`)
- Flame: `PointLight(0xff9b45, .5, 4, 2)` casting (512 phone, 1024),
  bias -.004. Its flicker: two sine waves that never line up, scale and
  power moved by a few per cent; still under reduced motion.
- Window: `SpotLight` with a canvas of panes as its `map`, angle .46.
- Day to dusk on scroll: sun white to amber, environment .75 to .1,
  exposure 1.15 to .95, wall tint pale to clay. Two palettes, one set.
- A flame card with a black ground: `AdditiveBlending`, no depth write.
- Set `shadow.autoUpdate = false` and ask for an update when p changes.
