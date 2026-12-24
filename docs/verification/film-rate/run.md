# Frame rate of made films, 2026-12-24

Frame rate with the cut's holds (real join, real measure):

```
planned end card: passes, holds [{"from":4,"to":6,"name":"end card"}] at 24 
fps
unnamed freeze: refused: the film is outside the frame rate: freeze from 3.96 
s to 6 s: no new frame, and the shot list names no hold there
```

## Made-in-advance 3D and restyled clips

`tools/motion-true-rate.test.mjs` (real ffmpeg and rate measure, stand-in
render): both films hold 24 true frames; the scroll set keeps 60 phone
frames; a film that freezes is refused. The restyle cases are in
`tools/film-cut-rate.test.mjs`.

CPU time, real Blender 5.3 (bpy), `lantern.raw.glb`, studio lights, 16
samples, 4 cores, 4 frames measured and scaled up:

| set            | per frame | 120 frames (5 s) | core-minutes |
|----------------|-----------|------------------|--------------|
| desk 1920x1080 | 45 s      | about 90 min     | about 360    |
| phone 450x900  | 9 s       | about 19 min     | about 74     |

The desk set the maker renders today is 150 frames: about 112 minutes.

## A film that never moves

`tools/frame-rate.test.mjs` (real ffmpeg): a 3 s flat clip is refused as a
freeze from 0 to 3 s; it passes only with a hold over the whole of it.
