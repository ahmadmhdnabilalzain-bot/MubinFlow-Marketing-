# Scroll and animation: frame budgets, reading a trace, heavy features

Use when scrolling or an animation drops frames, before a page with
parallax, a scroll scene, video or 3D goes to a client, and when a
heavy visual needs a budget and fallbacks written before it is built.

Decision rule: no fix is written until a trace on a real mid-range
phone (or, if none is held, the nearest throttled profile, labelled as
such) shows the long task and its cause. A fix without the trace is a
guess, even when the numbers point at a cause. Find the frame that
missed, name what ran in it, fix that one cause, re-record, and stop
when no scroll frame runs long. A heavy feature ships only with a
written budget and a rung to fall to.

Verified: 2026-12-14

- Reading a trace comes first; the frame budget follows it.
- A page that is slow after load, not during scroll: "Runtime
  hygiene".
- A budget and fallback ladder for a heavy visual: from "Heavy visual".
- A slow tap rather than a slow scroll: [vendor control](
  ../playbooks/vendor-control-slow-interaction.md).

## Reading a trace

Record in Chrome DevTools, Performance panel, on a real mid-range
Android phone for a verdict; with none, on a throttled profile, and
write "throttled profile, not a phone" beside every number. [S264]
Ask for the trace before touching code. Done when a trace file or its
screenshots are attached to the ticket.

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
6. **Write what the trace showed** before the fix: the range, the
   widest block, the initiator and the frame times. The code change is
   then the smallest one that removes that block.
7. **Re-record.** One change, one new trace. Done when the range that
   failed shows no frame over budget.

### What the trace must show

For a scroll handler doing layout work: inside the failing range,
frames over 16.66 ms; under each, a scroll event handler running as
script; inside it, Recalculate styles and Layout (forced reflow) after a
layout read such as `offsetHeight`; the initiator pointing at one line
in that handler. Without the layout block inside the handler, the
cause is not shown, whatever the numbers suggest.

Invented read: a trace of the Pearl Optics page on a mid-range phone,
scroll from 2 s to 4 s. Frames in that range take 34 to 52 ms. The
widest block is a `scroll` handler of 22 ms; inside it Layout takes
17 ms, started by reading `offsetTop` after writing `style.top`.
Frame times and initiator are written down. Only then the fix: read
once per frame, write with `transform`, and re-record. If the trace had
shown a vendor script, the case would go to vendor control instead.

## The frame budget

A 60 Hz screen refreshes 60 times a second, so the browser has about
16.66 ms per frame; with its own overhead, your work should finish
inside about 10 ms. [S256] At 90 Hz or 120 Hz the same sum gives about
11 ms and 8 ms before overhead: arithmetic, not a source [judgment].
Chromium tries to scroll on the compositor thread, so a page can
still scroll while the main thread is busy; jank appears when scroll
handlers, layout or paint must run on the main thread. [S256]

## Cheap fixes once the trace names the block

- **Off-screen sections cost layout and paint.** `content-visibility:
  auto` on a long section skips that work until it nears the screen,
  and the content stays findable, focusable and selectable;
  `hidden` removes it from find and tab order, so use it only for
  content the visitor truly cannot reach yet. [S12318] Trap: with
  `auto`, the skipped box has no size, so scrollbar length jumps; add
  `contain-intrinsic-size` close to the real height [judgment].
- **`will-change` is a last resort**, not a booster: it hints that a
  property will change, applies to the whole subtree, and on a large
  section such as `body` can hurt. Set it on the one small element
  just before it moves, remove it after. [S12319]
- **Pause what is not seen.** A canvas, video or loop that is off
  screen keeps costing frames; stop it when it leaves the screen and
  resume on return [judgment].

## Choosing

- **Fix the code** (move reads and writes apart, switch to `transform`):
  the trace shows one handler or one layout property. Cheapest, keeps
  the design.
- **Skip the work** (`content-visibility`, pause off-screen scenes):
  the trace shows layout or paint spread over a long page. Does not
  fit a page that is short; there it saves nothing.
- **Drop a rung** (poster instead of scene): the trace shows the
  scene itself over budget on the target phone after the cheap fixes.
  Near alternative: a lower resolution render target; try it first for
  a shader or 3D scene, since it keeps the look [judgment].
- **Make it cheaper, not absent**: the effect fails the gate twice.
  Load it late, show the poster first, serve a reduced-motion version,
  lower the render size; the look stays. Tell the client with the trace.
- Decide by the widest block in the failing range, never by habit:
  script means code, layout means structure, paint means effects,
  compositing means too many layers. [judgment]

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
   rung below. A feature that fails twice is made cheaper; the depth stays
   (5bb).
4. **Show the client the cheapest rung first.** If the poster and loop
   sell the same idea, the scene must earn its extra weeks.
5. **Record the rung each visitor got** as an event, so the field
   shows how many saw the scene [judgment].

## Runtime hygiene

Use when a page stays slow after loading, or a long session gets
heavier. Motion-side clean-up is in [motion design](motion-design.md);
this list is the page-side half. Each line is a check, then a fix.

- **Observers, listeners, timers**: every `IntersectionObserver`,
  `ResizeObserver`, event listener and interval opened when a component
  mounts is closed when it leaves (`disconnect`, `removeEventListener`,
  `clearInterval`). Check: leave and re-enter a route ten times; the
  listener count in DevTools must not climb. [judgment]
- **Re-renders**: a component that redraws on every scroll or input
  gets memoised or its state split so only the changed part redraws.
  Check: the profiler shows the component once per change. [judgment]
- **DOM size**: more nodes slow style, layout and paint after every
  change. [S45900] Keep the tree small around an interaction;
  virtualise long lists; use `content-visibility` below the fold.
  House budget: 1,500 DOM nodes per page [judgment]; no node count is
  official, so measure, and treat the budget as a trigger to look.
- **Concurrent effects**: write the cap in the build file (for
  example two animated layers in view at once) and test at the cap.
  [judgment]
- **Filters**: animated `filter` and `backdrop-filter` only on small
  surfaces; on a full-width block they repaint every frame.
- **Compositor layers**: each layer costs memory. Set `will-change`
  only while the animation runs, then remove it. A trace showing
  compositing as the widest block means too many layers.
- **Load order**: what blocks the first paint is learnt from the
  critical path: bytes, DOM, CSSOM, render tree, layout, paint. CSS
  blocks rendering; defer what the first screen does not need and
  lazy-load the rest. [S45900][S45901]

## Failure modes

- Writing the fix from the numbers and reading the trace afterwards.
- Judging by a fast laptop: the trace passes, the phone does not.
- Fixing the first long task seen, not the one in the failing range.
- A scroll listener doing layout reads and writes together.
- A ladder whose lowest rung was never opened on a real phone.
