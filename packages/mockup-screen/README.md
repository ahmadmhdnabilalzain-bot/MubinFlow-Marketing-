# mockup-screen

A screen recording played on the screen of a posed, lit device and
written as an MP4 (capability T11). The device, the pose, the light and
the camera move are mockup-studio's, read only; this package adds the
playing screen.

```ts
import { screenClip } from "@payroll/marketing-mockup-screen";
```

## What it does

- `screenPlan(spec)` checks the request: a device with a lit screen
  (`screenDevices`), one of that device's own poses, 3 to 15 seconds,
  30 or 60 fps, speed 0.25 to 4, a long edge of 320 to 1920 pixels.
  A refusal says why and happens before any frame is made.
- `screenDecode(file, dir, { fps, start, seconds })` takes the
  recording apart with ffmpeg into small JPEGs at the clip's own rate,
  so a clip frame names its recording frame exactly. A recording of
  60 seconds or more, a file that is not a video, or a trim past the
  end is refused with a reason.
- `screenFitRect` places the recording on the screen: `cover`, `top`
  (keeps the head of a page capture) or `contain` (bars).
- `screenFrameIndex` says which recording frame shows at a moment:
  `loop`, `hold` or `pingpong`, at a `speed`.
- `screenClip(shoot, recording, spec, order)` renders every frame
  through mockup-studio's own video export, probes the result and
  writes it into the order's own folder only if the probe agrees.
  A clip that fails leaves no file.

`shoot` paints one picture with a recording frame on the screen. The
browser page for it is `live/page.ts`; `live/driver.ts` turns it into
a `ScreenShoot`.

## Run

```
pnpm --filter @payroll/marketing-mockup-screen test
pnpm --filter @payroll/marketing-mockup-screen live [recording.webm]
```

`live` plays a real capture (`node tools/capture.mjs <url> --video`)
on a phone, a phone in hand and a laptop and files the clips and
stills under `lab/cap-map/web-a/cap-mockup-screen/`.

## Limits

No audio. The recording is not stored by the package. A recording is
sampled at the clip's rate, so a recording faster than 60 frames a
second loses frames. The clip is the device and the screen only: text
or captions over it are another unit's work.
