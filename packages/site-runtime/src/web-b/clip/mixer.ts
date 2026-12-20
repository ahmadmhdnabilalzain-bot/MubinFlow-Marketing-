// Which clip may play, and the one mixer a model owns. A clip is a
// glTF animation: node moves, skinned bones, morph-target weights.
// Over ten seconds it is not a scroll gesture any more, so it is
// refused with a reason, and the poster stays.
import {
  AnimationMixer, type AnimationClip, type Mesh, type Object3D,
} from "three";

export const MAX_CLIP_SECONDS = 10;

export interface ClipInfo {
  name: string; duration: number; tracks: number;
  morph: boolean;
}
export type ClipCheck =
  | { ok: true; clip: AnimationClip; info: ClipInfo }
  | { ok: false; reason: string };

export function describeClip(c: AnimationClip): ClipInfo {
  const names = c.tracks.map((t) => t.name);
  return {
    name: c.name, duration: c.duration, tracks: c.tracks.length,
    morph: names.some((n) => n.includes("morphTargetInfluences")),
  };
}

export function checkClip(c: AnimationClip,
  max: number = MAX_CLIP_SECONDS): ClipCheck {
  const info = describeClip(c);
  const tag = c.name || "clip";
  if (info.tracks === 0) {
    return { ok: false, reason: `${tag} has no tracks to scrub` };
  }
  if (!(info.duration > 0)) {
    return { ok: false, reason: `${tag} has no length` };
  }
  if (info.duration > max) {
    return { ok: false, reason: `${tag} runs ${info.duration.toFixed(1)} s,` +
      ` over the ${max} s limit` };
  }
  return { ok: true, clip: c, info };
}

// The named clip, or the first when no name is given.
export function pickClip(clips: AnimationClip[], name?: string,
  max: number = MAX_CLIP_SECONDS): ClipCheck {
  if (clips.length === 0) {
    return { ok: false, reason: "the model has no animation clip" };
  }
  const c = name === undefined ? clips[0] : clips.find((k) => k.name === name);
  if (!c) return { ok: false, reason: `no clip named ${name}` };
  return checkClip(c, max);
}

// One mixer per model: two blocks on the same model share it, so the
// two never fight over the same bones and weights. A use count lets
// the last block to leave free it.
const MIXERS = new WeakMap<Object3D, { m: AnimationMixer; uses: number }>();

export function mixerFor(root: Object3D): AnimationMixer {
  let e = MIXERS.get(root);
  if (!e) { e = { m: new AnimationMixer(root), uses: 0 };
    MIXERS.set(root, e); }
  e.uses++;
  return e.m;
}
export const hasMixer = (root: Object3D): boolean => MIXERS.has(root);

export function releaseMixer(root: Object3D): void {
  const e = MIXERS.get(root);
  if (!e || --e.uses > 0) return;
  e.m.stopAllAction();
  e.m.uncacheRoot(root);
  MIXERS.delete(root);
}

// What the model itself carries: skinned meshes and morph targets.
export function modelKinds(root: Object3D):
  { skinned: number; morph: number } {
  const k = { skinned: 0, morph: 0 };
  root.traverse((o) => {
    const m = o as Mesh & { isSkinnedMesh?: boolean };
    if (m.isSkinnedMesh) k.skinned++;
    if (m.morphTargetInfluences?.length) k.morph++;
  });
  return k;
}
