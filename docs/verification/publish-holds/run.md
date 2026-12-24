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

## A still already inside a source file

The clip names it (`stills`: name, from, to on the source clock), and
it is mapped onto the film. Same export and posting check.

```
holds of the timeline (a still inside the source) [{"from":4,"to":6,"name":"end 
card in the generated film"}]
export: passes
posting, with the recorded holds: {"ok":true}
posting, with no holds (old path): {"ok":false,"differences":["freeze from 3.96 
s to 6 s: no new frame, and the shot list names no hold there"]}
posting, hold named elsewhere: {"ok":false,"differences":["freeze from 3.96 s to
 6 s: no new frame, and the shot list names no hold there"]}
```
