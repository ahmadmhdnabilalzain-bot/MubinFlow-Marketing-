# Posting check and a film's recorded holds (24 December)

A real 1080x1920, 24 fps file with a two-second still at the end, a
timeline naming it "end card", the real export (`deliver`) and the real
posting check (`profileCheck`). The render step is a stand-in that hands
back the ffmpeg-made file. Nothing paid.

```
holds of the timeline [{"from":4,"to":6,"name":"end card"}]
export: passes
posting, with the recorded holds: {"ok":true}
posting, with no holds (old path): {"ok":false,"differences":["freeze from 3.96 
s to 6 s: no new frame, and the shot list names no hold there"]}
posting, hold named elsewhere: {"ok":false,"differences":["freeze from 3.96 s to
 6 s: no new frame, and the shot list names no hold there"]}
```

Not covered: a still baked into a source file (an end card already inside
a generated film) is not a timeline hold, so posting still refuses it.
