# Scroll and animation: frame budgets, reading a trace, heavy features

Use when scrolling or an animation drops frames, before a page with
parallax, a scroll scene, video or 3D goes to a client, and when a
heavy visual needs a budget and fallbacks written before it is built.

Decision rule: find the frame that missed, then name what ran in it.
Fix that one cause, re-record, and stop when no scroll frame runs long
on a mid-range phone. A heavy feature ships only with a written budget
and a rung to fall to.

Verified: 2026-12-13

- Frame budget, and what to read in a trace: lines below.
- A budget and fallback ladder for a heavy visual: from "Heavy visual".
- A slow tap rather than a slow scroll: [vendor control](
  ../playbooks/vendor-control-slow-interaction.md).

## The frame budget

A 60 Hz screen refreshes 60 times a second, so the browser has about
16.66 ms per frame; with its own overhead, your work should finish
inside about 10 ms. [S256] At 90 Hz or 120 Hz the same sum gives about
11 ms and 8 ms before overhead: arithmetic, not a source [judgment].
Chromium tries to scroll on the compositor thread, so a page can
still scroll while the main thread is busy; jank appears when scroll
handlers, layout or paint must run on the main thread. [S256]

## Reading a trace

Record in Chrome DevTools, Performance panel, on a throttled profile
and, for a verdict, a real mid-range Android phone (say which). [S264]

1. **Find the long frames.** The Frames section shows how long each
   frame took; the FPS meter gives a live estimate. [S264] Done when
   you have a time range with frames over budget while scrolling.
2. **Open the main thread in that range.** Name the widest block:
   script, recalculate styles, layout, paint or compositing.
3. **Follow the initiator.** The panel links a style or layout
   invalidation to the Recalculate styles or Layout it caused, and a
   timer or animation frame to what it fired. [S264] Done when you can
   say which line or rule started the work.
4. **Check the property.** Animations that change `width`, `top` or
   `margin` force layout every frame; stay on `transform` and
   `opacity`, the only two the compositor handles alone. [S257]
5. **Check who owns the script.** The Long Animation Frames API marks a
   frame whose rendering update was delayed beyond 50 ms, and gives
   attribution for scripts over 5 ms; it covers the main thread and
   same-origin frames, not cross-origin frames or workers. [S258] A
   vendor script in the list is a [vendor-control](
   ../playbooks/vendor-control-slow-interaction.md) case.
6. **Re-record.** One change, one new trace. Done when the range that
   failed shows no frame over budget.

## Heavy visual: budget and fallback ladder

Use for 3D, a scroll-driven scene, large video or a full-screen shader.
The ladder's rungs are in [scene fallbacks](scene-fallbacks-and-rtl.md)
and the weights in [frontend feasibility](frontend-feasibility.md).

1. **Write five lines before building** [judgment]: bytes before the
   poster shows; main-thread time per frame; frame rate on the target
   phone; memory the page may hold; the rung each failure drops to.
2. **Give each rung a trigger you can measure**: no WebGL, a context
   lost, frames over the budget for the first seconds, `Save-Data`,
   reduced motion. Done when each trigger has a test that forces it.
3. **Hold a gate day** ([scope and estimate](
   ../playbooks/scope-and-estimate.md)): on the phone, pass or ship the
   rung below. A feature that fails twice goes to a later release.
4. **Show the client the cheapest rung first.** If the poster and loop
   sell the same idea, the scene must earn its extra weeks.
5. **Record the rung each visitor got** as an event, so the field
   shows how many saw the scene [judgment].

## Failure modes

- Judging by a fast laptop: the trace passes, the phone does not.
- Fixing the first long task seen, not the one in the failing range.
- A scroll listener doing layout reads and writes together.
- A ladder whose lowest rung was never opened on a real phone.
