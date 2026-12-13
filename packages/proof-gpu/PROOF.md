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

## Round 48 (RES1): machine checks only

Date 2026-12-11. Nothing in the site was changed. Arabic check:
`packages/arabic-check` (OCR data fetched with `pnpm --filter
./packages/arabic-check data`), run on every Arabic page served from
127.0.0.1 by `checks/run.mjs`. Results and crops are in
`checks/arabic/`. Site-judge was run again (`--no-video --ar-path
/ar`); its numbers are in `checks/judge/pack.json`.

### Machine Arabic check

| page | verdict | words unread | errors | in `checks/` |
|---|---|---|---|---|
| 404 | passed | 0 | none | `arabic/404` |
| home | failed | 85 | digits-wrong-set | `arabic/home` |

Errors and large-size failures:

- home: digits-wrong-set: western digits, the brief chose arabic-indic (`2`)
- home: digits-wrong-set: western digits, the brief chose arabic-indic (`24`)
- home: digits-wrong-set: western digits, the brief chose arabic-indic (`000`)
- home: failed on read-back at 32 px or more: `حيث يصبح ٤٠ ٥٠٪ ٣ ٤ كيلوواط`

How to read it (the tool's own verdicts stand; these are limits, not
excuses):

- Every page reports the skip link ("skip to content") as unread at
  14 to 20 px: it is off screen until focused, so its screenshot is
  clipped. Many large-size failures are crops where the text was
  clipped, mid-animation or not yet painted (some crops are blank), so
  OCR had little to read. Whether any of these is a real defect is
  not settled by this run.
- The tool takes at most 40 Arabic blocks per page; longer pages are
  only partly covered.
- OCR counts vary between runs (the same page gave 81, 88 and 89
  findings).
- The tool crashes on Arabic inside inline SVG (`innerText` is absent
  on SVG elements). `checks/run.mjs` serves the HTML with a one-line
  shim for that; nothing else is changed.

### Site-judge, re-run

| run | fps mean | fps p5 | LCP ms | CLS | page MB | INP ms |
|---|---|---|---|---|---|---|
| desktop-en | 59.8 | 59.9 | 96 | 0.0018 | 0.12 | 16 |
| desktop-ar | 59.7 | 59.9 | 208 | 0 | 0.12 | 16 |
| phone-en | 60 | 59.5 | 164 | 0 | 0.12 | 24 |
| phone-ar | 60 | 59.5 | 192 | 0 | 0.1 | 32 |
| phone-en-throttled | | | 452 | 0.0001 | 0.14 | 104 |
| phone-ar-throttled | | | 476 | 0.0214 | 0.13 | 96 |

Phone runs have no frame rate in the judge's own output (shown n/a).
Within run-to-run noise of the numbers above in this file; no
measure moved enough to re-score lines 1 to 8 or 10.

### Line 9 (Arabic), re-scored

The machine half now exists and did not pass: no page of this site is
`passed` on every check apart from those marked passed in the table.
The reader panel half is not run (no model key, 4eg). Line 9 needs
both (website standard), so it stays below 3: score stays 2, capped.
Mean and verdict are unchanged.

GPU home has real error findings (mixed digit sets in Arabic runs: Western
`2`, `24`, `000` among Arabic-Indic). If the reviewer takes those as
confirmed, line 9 is 1 and the no-line-below-2 rule fails too.
