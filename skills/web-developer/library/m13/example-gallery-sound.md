# Example (fictional): Dune Light Gallery, sound and fluid type

Verified: 2026-12-14. Dune Light Gallery is an invented Dubai art space;
all figures are invented.

Brief: "A quiet, elegant exhibition page, with a soft sound when a
work opens, readable on every phone, in English and Arabic."

- Type: `scripts/fluid-type.mjs 28 56 320 1440` for the display
  headings (ratio 2, passes); Arabic headings 15 percent larger; body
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
