ROLE: WORKER

# Brief: four picture tools for the edit suite

Branch `claude/w-picture-tools`, from the integration branch
`claude/keen-hawking-l3f8cw`. Report to the lead session
`session_013JoX2eddMELLGbc2YcgGe7` with `send_message`, and repeat
the report as your final message. Timebox: 90 minutes.

## Goal and done-when

The video agents can blur a box, straighten a horizon, take a flat
view out of a 360 video and deinterlace old footage. Each is a
function in `packages/edit` that runs FFmpeg through `src/ff.ts`,
then measures its own output and says what it found. Done when:

1. **Redact** (`src/redact.ts`): a given pixel box (x, y, w, h,
   optional start and end seconds) is blurred, pixelated or, in
   `delogo` mode, blended away. A box outside the frame, or an
   empty one, is refused with the reason. The result reports that
   the inside of the box changed and the outside did not (measured
   on frames with `rgbFrames`). Nothing finds faces or logos: the
   caller gives the box.
2. **Straighten** (`src/straighten.ts`): rotate by any angle
   (degrees, within -45 to 45), `fit: "crop"` zooms just enough to
   hide the corners, `fit: "pad"` keeps the whole picture on a
   colour. The output keeps the source size and frame rate.
3. **Sphere view** (`src/sphere.ts`): a flat rectilinear view from
   an equirectangular 360 video with yaw, pitch, roll, horizontal
   and vertical field of view and output size (`v360`). Fields out
   of range are refused. No tracking: only the aim given.
4. **Deinterlace** (`src/deinterlace.ts`): `idet` first measures
   whether the source is interlaced and its field order; the result
   reports it. `bwdif` deinterlaces, `mode: "frame"` keeps the rate,
   `"field"` doubles it. A progressive source is refused unless
   `force: true`, saying it measured as progressive.
5. Every function takes an input and output path, returns a typed
   result (output path, measured duration, size, fps, and its own
   checks), and throws with a plain reason on failure.
6. Tests in `tests/picture-tools.test.ts` make footage with FFmpeg
   `lavfi` (`testsrc2`, an interlaced clip via `interlace`, a 2:1
   frame for the 360 case), run each tool and assert on measured
   output, plus each refusal. They pass.

## Scope

In: the four new files in `packages/edit/src/`, the new test file,
and a short section in `packages/edit/README.md`. Out: every other
file, including `src/index.ts` (the lead wires the exports),
`src/tools.ts` and all packs.

## Decisions made

- Our own code, written from FFmpeg's documentation. Do not copy
  code from any other repository.
- One correct path: no silent fallback to another filter. If a
  filter is missing from the installed FFmpeg, throw naming it.
- FFmpeg 6.1 is the floor (CI and this container run 6.1).
- Each file under about 300 lines, functions under about 30, lines
  at most 80 characters, British spelling.

## Checks to run

`pnpm install --frozen-lockfile` (never `npm install`), then
`pnpm --filter @payroll/marketing-edit test`,
`pnpm --filter @payroll/marketing-edit typecheck`,
`node tools/check-lines.mjs`, `npm run check`.

## Report

Files changed, each tool's test output summary, the check results,
anything left open. Push to your branch only; open no pull request.
