# Proof WP2: WebGPU rung (matrix W09)

Invented firm: Nuqta Water Engineering (desalination). No real brand,
person or client. English and Arabic from one source
(`src/content.ts`, `src/page.ts`). Scorer: the maker, not a reviewer.

## What was built

- `packages/site-runtime/src/gpu/`: a compute-driven particle field.
  Rung 1 WebGPU (WGSL compute and render passes, positions never leave
  the GPU). Rung 2 WebGL2 (the same rules as transform feedback). Rung
  3 a poster (SVG drawn from the same rules, already in the HTML).
- The rung is chosen by feature test and logged (`[gpu] ...` console
  lines, `data-gpu-rung`, `field.log()`). A rung that throws or loses
  its device hands over to the next. Back-pressure on WebGPU, and the
  particle count steps down if frames run long.
- Tests: `site-runtime/tests/gpu.test.ts` (16, rules, ladder, poster,
  shader constants agree) and `gpu.browser.test.ts` (10, each rung
  forced: WebGPU, WebGPU off, no `navigator.gpu`, both off, WebGL
  really missing, injected failure, reduced motion, Arabic, pixels).
  `proof-gpu/tests` (25, build, contrast, rungs on the real page).

## Measured (site-judge, desktop 1440x900 and phone 390x844)

WebGL2 rung (judge's own flags, software GL):

| run | fps | LCP ms | CLS | page |
|---|---|---|---|---|
| desktop-en | 58.7 | 92 | 0.0018 | 0.11 MB |
| desktop-ar | 59.1 | 108 | 0.0009 | 0.11 MB |
| phone-en | 59.9 | 156 | 0 | 0.12 MB |
| phone-ar | 59.9 | 80 | 0 | 0.10 MB |

WebGPU rung (`scripts/chromium-gpu.sh`, software Vulkan):

| run | fps | LCP ms | CLS | page |
|---|---|---|---|---|
| desktop-en | 19.7 | 380 | 0.0017 | 0.12 MB |
| desktop-ar | 17.8 | 156 | 0.0003 | 0.12 MB |
| phone-en | 38.5 | 104 | 0 | 0.11 MB |
| phone-ar | 37.5 | 116 | 0 | 0.12 MB |

Reduced motion: pass. No-WebGL form: pass. No sideways scroll at 390.
Hero: HTML 57 KB with the poster, script 17 KB, fonts 46 to 89 KB.
GPU buffers: 16 bytes a particle; 40,000 at start, 10,000 after the
software GPU made frames long (160 KB).

Throttled phone profile (CDP: CPU 4x, 1.6 Mbps, 150 ms RTT, 390x844,
`scripts/throttle.ts`; INP is the longest event of 16 ms or more, a
tap and a key press):

| rung | lang | LCP ms | CLS | INP ms |
|---|---|---|---|---|
| webgl2 | en | 508 | 0.0001 | 72 |
| webgl2 | ar | 508 | 0.0210 | 72 |
| webgpu | en | 516 | 0.0001 | 96 |
| webgpu | ar | 532 | 0.0210 | 88 |

## Pass line

Missed: mean 2.7 (needs 3.0); lines 8 and 9 under 3. After the input pass
(below) line 7 meets every number; worst INP is 96 ms.

- Line 7: LCP 0.5 s, CLS 0.021, INP 96 ms worst (limit 200), on both
  rungs, in software GPU with the CPU slowed 4x. Score 3. A real GPU
  is not measured here.
- Line 9: the Arabic has not been read by a person: the stop applies.
- Line 8: not checked: screen reader, an automated WCAG audit.

The input pass (before it the WebGPU rung had INP 240 to 312 ms):
a frame is skipped while the last GPU submit is unresolved; nothing
awaits a buffer map in the frame or input path; the pointer listener
is passive and only writes numbers read by the next frame; the
count steps down after 20 frames or 0.6 s over 24 ms; the phone
starts at 6,000 particles on WebGPU. The judge's fps and LCP tables
above were measured before this pass and not repeated.

## Website sheet (maker's score)

| # | Line | Score | Evidence |
|---|---|---|---|
| 1 | Concept | 3 | the membrane decides; holds with motion off (poster) |
| 2 | Craft | 3 | one palette, one pair of faces, no template look |
| 3 | Motion | 3 | motion is the idea; one set of curves; pause; static form |
| 4 | Depth | 3 | WebGPU compute, WebGL2, poster, chosen and logged |
| 5 | Type | 3 | IBM Plex Sans and Plex Sans Arabic, OFL, matched |
| 6 | Detail | 2 | hover, focus, 404, skip link; no form or empty states |
| 7 | Performance | 3 | LCP 0.5 s, CLS 0.02, INP 96 ms, page 0.12 MB |
| 8 | Accessibility | 2 | contrast, keyboard, alt text, pause; no reader |
| 9 | Arabic | 2 | mirrored, DOM text, loaded face; no reader. Stop applies |
| 10 | Mobile | 3 | no sideways scroll, 44 px targets, own layout |

Scored 10, mean 2.7. Lines 1, 2, 3 each 3 or more: yes. Lines 7 to 10
each 3 or more: no (8, 9). Stops hit: Arabic unread. Verdict: return.

## What the brief got wrong or left out

- A WebGPU canvas dies on its first frame under the judge's flags
  (device lost; the ladder fell to WebGL2, as designed). It needs
  `--use-vulkan=swiftshader --use-angle=vulkan`; the site-judge CLI has
  no flag option, so `scripts/chromium-gpu.sh` wraps the browser.
- The judge's LCP is not throttled, and it measures no INP; its GL
  bytes do not count WebGPU buffers.
- New dev dependencies: `@webgpu/types` 0.1.74 (BSD-3-Clause),
  `@fontsource/ibm-plex-sans` and `-arabic` 5.3.1 (SIL OFL 1.1, fonts,
  copied into dist at build, not committed).
- Edited outside the listed files: `site-runtime/package.json`,
  both tsconfigs (WebGPU types), `.gitignore`, `pnpm-lock.yaml`.
- Screenshots and videos are in `.cache/` (ignored).

## Round 51 (PF1)

Fault: the Arabic home page mixed Western digits (`2`, `24`, `000`)
into Arabic runs. The status line took its count from the browser
(`toLocaleString(lang)`, Western grouped digits) and the line named
`WebGL2`, whose trailing `2` fell into the next Arabic run.

Fix, one digit set per run by the site's own rule (Arabic-Indic, as
`b1_n` to `b3_n` already use): `src/count.ts` formats the count with
`ar-u-nu-arab` in Arabic and `en` in English, and the Arabic WebGL
line now reads `WebGL` then the version in words and Arabic-Indic
(`الإصدار ٢`). Test: `tests/digits.test.ts` (3 tests; it fails on the
old line and the old formatter).

`packages/arabic-check` on `/ar/` of the built site, `--digits
arabic-indic`:

| build | verdict | digit findings | other errors |
|---|---|---|---|
| before | failed | 3 (`2`, `24`, `000`) | 1 `arabic-as-image` |
| after | failed | 0 | 1 `arabic-as-image` |

`arabic-as-image` is the checker's OCR reading the particle poster as
words that are not in the page text (it reads different noise on each
run); it is not a digit or font fault here, and it belongs to the
checker's repeatability work (AC2, item 6). The run used the checker
with the inline-SVG text fix (AC2, item 1) applied locally, because
the checker as committed stops on a page with Arabic inside SVG.
