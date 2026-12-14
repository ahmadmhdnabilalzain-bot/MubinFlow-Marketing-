# Example: Nakhil Pay, app screen and 3D title

Verified: 2026-12-14

Nakhil Pay is a fictional UAE payments app. No real product, bank or
figure is meant.

## Brief

A 20 s launch film. A hand holds a phone at a cafe table; the screen
must show the app's real home screen; a 3D title sits on the table
beside the cup. Camera: handheld phone, a slow arc round the table.

## Reading the brief

- Product truth: the screen shows a real recorded capture of the
  supplied app build. No invented balance, offer or result
  (`frameworks/product-truth-and-honest-edits.md`; payments claims go
  to `compliance`).
- A phone screen at 60 Hz filmed at 25 fps shows bars; the capture
  needs the same bars, or none.
- The arc gives parallax, so a 3D solve works for the title; the phone
  in hand needs a plane track.

## Route chosen

1. Rolling shutter fix on the plate (a 1/60 s readout is common on a
   phone [judgment]; fitted from a table edge on the pan).
2. 3D solve on the table; 22 tracks kept; solve RMS 0.46 px (passes
   at HD); a cube on the table did not slide over 500 frames.
3. Title: a render with a shadow pass and a depth pass; defocus from
   the lens; motion blur from a 180 degree shutter at 25 fps (exposure
   1/50 s); haze not needed at 1 m.
4. Screen: plane track on the phone's four corners, smoothed (window
   15, order 2: jitter 0.72 to 0.29 px in test); black lifted to the
   real screen's black; the plate's reflection multiplied at 20%.
5. A hand-over matte for the thumb over the screen; a model for the
   first pass then a hand fix; model licence read today
   (`ai-matting.md`).

## Alternatives rejected

- Not a screen recorded and pasted flat: no reflection, no bars, no
  contact with the glass.
- Not a 3D track on the phone: it moves with the hand, so a plane
  track is the right model.
- Not a generated screen: text on it would be wrong and it would
  misstate the product.
- Not Nuke: the shot is short and the free route is enough; Nuke is a
  hand-over route and needs the owner.

## Gate and hand-in

Corner jitter under 0.5 px; no bars mismatch; the thumb matte holds on
the worst frame; the screen shows only what the build shows.
