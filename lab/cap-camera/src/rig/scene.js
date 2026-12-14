// Studio + still life + post, shared by the path demos.
import { Vector3 } from 'three';
import { studio } from '../lib/scene-kit.js';
import { materialSet } from '../lib/materials.js';
import { buildStillLife } from '../lib/hero.js';
import { makePost } from './post.js';

export async function buildWorld() {
  const s = await studio();
  const hero = buildStillLife(materialSet());
  s.scene.add(hero);
  const post = makePost(s.renderer, s.scene, s.camera, s.tier);
  const resize = () => post.size(s.renderer.domElement.clientWidth,
    s.renderer.domElement.clientHeight);
  addEventListener('resize', resize);
  resize();
  return { ...s, hero, post, centre: new Vector3(0.45, 0.9, 0.3) };
}

// Subject parts by chapter: 'all' or a list of part names.
export function subjectOf(hero, subject) {
  if (subject === 'all') return hero;
  return subject.map((n) => hero.userData.parts[n]);
}
