# Things that fall, collide and can be thrown

Road: Rapier (`@dimforge/rapier3d-compat`). It is heavy (about 1.6 MB
gzipped, its engine travels inside the script): load it after the first view,
and only where the physics is the point. A tap throws the balls up.

```js physics.js
import RAPIER from '@dimforge/rapier3d-compat';
import { stage } from './stage.js';
const { THREE, r, scene, camera, fit, canvas } = stage('#1a2420');
fit(14, 1);
await RAPIER.init();
const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
world.createCollider(RAPIER.ColliderDesc.cuboid(6, .1, 6)
  .setTranslation(0, -.1, 0));
const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40),
  new THREE.MeshStandardMaterial({ color: '#22302b', roughness: .9 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const looks = ['#d9c3a0', '#a34a33', '#e8e2d6', '#4f6b5c'].map((color, i) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: .25 + i * .15,
    clearcoat: .6 }));
const ball = new THREE.SphereGeometry(.55, 40, 24);
const bodies = Array.from({ length: 26 }, (_, i) => {
  const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic()
    .setTranslation(Math.sin(i * 2.4) * 2.2, 1 + i * .2,
      Math.cos(i * 2.4) * 1.2).setLinearDamping(.3));
  world.createCollider(RAPIER.ColliderDesc.ball(.55)
    .setRestitution(.35), body);
  const mesh = new THREE.Mesh(ball, looks[i % 4]);
  mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh);
  return { body, mesh };
});
canvas.addEventListener('pointerdown', () => bodies.forEach(({ body }) => {
  const t = body.translation();
  body.applyImpulse({ x: -t.x * .8, y: 5, z: -t.z * .8 }, true);
}));
let then = 0, owed = 0;
r.setAnimationLoop((ms) => {
  // fixed steps by the clock: a slow phone falls at the same speed
  owed += Math.min((ms - then) / 1000, .1); then = ms;
  while (owed > 1 / 60) { world.step(); owed -= 1 / 60; }
  for (const { body, mesh } of bodies) {
    mesh.position.copy(body.translation());
    mesh.quaternion.copy(body.rotation());
  }
  r.render(scene, camera);
});
```
