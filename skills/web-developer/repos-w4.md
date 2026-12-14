# Open-source libraries for fast, rankable rich sites

Use when choosing a library for field measurement, scene performance,
fonts, asset size, accessibility checks or search markup. Nothing here
is vendored: each is installed from the package registry for the
project that needs it, and the licence is carried into that project's
notices.

Verified: 2026-12-13. Read by the method below. [S848]

How each row was read: the package was downloaded from the npm
registry with the registry's pack command into its own folder, the licence file
at the
package root was opened and its heading read, and the registry's
version, `license` field and last-modified time were taken from `npm
view`. "Last activity" is therefore the registry's last change, not the
last commit. The source repositories were not opened (outside this
session's access); a licence file is the package's, and the repository
may differ. Three packages carry no licence file in the package (marked
"field only"): rely on the registry field and confirm the repository
before a client delivery.

Verdicts: **use** (commercial use allowed, maintained, fits);
**use as a tool** (run it, do not ship or link it); **study only**;
**reject**. Using a tool does not make the client's work carry its
licence. This is a reading for builders, not legal advice.

## Measurement and gates

- **web-vitals**: 6.2.3, Apache-2.0 (LICENSE read). Last activity
  2026-10-05. Gives: The field metrics and their attribution (the beacon in
  [field measurement](library/rich/field-measurement.md)); the pages here
  were tested with 4.2.4 and 6.2.3. Verdict: use.
- **lighthouse**: 13.8.0, Apache-2.0 (read). Last activity 2026-12-11.
  Gives: Lab audits for performance, accessibility, SEO; run here on a scene
  page. Verdict: use as a tool.
- **@lhci/cli**: 0.17.0, Apache-2.0 (read). Last activity 2026-12-09. Gives:
  Lighthouse on every build with assertions: the gate. Verdict: use as a
  tool.
- **sitespeed.io**: 44.2.0, MIT (read). Last activity 2026-12-13. Gives:
  Repeated lab runs and a dashboard for a client's budget. Verdict: use as a
  tool.
- **@unlighthouse/cli**: 0.20.0, MIT (read). Last activity 2026-11-20.
  Gives: Lighthouse over every URL of a site; finds the poor template.
  Verdict: use as a tool.
- **playwright**: 1.66.0, Apache-2.0 (read). Last activity 2026-12-13.
  Gives: Browser automation used for every test in this pack. Verdict: use
  as a tool.

## Scenes and workers

- **three**: 0.187.0, MIT (read). Last activity 2026-10-30. Gives: The
  renderer; tested here at 0.170.0 and 0.187.0 (0.187 splits into two module
  files: [loading order](library/rich/loading-order.md), section 5).
  Verdict: use.
- **@react-three/fiber**: 9.8.2, MIT (field only). Last activity 2026-12-06.
  Gives: React renderer; on-demand rendering; built here. Verdict: use.
- **@react-three/drei**: 10.7.9, MIT (read). Last activity 2026-12-03.
  Gives: `PerformanceMonitor`, adaptive pixel ratio, loaders, level of
  detail. Verdict: use.
- **@react-three/offscreen**: 0.0.8, MIT (read). Last activity 2026-08-07.
  Gives: A scene in a worker for R3F; version 0.0.x. Verdict: study only,
  then use if stable.
- **@react-three/a11y**: 3.0.0, MIT (read). Last activity 2026-08-07. Gives:
  Focus and keyboard for objects in a scene; its licence file contains a
  stray merge-conflict marker over the copyright line. Verdict: use after
  checking the repository.
- **@react-three/postprocessing**: 3.2.2, MIT (read). Last activity
  2026-10-21. Gives: Effects; each pass is a cost row in the tier table.
  Verdict: use.
- **postprocessing**: 6.39.6, Zlib (read). Last activity 2026-11-01. Gives:
  Effect library under it; Zlib is permissive. Verdict: use.
- **three-mesh-bvh**: 0.10.1, MIT (read). Last activity 2026-12-09. Gives:
  Fast picking on dense models (hover and click cost). Verdict: use.
- **detect-gpu**: 5.0.70, MIT (read). Last activity 2025-02-26. Gives: A GPU
  tier from a benchmark table; coarse input to the rung choice. Verdict:
  use.
- **r3f-perf**: 7.2.3, MIT (read). Last activity 2024-11-08. Gives: On-
  screen stats for R3F in development. Verdict: use in development only.
- **stats-gl**: 4.2.3, MIT (field only). Last activity 2026-07-10. Gives:
  Frame and GPU timing panel for WebGL and WebGPU. Verdict: use in
  development only.
- **comlink**: 4.4.2, Apache-2.0 (read). Last activity 2024-11-07. Gives:
  Calls into a worker like a function; small and stable. Verdict: use.

## Assets and fonts

- **@gltf-transform/cli**: 4.5.1, MIT (read). Last activity 2026-09-28.
  Gives: Compress, resize textures, prune a model to the tier budget.
  Verdict: use as a tool.
- **meshoptimizer**: 1.3.0, MIT (read). Last activity 2026-09-25. Gives:
  Mesh compression and simplification. Verdict: use.
- **draco3d**: 1.5.9, Apache-2.0 (field only). Last activity 2026-10-16.
  Gives: Draco geometry compression. Verdict: use.
- **sharp**: 0.35.6, Apache-2.0 (read). Last activity 2026-11-28. Gives:
  Image resize and AVIF or WebP encoding in a build; it ships a native
  library with its own notices. Verdict: use as a tool.
- **fonttools (`pyftsubset`)**: 4.69.1, MIT (read). Last activity n.d.
  (installed here). Gives: The subsetting used in [fonts](frameworks/rich-
  fonts-arabic-english.md). Verdict: use as a tool.
- **glyphhanger**: 7.3.0, MIT (read). Last activity 2026-12-01. Gives: Finds
  the glyphs a site uses to feed a subset. Verdict: use as a tool.
- **subfont**: 7.3.0, MIT (read). Last activity 2026-09-20. Gives: Subsets
  and inlines fonts per page in a build. Verdict: use as a tool.
- **fontaine**: 1.1.1, MIT (read). Last activity 2026-12-09. Gives:
  Generates fallback metrics (`size-adjust` and overrides). Verdict: use as
  a tool.
- **@capsizecss/core and @capsizecss/metrics**: 4.1.3 and 4.5.0, MIT (read).
  Last activity 2025-11-12 and 2026-11-17. Gives: Font metrics for fallback
  sums. Verdict: use as a tool.
- **@fontsource/noto-sans-arabic, ibm-plex-sans-arabic, cairo, tajawal**:
  5.3.1 each, OFL-1.1 (read). Last activity 2026-12-06. Gives: Arabic faces
  to subset; the licence allows commercial use and embedding; none of the
  four licence files names a Reserved Font Name. Verdict: use.
- **schema-dts**: 2.1.0, Apache-2.0 (read). Last activity 2026-10-02. Gives:
  TypeScript types for JSON-LD, so markup is checked in the build. Verdict:
  use.

Font licence terms (OFL, Reserved Font Names, use by medium) are unit W5's:
see [font licences](../design-foundations/fonts/licences-in-practice.md).

## Accessibility and search

- **axe-core**: 4.14.1, MPL-2.0 (read). Last activity 2026-12-11. Gives:
  Accessibility rule engine; file-level copyleft, so unmodified use as a
  test tool is fine. Verdict: use as a tool.
- **@axe-core/playwright**: 4.14.1, MPL-2.0 (read). Last activity
  2026-11-24. Gives: axe inside the Playwright tests. Verdict: use as a
  tool.
- **pa11y**: 10.0.0, LGPL-3.0-only (read). Last activity 2026-11-26. Gives:
  Command-line accessibility runs. Verdict: use as a tool; do not link it
  into shipped code.
- **rendertron**: 3.1.0, Apache-2.0 (read). Last activity 2022-06-26. Gives:
  A server-side renderer for bots (dynamic rendering). Verdict: reject:
  unmaintained since 2022 and Google calls dynamic rendering a workaround,
  not a recommendation [S828].

## Not used, and why

- Paid performance and rendering services (hosted prerender, paid
  real-user monitoring): the pack allows no paid service.
- Any package whose licence file was not read: not listed.

## Related

[Rich-site index](w4-index.md),
[field measurement](library/rich/field-measurement.md),
[fonts](library/rich/fonts-arabic-english.md),
[threads and budgets](library/rich/threads-and-budgets.md).

## Choosing

- Take the lightest package that does the job: measurement and
  gates before scenes; a worker or asset tool only when the budget
  sheet names the need.
- Use, study or reject: use only with the licence file read and the
  version pinned; study-only items never ship.
- Does not fit: a package with no licence text or a custom, AGPL or
  GPL licence; the managing-director agent settles before any use.
- Trap: dates here are a snapshot; re-read before each project.
