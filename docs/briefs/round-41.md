ROLE: WORKER

# Round 41: the web developer's proof builds

Read `CLAUDE.md` first, then `docs/briefs/round-36.md` ("Rules for
every unit" apply here too). Your unit is named in the message that
started you. Branch `claude/r41-<unit>` in lower case; push only
there; open no pull request. Report to the lead session named in
that message, with `send_message`: what changed, the checks you ran
and their result, the site-judge numbers, and anything the brief got
wrong.

## Why

The owner expects the web developer to build websites at the level
of the galleries in `LEDGER.md` 4el, better than Lovable, Figma and
Wix produce as websites (4eo), with no GSAP (4ep). The skill matrix
(`docs/standards/skill-matrix-web.md`) has 0 of 24 rows built: no
proof has been run. This round runs proofs. Every site is for an
invented business (no real brand, person or client), in English and
Arabic from one source, original in look (technique only from the
library in `skills/web-library/`).

## Shared rules for every unit

- Tools: `packages/site-runtime` (Motion, Lenis, Three.js, the shader
  and scene blocks), `packages/asset-pipe` for 3D assets,
  `packages/site-judge` to see and measure the result, and the packs
  `skills/web-developer`, `skills/web-library`,
  `skills/quality-reviewer` (the website standard and sheet).
- No new dependency unless MIT, ISC, BSD or Apache-2.0, pinned, and
  named in your report. No downloaded media committed: generate
  images and models in code, or draw SVG; fonts are OFL and loaded
  from the build, not committed if over 200 KB.
- Arabic: real right-to-left layout (`dir="rtl"`, logical CSS
  properties), an Arabic face that suits the brand, and no claim that
  a native reader checked it (4cx).
- Run site-judge on your build. Fill the website sheet from
  `skills/quality-reviewer/checklists/website-sheet.md` honestly as
  the maker (a second reviewer will re-score), with the measured
  numbers, in your package's `PROOF.md`. Screenshots and videos stay
  out of git (add the output folder to `.gitignore`).
- Pass line (website standard): mean of 3 or more, lines 7 to 10 each
  at least 3, LCP under 2.5 s and CLS under 0.1 on the phone preset.
  If you miss it, say by how much and why; do not round up.
- Done when: `pnpm --filter <your package> typecheck` and its vitest
  pass, the build runs, site-judge runs, `PROOF.md` is filled, and
  `node tools/check-lines.mjs` passes. 150 minutes.

## WP1. Scroll story primitives and proof (matrix W06)

Files: `packages/site-runtime/src/scroll-timeline/**` (new),
`packages/site-runtime/tests/scroll-timeline*.test.ts`, and
`packages/proof-scroll/**` (new package).
Add pin and section-scrub primitives built on CSS scroll-driven
animations (`animation-timeline: view()` and `scroll()`), with a
Motion fallback where the browser lacks them and a static form for
reduced motion. Do not edit `src/index.ts`; your package imports from
the new folder's own `index.ts`, and the lead adds the export. The
proof: a five-beat scroll story for an invented perfume house with a
frame-sequence hero (frames drawn in code) and one pinned section.
Pass line also: 50 frames a second on the desktop scroll recording.

## WP2. WebGPU rung (matrix W09)

Files: `packages/site-runtime/src/gpu/**` (new),
`packages/site-runtime/tests/gpu*.test.ts`, `packages/proof-gpu/**`.
A compute-driven particle field in WebGPU (WGSL), falling back to a
WebGL2 version and then a poster, chosen by feature test and logged.
Do not edit `src/index.ts` (as WP1). A browser test forces each rung
(WebGPU off, WebGL off). The proof: a hero for an invented
desalination engineering firm.

## WP3. Clinic site from a brief (matrix W01, W24)

Files: `packages/proof-clinic/**` only.
A four-page site (home, services, doctors, book) for an invented
dental clinic in Dubai: one primary action per page above the fold
at 390 and 1440 px, a booking form that validates and shows its
states (no real sending), and a test that checks the one-action rule.

## WP4. Cafe site with interactive 3D (matrix W07, W14)

Files: `packages/proof-cafe/**` only.
A three-page site for an invented specialty coffee roaster: a
Three.js product hero (a bag or cup modelled in code, model under
1.5 MB, poster painted first, pointer-lit), a menu page and a visit
page. Pass line also: 45 frames a second on desktop.

## WP5. Law firm site, type and Arabic (matrix W13, W16)

Files: `packages/proof-law/**` only.
A three-page site for an invented commercial law firm in Abu Dhabi:
an editorial type system (a modular scale and a 12-column grid from
two numbers), an article page set in English and Arabic with matched
weights, and quiet, exact motion. A test that every text pair meets
WCAG AA contrast.

## Added: SJ2. site-judge, second version

Files: `packages/site-judge/**` only.
The proof builders found four gaps. (1) Interaction to Next Paint is
not measured: drive a click, a key press and a tap, read event timing
(PerformanceObserver `event`, durationThreshold 16) and report the
worst and the 75th percentile. (2) Only the root page is opened: take
a list of paths (`--pages / /services /book`) and judge each. (3)
Arabic is opened as `?lang=ar` only: accept `--ar-path /ar` so a site
with Arabic under its own path is judged there. (4) No throttled phone
run: add the phone profile from the website standard (CPU slowed 4
times, 1.6 Mbps down, 150 ms round trip, 390 by 844) and report LCP,
CLS and INP under it beside the unthrottled numbers. Keep the CLI
backward compatible; update README and tests. Done when typecheck,
vitest and check-lines pass and a run on
`packages/site-runtime/demo` shows all four. 90 minutes.
