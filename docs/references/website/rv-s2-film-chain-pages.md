# Playbook: a page that flies through a chain of generated clips

Use when a client asks for a page where scrolling moves a camera
through several places (a studio, a clinic, a showroom, a district)
and the film is made from generated clips, not shot or rendered
offline. For a film that is shot or rendered in one piece, use the
scroll-sequence playbook instead. This file adds the chain rules:
how the clips join, how the camera moves between them and how the
page is checked.

Trigger: a brief that says scroll through, fly through, walk through,
"scroll story" or "world" for a business with three to eight places.
Inputs: the places in order with one line each, the client's own
photographs of each place, the brand look, the order's spend cap,
whether a phone version is wanted.
Output: one clip per leg, the frames, a timeline, a seam report, the
page written by the scroll kit, a verification note.

Steps that read this file: the generation specialist (making the
legs), the website maker (timeline and page), the film reviewer (the
seam report and the phone pass).

Verified: 2026-12-21. Source: an open-licence skill for scroll-driven
landing pages (MIT), listed in `docs/plan/repo-survey-2.md`; written
in our words. Claims about a phone browser that we have not run
ourselves carry `[unverified]`.

## 1. Spending comes first

Generated clips cost money for every attempt. The number of legs and
attempts is written on the order as a figure before anything runs,
inside the order's spend cap; no order step waits on a person from our
side. Make legs with Muse Video 2 or Happy Wan only. Every call goes
through the usage gateway; no direct model call is made from a page
builder. A leg that fails the safety filter is re-run with a calmer
wording, at most three attempts, before the plan changes.

## 2. Choose the chain shape

- **One forward take (the default).** One camera that only ever moves
  forward from the first place to the last. Make the legs one after
  another: leg one from the client's first photograph; every later
  leg starts from the real last frame of the leg before it, cut with
  ffmpeg, never from a photograph or a drawn still. Give no end
  picture, because an end picture of a wide shot forces the camera to
  pull back. There are no connectors: the legs are the journey.
- **Dive and pull-out (maps and miniatures only).** A dive into each
  place and a connector that rises and flies to the next. The pull-out
  turns the camera round at every seam. In a map-like world that reads
  as intended; in a first-person walk it reads as a rewind. If a
  brief for a real room or street asks for it, say why it will stutter
  and get the choice confirmed before any spend.

## 3. The rules that make seams invisible

1. **Position continuity** comes from the frame hand-off: the next leg
   starts on the exact last frame of the previous one.
2. **Velocity continuity**: the camera never reverses across a seam.
   Inside one leg it is free (an orbit, a crane up, a push that eases
   back), because one leg is one render with no seam in it.
3. **Hand-off wording.** Each leg ends by settling into a slow steady
   drift in the last second, and the next begins by continuing that
   drift. Keep both clauses in every leg's wording.
4. **One model for the whole chain.** A cheaper model half way gives a
   different grain and motion and the seam shows. Where a model cannot
   take a start frame, it cannot be in the chain at all.
5. **Same size and rate for every leg**, set once, so the kit's seam
   check compares like with like.
6. **Choose the mid-leg move from the place:** a half orbit round a
   hero object for retail; a steady glide through doorways and a slow
   crane in atria for hospitality; a low sideways track for a
   workshop or line; a rise and reveal for a campus or district; a
   push in to the craft moment and out again for food and making.
7. **Keep the focal subject in the middle third** of each leg, so the
   portrait crop and the landscape film both read.

## 4. Build the page with the kit we have

- Cut each leg to frames with the kit's frame extractor; it writes a
  manifest with sizes and a hash. The kit scrubs still frames on a
  canvas, which avoids the seek faults of scrubbing a video file.
- Compare the last frame of each leg with the first of the next with
  the kit's seam check, which reads the same forwards and backwards.
  A failing seam names "picture differs"; fix by regenerating the
  later leg from the real last frame, not by lengthening a fade.
  Judge a seam by composition: fine shimmer alone is not a fault.
- Set pacing with the kit's timeline: beats with a distance in
  screens, holds so the words can be read, no beat shorter than the
  words need. Lint the timeline and fix every fault it names.
- Write the page with the kit's site writer; check the transfer
  budget (32 MiB desktop, 16 MiB phone). Over budget means fewer or
  smaller frames, never a bigger limit.
- If a client insists on video files rather than frames: encode at
  the source size with a short keyframe interval (about 8 frames
  desktop, 4 on a phone), no audio, fast-start; and serve the file in
  a way that allows byte ranges, or the clip will not seek. `[unverified]`

## 4a. A phone version

- Make the phone chain natively in portrait (9:16), leg by leg, with
  the same hand-off rules; a centre crop of the landscape film is a
  fallback to name on the order, never a silent choice.
- The phone posters are the portrait chain's first frames, so there
  is no landscape-to-portrait flash when the canvas paints.
- A phone's address bar showing or hiding fires a resize that only
  changes the height. The page ignores it on a touch screen and
  redraws only when the width changes (a turned phone); the kit's
  script does this and a test holds it.

## 5. Checks before it is shown

- Screenshots just before and just after every seam; they must look
  like one picture. Open and look at them.
- The console is clear; reduced motion shows the poster and the words
  in order; script off shows the same.
- On a phone viewport with the processor slowed four to six times,
  scroll fast: the picture tracks and does not freeze.
- Scroll slowly so the address bar collapses: the page does not jump.
  Turn the phone: the layout recomposes.
- A first scene shows at once (its poster is the first frame).
  Some phone browsers paint no frame of a video never played
  `[unverified]`; the canvas route does not depend on that.
- Done when the seam report passes, the budget passes, the timeline
  has no fault and the screenshots are filed with the order.

## 6. Never

- No clip, frame or picture is copied from another site or skill.
- No generated people who look like a real person, and no text drawn
  by the model: the page carries the words.
- No chain for a client with fewer than three places `[judgment]`:
  use one loop or a still.
