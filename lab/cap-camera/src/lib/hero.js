// The shared still life: five objects, one material set, on a floor.
import { Box3, Group, Mesh, Vector3 } from 'three';
import { pill, plate, puck, slab } from './shapes.js';
import { SphereGeometry } from 'three';

// Drop an object so its lowest point touches y = 0.
export function ground(obj) {
  obj.updateMatrixWorld(true);
  const box = new Box3().setFromObject(obj);
  obj.position.y -= box.min.y;
  return obj;
}

const mesh = (geo, mat) => {
  const m = new Mesh(geo, mat);
  return m;
};

export function buildStillLife(m) {
  const g = new Group();
  const puckMesh = mesh(puck(0.95, 0.55, 0.14), m.satin);
  puckMesh.position.set(-1.45, 0, 0.25);
  const backdrop = mesh(plate(1.7, 2.3, 0.28, 0.4, 0.06), m.blue);
  backdrop.position.set(0.45, 0, -0.9);
  backdrop.rotation.y = 0.22;
  ground(backdrop);
  const glass = mesh(pill(0.46, 1.1), m.glass);
  glass.position.set(0.55, 0, 0.55);
  glass.rotation.z = 0.06;
  ground(glass);
  const card = mesh(slab(1.7, 2.2, 0.07, 0.035), m.paper);
  card.position.set(2.15, 0, 0.1);
  card.rotation.set(-0.1, -0.35, -0.06);
  ground(card);
  const ball = mesh(new SphereGeometry(0.5, 64, 32), m.ink);
  ball.position.set(-0.35, 0, 1.55);
  ground(ball);
  g.add(puckMesh, backdrop, glass, card, ball);
  g.userData.parts = { puckMesh, backdrop, glass, card, ball };
  return g;
}

export const centre = new Vector3(0.45, 0.9, 0.3);
