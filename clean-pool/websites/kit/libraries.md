# The outside libraries a website of ours may load (the one list)

Locked at the exact version in the package named last;
`tools/kit-pages.test.mjs` checks each is installed at that version, loads,
and that no code on any pool page imports anything else. Weights are
gzipped, from our own bundles. For the first four, licences were read in the
installed package's licence file, dates and versions from the npm registry on
24 December 2026, and `pnpm audit` named no advisory that day. The weights
and licences of `motion` and React are the motion pages' own figures.

| Library | Version | Licence | Weight | Used for | Locked in |
| --- | --- | --- | --- | --- | --- |
| `three` | 0.187.0 | MIT | 190 KB | live 3D | `site-kit` |
| `@dimforge/rapier3d-compat` | 0.21.0 | Apache-2.0 | 1.6 MB | physics | `site-kit` |
| `@sparkjsdev/spark` | 2.4.0 | MIT | 0.9 MB | splats | `site-kit` |
| `maplibre-gl` | 6.23.1 | BSD-3-Clause | 420 KB | maps | `site-kit` |
| `motion` | 15.0.2 | MIT | 34 KB | page motion | `site-runtime` |
| `react` | 19.3.1 | MIT | 69 KB with react-dom | components | `ui-micro` |
| `react-dom` | 19.3.1 | MIT | counted above | components | `ui-micro` |

Last published: three, spark, maplibre and rapier all within the four months
before that day. Adding a library: it beats our own road, its licence is free
for commercial use, it is alive, no known hole, exact version, weight
measured, seen running. GSAP, Remotion, Lenis and OGL stay out. Our own
`lottie-kit` is not an outside library: the motion pages teach it.
