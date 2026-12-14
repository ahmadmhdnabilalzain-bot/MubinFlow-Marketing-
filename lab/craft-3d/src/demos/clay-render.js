// Clay-style still: matte white, one soft key, black ground. Rendered
// offline by tools/clay.mjs; the site ships the JPEGs, not the scene.
import {
  Mesh, MeshStandardMaterial, SphereGeometry, TorusGeometry,
} from 'three';
import { studio } from '../lib/scene-kit.js';
import { plate, pill, puck, slab } from '../lib/shapes.js';
import { ground } from '../lib/hero.js';

const which = +(new URLSearchParams(location.search).get('obj') || 0);
const s = await studio({ bg: '#0a0a0a' });
const { renderer, scene, camera, shadows, lights, floor } = s;
const clay = new MeshStandardMaterial({ color: '#efeee9', roughness: 0.88 });
const geos = [puck(1, 0.7, 0.2), pill(0.55, 1.1), slab(1.5, 1.5, 0.5, 0.18),
  new SphereGeometry(0.9, 96, 48), new TorusGeometry(0.8, 0.32, 48, 128),
  plate(1.7, 1.1, 0.4, 0.3, 0.1)];
const o = new Mesh(geos[which % geos.length], clay);
if (which % 6 === 4) o.rotation.x = Math.PI / 2.4;
if (which % 6 === 1) o.rotation.z = 0.5;
scene.add(ground(o));
scene.environmentIntensity = 0.45;
lights.key.intensity = 2.8; lights.rim.intensity = 1.2;
floor.visible = false;
camera.position.set(0, 2.2, 6.2);
camera.lookAt(0, 0.6, 0);
shadows.render(scene);
renderer.render(scene, camera);
window.__ready = true;
