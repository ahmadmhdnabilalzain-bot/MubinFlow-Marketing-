# Lighting and camera: choosing

Verified: 2026-12-14.

Read for: which light, lens and exposure to choose by brief. The settings
and scripts are in [three-d-lighting-camera.md](three-d-lighting-camera.md).

Fits: choosing which light, lens and exposure to use by brief.

Not for: the settings and scripts, which are in three-d-lighting-camera.md.

## Choosing

Deepened 2026-12-14.

- A product hero: 85 to 135 mm, f/5.6 to f/11, a large soft key,
  a strip rim; not a wide lens, which distorts and shows the room.
- An interior: 16 to 24 mm with the camera level; not a tilted
  wide shot, which leans the verticals.
- A window that must not clip: expose for the room and grade the
  window in the compositor; not an exposure that darkens the room.
- A camera that must match a plate: copy lens, sensor and shift,
  then check by projecting a known point
  (three-d-lighting-camera.md);
  not by eye.
- Near alternative: an HDRI for a quick, soft studio look when the
  reflections need not be designed.

## Light portal, measured (2026-12-14)

Run on `bpy` 5.3.1 (CPU, 320 x 180, 64 samples, a 6 x 6 m room with one
window) against the same frame at 2,048 samples [S13921]. A portal over
the window cut the error from 0.0181 to 0.0163 (10%), left the mean
brightness unchanged (0.0580 and 0.0581) and cost 2.8 times the time
(1.6 s to 4.5 s). In a simple room the gain is small: add a portal when
the interior is noisy and the window is the main source, then compare.
