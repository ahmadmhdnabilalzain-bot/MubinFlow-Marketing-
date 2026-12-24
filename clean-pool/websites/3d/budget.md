# 3D: What a room may weigh and what shows first

## D33. The budget, a rule
- As sent, the whole room is at most 2.5 MB. Ours: 2.1 MB, 26 files.
- A still of the first view is at most 100 KB (ours 80 desktop, 20
  phone) and is on screen within 1 s on a 10 Mbit line. Never a black or
  empty stage.
- The still goes only when a finished frame stands behind it.
- Colour maps 1024 px, normal and roughness 512 (`room-build.cjs`).
- One HDR is not needed: `RoomEnvironment` costs no bytes.

Measured in headless Chromium, software graphics, 100 ms delay,
10 Mbit: still at 0.4 s (desktop) and 0.3 s (phone); live room at 7.0 s
and 5.3 s. A real phone is unproven.

The still is a screenshot of the page itself under reduced motion, so it
cannot differ from the first live frame.
