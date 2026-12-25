# What the owner asks of the app's look and feel

The owner's message of 24 December 2026, whole; only the source links of the
text he passed on are left out. `app-look.md` says how each point is used.

these stuff need to be considered in the app:
1. Motion & Animation Standards

* Spring Physics Over Linear Timers. Instead of robotic `ease-in-out` curves,
  modern interfaces use spring physics (`stiffness`, `damping`, `mass`).
  Springs naturally mimic physical weight and make animations interruptible—if
  a user clicks away mid-animation, the UI smoothly redirects without snapping
  or glitching.
* Shared Element & Layout Transitions. Elements never abruptly teleport or pop
  in. Using techniques like FLIP or the native View Transitions API, clicking
  a card smoothly morphs and expands that exact card into a full-screen detail
  view while keeping spatial orientation intact.
* The 150ms–300ms Rule. High-end micro-interactions stay strictly between
  150ms and 300ms. Anything slower than 400ms makes the app feel sluggish, no
  matter how pretty the animation is.
* Native Scroll-Driven Animations. Using modern CSS scroll timelines instead
  of heavy JavaScript listeners locks scroll-linked parallax, 3D reveals, and
  progress indicators directly to the browser's compositor thread for a
  guaranteed 60–120fps.

2. Visual Polish & Depth ("Spatial UI")

* Sub-Pixel Hairline Borders & Directional Glows. Flat `1px solid` borders
  look dated. High-end dark mode interfaces use `0.5px` translucent borders
  (`rgba(255,255,255,0.08)`) paired with a subtle top-edge light highlight or
  radial cursor-tracking spotlight to simulate real brushed glass or machined
  metal.
* Layered Glassmorphism & Ambient Elevation. Instead of harsh black drop
  shadows, futuristic UIs layer frosted glass (`backdrop-filter: blur()`) with
  tinted, multi-layered ambient shadows and subtle background mesh gradients
  that bleed through the cards.
* Bento Grids & Progressive Disclosure. Complex dashboards organize
  information into modular, asymmetrical bento grids. Advanced settings and
  secondary actions stay hidden behind hover states or contextual menus until
  needed, preventing cognitive overload.
* Interactive Vector & Shader Micro-Art. Rather than static icons or heavy
  video files, modern apps use Rive (state-machine vector animations that
  react to cursor position and live data) or lightweight WebGL/WebGPU shaders
  for subtle liquid gradients and ambient particle fields.

3. Futuristic UX & Interaction Patterns

* Optimistic UI (0ms Perceived Latency). When a user toggles a switch, sends a
  message, or updates a status, the UI updates instantly (0ms) before the
  server even responds. If the network request fails in the background, it
  gracefully rolls back.
* Universal Command Palettes (`Cmd + K`). Keyboard-first navigation is a
  baseline expectation for power-user SaaS. A global command bar lets users
  jump anywhere, trigger workflows, or search data without touching their
  mouse.
* Invisible, Embedded AI. Instead of forcing users into a separate "AI Chat"
  sidebar, intelligence is woven directly into the workflow—offering inline
  ghost-text completions, smart auto-tagging on save, and contextual action
  pills right where the user is already looking.
* Tactile Micro-Audio (Optional & Subtle). Many high-craft apps now include
  ultra-subtle, low-volume mechanical clicks or soft swells on key actions
  (like completing a task or dragging a slider) to reinforce physical
  tactility.
* 1. Spatial & Tactile Micro-Interactions
* Magnetic Pull & Cursor-Aware Lighting. Buttons and interactive icons subtly
  pull toward the user's cursor within a tight radius (`4px–8px`), while card
  borders dynamically illuminate only on the exact edge closest to the mouse
  pointer (simulating a real flashlight grazing brushed metal).
* Inertial Dragging & Rubber-Banding. When users drag kanban cards, resize
  panels, or scroll past the end of a list, elements never hit a hard wall.
  They stretch slightly with calculated resistance ("rubber-banding") and snap
  back into place with momentum based on how fast the user flicked them.
* Squircle Geometry (Continuous Curvature). Standard CSS `border-radius`
  creates an abrupt transition between straight lines and curves. High-end
  apps use Apple-style squircles (`corner-shape` / SVG masks) where the curve
  accelerates smoothly, making cards and icons look physically machined rather
  than drawn with basic code.

2. Typography & Data Precision

* Tabular Figures (`font-variant-numeric: tabular-nums`). In financial,
  project, or analytics dashboards (like your `Renewals due: 8` card), numbers
  must never jitter horizontally as they count up or update in real time.
  Tabular figures lock every digit to the exact same width.
* Optical Sizing & Tight Tracking on Display Text. Large headlines use
  negative letter-spacing (`-0.03em` to `-0.04em`) and tighter line-height
  (`1.05`–`1.1`) for an editorial, high-contrast feel, while tiny uppercase
  labels use wider tracking (`+0.08em`) for crisp legibility.
* Rolling Number Tickers. Instead of a number snapping from `8` to `9`,
  individual digits roll vertically like a mechanical split-flap display or
  odometer when live data changes.

3. Architecture & Perceived Speed ("Zero-Wait" UX)

* Local-First Sync Engines. Instead of showing loading spinners every time a
  user clicks a tab, advanced apps use local-first databases (like Zero,
  ElectricSQL, or Replicache). All data lives in the browser's IndexedDB and
  syncs silently in the background—making every filter, search, and page
  switch execute in under 5 milliseconds.
* Predictive Hover Prefetching. The moment a user's cursor trajectory moves
  toward a link or tab—even milliseconds before they click—the app silently
  preloads that route's data and assets so the transition feels instantaneous.
* Contextual Skeleton Shimmers. When data genuinely must load, apps never use
  generic spinning wheels. They render exact geometric replicas of the
  incoming content with a slow, directional light sweep across the
  placeholders.

4. Global Polish & Bilingual Readiness (English + Arabic)
Since your hero section highlights English and Arabic support, true flagship
execution requires:

* Logical CSS Properties (`margin-inline-start`, `padding-inline-end`). Never
  hardcode `left` or `right`. Using logical properties lets the entire spatial
  layout, directional animations, and border highlights flip seamlessly
  between LTR (English) and RTL (Arabic) without breaking alignment.
* Paired Typeface Harmonies. Pairing a geometric sans-serif like Inter or
  Geist for English with a modern, clean Arabic geometric typeface like IBM
  Plex Sans Arabic or Readex Pro, balanced for identical x-height and visual
  weight.
* 1. Real-Time Shaders & Procedural Visuals (WebGPU / GLSL)

Instead of static images, CSS gradients, or pre-rendered videos, elite
interfaces use lightweight code-driven shaders running directly on the GPU:

* Organic Noise & Film Grain. Pure digital dark modes (`#0B0D12`) can look
  sterile or show ugly color banding on high-end OLED screens. Top studios
  overlay an animated or static `2%–3%` procedural SVG/GLSL film grain over
  gradients to give the screen a tactile, printed-ink or anodized-aluminum
  texture.
* Liquid & Raymarched Glass Refraction. Instead of simple CSS blur,
  WebGL/WebGPU glass surfaces actually bend and refract the colors and text
  moving behind them in real time, mimicking real optical crystal.
* Audio-Reactive & Data-Reactive Meshes. Ambient background blobs or particle
  fields subtly shift their viscosity, speed, and color temperature based on
  live app telemetry (e.g., calm, slow waves when operations are smooth;
  sharp, energetic pulses during high-activity spikes).

2. Multi-Sensory & Haptic Ergonomics
Futuristic software treats the screen like a physical instrument you can feel
and hear:

* Web Audio API Procedural Soundscapes. Rather than loading bulky `.mp3` files
  that lag, top apps synthesize microscopic sound effects in real time using
  the browser's Web Audio API—generating crisp, pitch-shifted clicks as you
  scrub through a timeline, or a soft harmonic chord when a complex workflow
  completes.
* Spatial Panning in Audio. If a notification slides in from the right side of
  the screen (or left in Arabic RTL), the subtle audio chime pans slightly to
  that corresponding ear in headphones.
* Mobile & Trackpad Haptics. Triggering micro-vibrations (`navigator.vibrate`)
  on mobile browsers or leveraging Force Touch / haptic APIs on supported
  hardware when snapping elements into a grid or hitting a threshold.

3. "Living" & Generative UI (Beyond Static Screens)
Instead of forcing every user through the exact same rigid menus, the
interface dynamically reshapes itself around intent:

* Ephemeral, On-Demand Components. Rather than opening a massive 20-field
  form, an AI-native interface renders a temporary, floating micro-widget
  tailored strictly to the exact task at hand—and dissolves it the second the
  task is done.
* Intent-Driven Morphing. If a user repeatedly switches between two specific
  views (e.g., checking Renewals due in Insurance and then sending a campaign
  in Marketing), the UI subtly surfaces a unified split-view pill or one-click
  bridge between them without the user ever configuring a setting.
* Spatial Canvases & Infinite Zoom (ZUI). Moving away from rigid pagination
  toward infinite, Figma-style zoomable workspaces where users can zoom out to
  see a bird's-eye macro view of all active projects, or zoom seamlessly into
  a single task down to the granular audit log.

4. Micro-Choreography & Attention Engineering
Great animation isn't decoration—it directs the human eye so the user never
feels lost:

* Staggered Cascade Rhythm (20ms–40ms offsets). When a grid of 9 cards loads,
  they never appear all at once (jarring) or one-by-one slowly (tedious). They
  cascade diagonally in `25ms` intervals so the eye naturally scans from
  top-left to bottom-right (or top-right to bottom-left in Arabic).
* Directional Continuity. If a user clicks "Next Step" moving forward in a
  workflow, the current screen exits to the left (`-20px`, `opacity: 0`) while
  the new screen enters from the right (`+20px` -> `0px`). Clicking "Back"
  reverses the exact physical trajectory.
* Eye-Tracking & Gaze-Friendly Contrast. Pure white (`#FFFFFF`) text on pure
  black (`#000000`) causes "halation" (visual blurring/eye strain) on modern
  OLED displays. Flagship dark interfaces use off-black surfaces (`#0A0C10` to
  `#12151C`) paired with soft alabaster text (`#EDEDEF` at `92%` opacity) and
  muted slate (`#8A8F98`) for secondary metadata.

5. Hardware-Grade Performance Discipline
Even the most futuristic visuals feel cheap if a single frame drops:

* Strict Film Editor-Only Animations. Never animate `width`, `height`, `top`,
  `left`, or `margin`—these trigger expensive browser layout recalculations.
  Only animate GPU-composited properties (`transform`, `opacity`, `clip-path`,
  and `filter`).
* 60fps / 120fps ProMotion Readiness. Designing physics calculations decoupled
  from frame rates (delta-time based) so animations feel equally buttery on a
  standard 60Hz office monitor and a 120Hz MacBook Pro or iPhone Pro display.
