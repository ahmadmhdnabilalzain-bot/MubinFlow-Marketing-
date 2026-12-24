# 3D: Animation clips tied to the scroll

## D10. Animation clips tied to the scroll
A GLB may carry clips in `gltf.animations` (doors, lids, parts). Play one
with a mixer and set its TIME from the scroll, so it runs both ways. No
model of ours had a usable clip. One was authored once and exported INTO
the file (`clips.html`: `GLTFExporter.parseAsync(scene, {binary:true,
animations:[clip]})`), then loaded and played: three drawers of a CC0
chest, tracks `drawerName.position[z]` in metres. `room.html` scrubs
`chest.animations[0]`. A clip can also be written in code:
```js
const clip = new THREE.AnimationClip('show', 2, [ // or gltf.animations[0]
  new THREE.NumberKeyframeTrack('.rotation[y]', [0,1,2], [-.6,.15,1.2])]);
const mixer = new THREE.AnimationMixer(holder);
const action = mixer.clipAction(clip);
action.setLoop(THREE.LoopOnce); action.clampWhenFinished = true;
action.play();
const p = () => { const r = track.getBoundingClientRect();
  return Math.min(1, Math.max(0, -r.top/(r.height - innerHeight || 1))); };
// in step(): mixer.setTime(p() * (clip.duration - .001));
addEventListener('scroll', ask, { passive: true });
```
Page: a tall `.track` (320vh) with the stage `position:sticky;top:0`
(H2, `../build/scroll-scene.md`). The scroll is the visitor's own (B26). Change
the words by the same
number. Reduced motion: `p = 0` or the end state, and the track back to
`height:auto`; ran: one screen tall, nothing moves.
