# Vector animation: Lottie and dotLottie

Verified: 2026-12-14. Read from the dotLottie 2.0 specification
[S15410], the dotlottie-web README [S15411] and Remotion's Lottie page
[S15412]. A one-shape file was built and zipped here (below); no
player was run.

When you need X, read from the line of Y:
- What a .lottie file holds and what a brief can ask of it: "The
  format".
- Whether a model can make one: "What can be generated".
- Size and playback limits: "Size and playback".
- Lottie or pixels: "Choosing" and "Decision rule".

## The format

- Lottie is vector animation written as JSON. dotLottie is a ZIP
  archive (Deflate) with the extension `.lottie`, MIME
  `application/zip+dotlottie`, that packs one or more Lottie
  animations with their images, fonts, themes and state machines
  [S15410].
- Layout: `manifest.json` (required, root), `a/` animations (at least
  one), and optional `i/` images, `f/` fonts, `t/` themes, `s/` state
  machines [S15410]. The manifest needs `version` and `animations`; the
  first animation loads unless `initial` names another [S15410].
- Animation file names match `^[a-zA-Z0-9._\- ]+$` [S15410].
- Themes recolour or re-size what the animation allows. Only
  properties given a slot ID in the Lottie file can be themed; the
  types are Color, Scalar, Position, Vector, Gradient, Image and Text.
  No named colours, no theme inheritance, no dynamic theme loading
  [S15410].
- State machines make a file interactive (a toggle, a hover); they
  live in `s/` [S15410].

## What can be generated

- A model that makes pictures or film does not make Lottie: its
  output is pixels, or at best a still SVG (the host's image model
  lists svg as an output type, `frameworks/model-facts.md`). An
  animated vector is built by a tool or by code.
- What a person or a script can make: flat shapes, icons, loaders,
  checkmarks, logo reveals, counters, ribbons, simple character
  loops, with colour as slots so one file serves several brands
  [S15410].
- A language model can write the JSON of a short, flat shape
  animation. Test it: parse it, play it, check the first and last
  frame. This pack has not run such a case; treat output as a draft
  [unverified].
- Do not promise: photographic texture, lit 3D, real fabric or
  water, and long characters with lip sync. These are film, made
  with pixels (`frameworks/makers-video.md`).
- Rights: an animation from a library carries its own licence; log it
  like any element (`licensed-element-log` in the compositing pack).

## Size and playback

Run here: one circle moving left to right over 60 frames at 30 fps,
a fill with a slot ID. The JSON was 734 bytes; zipped with a manifest
the `.lottie` was 557 bytes. A real brand animation is larger, but the
order is bytes to tens of kilobytes, against megabytes for the same
loop as MP4 or GIF [measured; the larger cases were not built].

- The web player (dotlottie-web) is a Rust engine compiled to
  WebAssembly. The engine file is about 500 KB compressed and is
  fetched when the first player is built [S15411]. A page with one
  small icon animation can cost more in player than in file. Rule:
  one page, many animations amortise the player; one animation does
  not.
- First frame: call `DotLottie.preload()` early, or add a `preload`
  link with `crossorigin`; the version in the URL must match the
  package [S15411].
- Backends: software (Canvas 2D, works everywhere), WebGL2, and WebGPU
  (experimental). A worker class renders off the main thread with
  OffscreenCanvas for pages with many animations [S15411].
- Strict content-security policy: the worker needs `worker-src blob:`
  by default; otherwise self-host the worker and engine files, same
  origin [S15411].
- Needs: WebAssembly, Canvas 2D and fetch. Chrome 57+, Firefox 52+,
  Safari 11+ are the stated minimums [S15411].
- Expressions: Lottie expressions can render differently frame to
  frame in a seeked player; Remotion warns of flicker when it seeks a
  file with them and cannot fix it [S15412]. Avoid expressions in
  anything that is rendered to video.
- Fonts: text layers need the font in `f/` or outlined shapes. A font
  with no right to embed is outlined first [judgment].
- Arabic: live text in a Lottie may not shape or join correctly
  [unverified]. Outline the Arabic as shapes from the approved
  lettering, or place it as live HTML text over the animation
  (`frameworks/gulf-method.md`).
- Reduced motion: honour the user setting by showing the last frame
  and pausing; autoplay loops stay short and stop on a click.

## Choosing

Pick the format by the brief:

- A loader, icon, button state, tick, logo sting on a web page or
  app: Lottie or dotLottie. Small, sharp at any size, recolourable.
- The same thing for a social post: render to MP4 or a still
  sequence; platforms take video, not Lottie.
- A brand set that must run in three colourways: one dotLottie with
  themes, not three files.
- An interactive state (hover, toggle, step): dotLottie with a state
  machine; a video cannot do it.
- A photographic or lit scene, a person, a product in a room: pixels
  (`playbooks/film-from-words.md`).
- Near alternative: CSS or SVG animation by hand. Right for one
  shape and one movement; wrong when a designer's file already
  exists.
- Near alternative: an animated GIF. Wrong almost always: 256
  colours, no alpha gradation, far larger.

## Traps

- Embedded images inflate the file; extract shared images to `i/`
  [S15410].
- A theme rule that targets a property with no slot ID does nothing.
- Autoplay of many animations on a phone: use the worker or freeze
  offscreen.
- Treating a library file as free to use in a paid client piece
  without reading its licence.

## Decision rule

Flat shapes, under about a few hundred kilobytes, recolour or state
needed, on a page or app: Lottie. Anything photographic, 3D-lit,
or going to a social platform: pixels or code-rendered video
(`code-rendered-video-remotion.md`). If the job could be either,
build the Lottie when a developer will place it and the film when a
platform will.

Not legal or compliance advice; this is practice, read today.
