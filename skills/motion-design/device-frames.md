# Device frames, screen replacement and perspective

Read when a screen sits inside a phone, tablet, laptop or monitor,
when a new screen replaces what a filmed device shows, or when a
screen turns in perspective. The screens themselves: rules in
[interface-animation.md](interface-animation.md). Tracking and
corner pinning: [tracking-and-repair.md](tracking-and-repair.md);
matte and blend: [compositing-basics.md](compositing-basics.md).

## Frames: a picture of a device, or none

- A device frame is a picture: a photograph or a generated picture or
  film of a device, with the client's screen set into its glass. Ask
  the picture seat for it, or use the client's own photograph.
- With no such picture, show the plain screen: no frame, no bezel, no
  notch and no window bar.
- A picture that shows a particular maker's device, or their marketing
  art, follows that maker's own marketing rules; the agent does not
  assume permission. Name the rule as an open item and mark `automated
  check`.
- Native size: the screen's pixel size and aspect are those of the
  device in the picture. A generic phone: 1080 x 2340 (19.5 to 9).
  Content is built at that size and scaled as one object.
- Content is clipped to the screen in the picture with a mask, not by
  cropping the image; the corners follow the pictured glass.

## Size and legibility on the canvas

- Phone in a 9:16 canvas: 60 to 72 per cent of the canvas width,
  centred or offset a third; in 16:9, 70 to 85 per cent of the canvas
  height. [judgment]
- Text the viewer must read inside the screen is at least 32 px high
  on the final canvas; below that, zoom the frame or add a callout
  ([callouts-and-highlights.md](callouts-and-highlights.md)).
- Safe zones: the frame stays inside the destination's platform
  zone (platform-specs).

## Perspective and turns

- A flat screen turned in 3D: rotation about the vertical axis of 12
  to 20 degrees and about the horizontal axis of 4 to 8 degrees keeps
  text legible. Past 25 degrees on a screen with text, the text is
  decoration. [judgment]
- In code: CSS 3D with a perspective of 1200 to 1600 px; rotation values
  are the spec's. A drift of 4 to 6 degrees over 90 frames, ease in
  and out, reads as a camera orbit.
- A device turn to show the back or side is a 3D product turn:
  [three-d-literacy.md](three-d-literacy.md).
- Shadow for a floating device: soft contact shadow, blur 30 to 60
  px, opacity 25 to 35 per cent, offset down 40 to 80 px; the shadow
  shrinks and fades as the device rises. [judgment]
- A glass reflection: a diagonal band at 8 to 15 per cent opacity,
  clipped to the screen, sweeping once over 24 frames. Never a flash:
  keep the brightness change under the general-flash threshold
  (video-production `accessibility.md`).

## Screen replacement on filmed footage

A device is filmed; its screen should show something else.

1. **Plate**: the filmed shot, locked or moving. The screen
   area is clean (no live data). If it shows a secret, replace the
   whole shot, not just cover it.
2. **Track**: four corners of the screen, by planar tracking, or
   ask for a new take where the tracker slips (no hand work; the agent
   specifies the frames and checks the result).
3. **Corner pin**: the new content is pinned to the tracked corners.
   In code, the four points give a projective transform (a 3 by 3
   homography), applied as a 3D matrix. [judgment on method]
4. **Occluders**: a finger or hair crossing the screen needs a matte
   (rotoscoping, [keying-and-roto.md](keying-and-roto.md)); the new
   screen goes under the matte.
5. **Light**: the screen lights its surroundings and has glare. Match
   brightness: the new screen's average luminance within 15 per cent of
   the old screen's at the first, middle and last frames. [judgment]
   Add a glare layer that the plate had; do not remove the plate's own
   reflections.
6. **Edges**: the corner edge antialiased, 0.5 to 1 px soft; no black
   line from the old screen (a fringe;
   [faults-and-diagnosis.md](faults-and-diagnosis.md)).
7. **Moire**: a filmed screen has a pixel grid; a clean replacement
   looks pasted. Add a faint grain and a 0.3 to 0.5 px blur to match.

## Right to left products

An Arabic app renders right to left inside the frame: content flows
from the right and the back icon points right. The device frame does
not mirror. The client records the screen with the product set to Arabic:
we never mirror or rebuild it (5bd), and numerals stay as the product
shows them; the machine Arabic check and the reader panel check the screens.

## Checks

From code measures and the watching note:

1. Screen corners coincide with tracked corners within 2 px on a frame 1080
   pixels wide (scale by width over 1080) at three samples.
2. Mean luminance of the new screen within 15 per cent of the old
   one's.
3. No pixels of the old screen visible at the edge (edge strip check).
4. All text the viewer must read is 32 px or more.
5. No secret or personal string on the screen (all frames sampled).
6. Believable feel: `viewer-or-check`.

## Failure modes

- Content pinned to the old screen's average position but not tracked
  through the move: it slips.
- A screen brighter than the room it lights.
- A recorded screen showing a version of the product that no longer
  exists.
- Text too small to read, shown for 3 seconds because the frame is
  pretty.
- A mirrored device body in an Arabic piece.

## Choosing

Pick by the brief; the picks are judgment. [judgment]

- Plain screen with no frame: fits an explainer or a hook where the
  screen is the point and the brand is graphic. Does not fit a premium hardware
  brief, where edges, glass and reflection sell the device.
- Screen or pictured device turned (12 to 25 degrees): fits a
  reveal of two screens or a side view. Does not fit a walk-through
  that needs the text legible; keep the screen face-on.
- Screen replacement on filmed footage: fits a real hand holding a real
  phone. Needs tracking and reflections kept on top; does not fit a
  wobbling or occluded screen. Near alternative:
  a generated picture of a hand holding the device, screen set in.
- Generic phone against a named model: use a generic device picture unless the
  client owns the product or has permission for the device's look;
  trademarks and trade dress are a rights question, not a craft one.
- Right-to-left products: the client records the screen in Arabic; never
  mirror or rebuild it (5bd), nor the frame or the hardware buttons.

Traps: a frame that matches no real aspect ratio (a 9:16 screen in a
9:19.5 body); text on the screen under 32 px at the canvas size; a
screen that is brighter than the room it sits in, with no glow.
