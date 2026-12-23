# video-fx

Runs an image-effects preset on every frame of a clip, then a move that
reads the frames before it. Output is an H.264 MP4 (yuv420p).

Pipeline: FFmpeg decodes to raw frames, `marketingRender` applies the
image-effects preset, the frame goes into a `FrameHistory` (the
previous-frame buffer), the preset's step reads that buffer, FFmpeg
encodes. Frames stream through one at a time.

| Preset | Image-effects preset | Move with the buffer |
| --- | --- | --- |
| `slit-scan` | `slit-scan` | each column looks further back in time |
| `trace` | `trace-motion-default-look` | what moved glows and fades |
| `vhs` | `vhs-tracking` | the last frame ghosts sideways |
| `motion-blur` | none | the last six frames blend, newest heaviest |
| `crt` | `crt-filter` | none (the screen look is the whole move) |

```ts
import { runVideoFx } from '@payroll/marketing-video-fx';
await runVideoFx({ input: 'shop.mp4', output: 'out.mp4',
  preset: 'vhs', maxWidth: 480 });
```

Needs `ffmpeg` and `ffprobe` on the path. The effects run in script, so
`maxWidth` (default 480) keeps a clip quick to make.
