// Studio + still life + post, shared by the path demos.
import { PointLight, Vector3 } from 'three';
import { studio } from '../lib/scene-kit.js';
import { buildSet } from './objects.js';
import { makePost } from './post.js';

export async function buildWorld() {
  const s = await studio();
  const hero = await buildSet(s.renderer.capabilities.getMaxAnisotropy());
  s.scene.add(hero);
  // The lantern's flame: a warm point light that only the dusk key opens.
  const lamp = new PointLight('#ffb25a', 0, 7, 1.6);
  const lp = hero.userData.parts.lantern.position;
  lamp.position.set(lp.x, 0.62, lp.z + 0.1);
  s.scene.add(lamp);
  s.lights.lamp = lamp;
  const post = makePost(s.renderer, s.scene, s.camera, s.tier);
  const resize = () => post.size(s.renderer.domElement.clientWidth,
    s.renderer.domElement.clientHeight);
  addEventListener('resize', resize);
  resize();
  return { ...s, hero, post, centre: new Vector3(0.3, 0.95, 0.2) };
}

// Subject parts by chapter: 'all' or a list of part names.
export function subjectOf(hero, subject) {
  if (subject === 'all') return hero;
  return subject.map((n) => hero.userData.parts[n]);
}
