# Example (fictional): Dune Light Gallery, sound and fluid type

Verified: 2026-12-14. Dune Light Gallery is an invented Dubai art space;
all figures are invented.

Brief: "A quiet, elegant exhibition page, with a soft sound when a
work opens, readable on every phone, in English and Arabic."

- Type: the fluid-type sum for 28 to 56 px over 320 to 1440 for the display
  headings (ratio 2, passes); Arabic headings matched alef to Latin cap
  height, then 5 to 10 percent larger if they still look smaller; body
  fixed 17 px. Display face `optional` with a preload; body `swap` with
  a matched fallback. Measured: no font-caused layout shift.
- Sound: a toggle, off by default, remembered. One `AudioContext`,
  created on the toggle click; six cues under 30 KB each decoded once;
  a 0.15 gain bed streamed from an `<audio>` element. Every cue pairs
  with the visual open. Paused when the tab is hidden.
- Not done: autoplay, sound on scroll, music on the home page.
- Misfit noted: the gallery's visitors browse in public places; the
  toggle label says "Sound" with a speaker icon and an accessible name.
- Test: console clean; zoom 200 percent at 320 px; gesture-created
  context confirmed in code review. A real-phone autoplay test was not
  run here (headless could not reproduce suspension).

Near options rejected: GSAP-style scroll choreography (not used in this
pack), a background music loop (annoys, fails autoplay).

## Choosing

- **Sound as a toggle, or autoplay**: a toggle, off by default,
  remembered; autoplay fails on phones and annoys in public places.
- **Cues, or a music bed**: short cues tied to a visible action; a
  quiet bed only when the client asks and the toggle stays.
- **Fluid type, or fixed steps**: fluid for display headings with
  checked ratios; body text fixed.
- **Does not fit**: a clinic or a checkout page, where sound adds no
  value.
