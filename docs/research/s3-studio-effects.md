# Studio effects: what to build, ranked, and what separates the best

Unit s3-t3. Study date 2026-12-06. Specification only: nothing is built.
Part files (families 1 to 7, 8 techniques each, 56 in all; part 8 holds
the bar and the questions):

1. `s3-studio-effects-1-type.md` (codes T1 to T8)
2. `s3-studio-effects-2-joins.md` (J1 to J8)
3. `s3-studio-effects-3-camera.md` (C1 to C8)
4. `s3-studio-effects-4-picture.md` (P1 to P8)
5. `s3-studio-effects-5-finish.md` (F1 to F8; the F is finish, not a family)
6. `s3-studio-effects-6-graphics.md` (G1 to G8)
7. `s3-studio-effects-7-core-sound.md` (M1 to M8)
8. `s3-studio-effects-8-bar-and-questions.md` (the bar; questions)

## The line that was held

Open-source code may be used under its licence. For anything
proprietary only what the tool publicly does and says was studied
(documentation, feature pages, published parameters, tutorials, names)
and the technique is described: what moves, how, how long, which curve.
No code, project file, preset file, template, font or footage was copied
or fetched; nothing needed an account, a key or a bypass. Adobe's help
pages refused automated access (HTTP 403) and were not worked around.
No product name is used as a component name.

## Legend

Evidence for the technique, in each item's "Seen" line:

- V: a page that was opened and read, with the passage that backs it.
- S: a search result or listing only (title and snippet); the page was
  not read. Weaker than V.
- K: known public behaviour of the tool; no page was opened in this
  study. Weakest; treat as a lead for the next worker to confirm.

Numbers:

- P: published value, or taken from a page we read, or from the
  `motion-design` pack with its sources.
- E: our estimate from the pack's rules, stated as a starting point
  that a rendered-frame test may move.

Item codes: letter by family (T type, J join, C camera, P picture,
F finish, G graphics and brand, M core and sound) and number.
`[V GS Staggers]` reads: V, short address GS, page Staggers.

## Short addresses (retrieved 2026-12-06)

- GS: https://gsap.com/docs/v3 (pages: Plugins/SplitText, Eases,
  Eases/CustomWiggle, Eases/CustomBounce, and
  https://gsap.com/resources/getting-started/Staggers/)
- MS: https://www.motionscript.com/articles/bounce-and-overshoot.html
- M10: https://motion.dev/docs/spring (spring options, generator)
- CB: https://raw.githubusercontent.com/carbon-design-system/carbon/main/
  packages/motion/README.md; curves and durations read from the
  published npm package `@carbon/motion` (tarball from the registry)
- FL: https://fluent2.microsoft.design/motion
- AT: https://atlassian.design/foundations/motion
- FF: https://ffmpeg.org/ffmpeg-filters.html (xfade, vignette, sidechain
  compress, loudnorm, minterpolate, lut3d, chromashift and others)
- NPM: https://registry.npmjs.org/<package>/latest (licence and version
  of each package; the gl-transitions tarball for its 482 join names)
- WP: https://en.wikipedia.org/wiki/<page> (Ken_Burns_effect,
  Dolly_zoom, Motion_blur, Bokeh, Halation, Chromatic_aberration,
  Lens_flare, Film_grain, Parallax_scrolling, Slow_motion, Vignetting,
  Rolling_shutter, Bloom_(shader_effect), Glitch_art, Matte_(filmmaking),
  Kinetic_typography, Lower_third, Ducking, Rack_focus, Whip_pan,
  Match_cut, Camera_shake)
- RM: https://www.remotion.dev/docs/transitions/presentations
- AWS: https://docs.aws.amazon.com/nova/latest/userguide/
  prompting-video-camera-control.md (camera and speed vocabulary)
- LU: https://lumalabs.ai/news/ai-camera-movement-prompts
- RW: https://runway.com/resources/ai-camera-control
- KW: https://www.kapwing.com/resources/the-complete-ai-camera-prompt-
  guide-77-shots-and-movements/
- CC: https://www.capcut.com/resource/caption-style
- MDN: https://developer.mozilla.org/en-US/docs/Web/CSS/mix-blend-mode
  and `.../easing-function/linear`
- AR: https://www.w3.org/TR/alreq/ (Arabic layout requirements: joining,
  tatweel, ZWJ)
- AE: Adobe help pages (text animators, trim paths, depth of field):
  refused, 403. Facts tagged S AE come from search-result snippets and
  tutorial listings only.
- MK: marketplace listings from search results (Envato Elements
  kinetic typography, lower-third and title packs): S only.
- pack: `skills/motion-design/` of this repository, and its
  `sources.md` (Material tokens S19, interface guidance S20 and S21).
- REF: `docs/research/s3-reference-coffee.md` and `-2.md`, on the
  integration branch (fetched midway).

## Evidence in the main, and its weak places

- Read in full or in part and used for numbers: the Carbon motion
  package (six curves, three duration tokens), the motion library's
  spring page, the expression article on overshoot and bounce, the
  GSAP pages on splitting, staggering, wiggle and bounce, FFmpeg's join
  list and mix filters, the camera vocabularies of three generative
  tools, the Arabic layout requirements, encyclopaedic pages on optics
  and film technique, npm licence fields.
- Search results only: Adobe text animators, trim paths and depth of
  field; marketplace packs; CapCut and the short-video editors' presets.
  The parameter lists for those come from the tools' public parameter
  names as listed in tutorials and snippets and from our reasoning.
- No frame, preview strip or video was looked at in this study. For
  what brands actually show, the REF study (twenty pieces, frames
  and pages, no video watched) is the evidence.

## What the reference study says, and how it moved the list

From REF (observations of 20 published coffee pieces, 8 brands; (s) seen
in a frame, (r) read; no sound, motion or cut rate observed except one
piece):

- The product is real or photoreal in 17 of 20; none draws the product
  in flat shapes. So components that dress and place real picture
  (grade, grain, optics, cut-out placement, depth, focus, speed ramp)
  rank above drawn graphics.
- Shallow depth of field in 16 of 20; directional coloured light in 10;
  macro views in 10; hands in 14; faces in 12. So `cam.focus-pull`,
  `fin.bloom`, `fin.halation` and macro treatments earn their place.
- Lettering is short: 8 of 20 show any, lines of 3 to 6 words, 40 to 65
  per cent of frame width where measured, no paragraph. So type
  components are tuned for a few big words, not for dense copy; T4
  captions are for speech, not for these brand films.
- Animated graphics appear in 4 of 15 leader pieces, always as story:
  a character, the cup's own art, a spectacle in a real place. Charts,
  diagrams and interface mock-ups appear in none. So data components
  (G2, G3) are ranked for software, finance and real-estate clients, not
  for hospitality, and are marked field-dependent below.
- Gap: no Arabic lettering in any of the 20; no vertical piece studied;
  no cut rate (one piece, 2.1 cuts per ten seconds). Our Arabic and
  9:16 numbers are therefore estimates from the packs and the W3C
  requirements, not from brand work.

## Counts by family

| Family | Techniques |
|---|---|
| 1 Type in motion | 8 |
| 2 Transitions and joins | 8 |
| 3 Camera, depth and 3D | 8 |
| 4 Picture treatment, masks and time | 8 |
| 5 Finish | 8 |
| 6 Graphics, data and brand elements | 8 |
| 7 Motion core and sound | 8 |
| Total | 56 |

Seven workers can take one family each. Family 7 should be built first
or in step: the others call its curves, stagger, composer and cues.
Work is roughly even: each family is about 8 components plus tests;
family 5 and 3 need shader work, family 7 needs a small audio engine.

## Ranked build list (build in this order; family in brackets)

Rank, code, component id.

1. M1 `core.curves` (7)
2. M8 `core.composer` (7)
3. M2 `core.stagger` (7)
4. M7 `core.level-guard` (7)
5. T1 `type.line-mask-rise` (1)
6. T2 `type.word-cascade` (1)
7. J8 `join.dissolve-family` (2)
8. C1 `cam.move` (3)
9. F1 `fin.grade` (5)
10. F2 `fin.grain` (5)
11. G7 `brand.end-card` (6)
12. G6 `brand.logo-reveal` (6)
13. T4 `type.caption-active-word` (1)
14. P3 `pic.cutout-in-scene` (4)
15. P1 `pic.mask-reveal` (4)
16. J1 `join.whip-blur-push` (2)
17. J2 `join.shape-wipe` (2)
18. F7 `fin.shutter-blur` (5)
19. C2 `cam.layer-parallax` (3)
20. M5 `snd.cues` (7)
21. M6 `snd.mix` (7)
22. T3 `type.range-animator` (1)
23. G5 `brand.lower-third` (6)
24. J6 `join.cover-reveal-slide` (2)
25. M3 `core.settle` (7)
26. P4 `pic.speed-ramp` (4)
27. F3 `fin.bloom` (5)
28. C3 `cam.depth-photo` (3)
29. G2 `gfx.counter` (6, field-dependent)
30. P2 `pic.text-matte` (4)
31. J4 `join.shape-match` (2)
32. C7 `cam.focus-pull` (3)
33. T8 `type.bilingual-lockup` (1)
34. F5 `fin.optics` (5)
35. G4 `gfx.callout` (6)
36. P8 `pic.rhythm-cuts` (4)
37. M4 `core.beat-grid` (7)
38. C6 `cam.handheld` (3)
39. T5 `type.phrase-stack` (1)
40. G1 `gfx.stroke-draw` (6)
41. J3 `join.zoom-through` (2)
42. G3 `gfx.chart-grow` (6, field-dependent)
43. F6 `fin.light-sweep` (5)
44. T7 `type.behind-subject` (1)
45. P5 `pic.split-grid` (4)
46. F4 `fin.halation` (5)
47. J5 `join.luma-matte-wipe` (2)
48. J7 `join.flash-and-leak` (2)
49. C5 `cam.arc` (3)
50. G8 `gfx.offer-badge` (6)
51. P6 `pic.device-frame` (4, software clients)
52. T6 `type.stroke-to-fill` (1)
53. P7 `pic.freeze-pop` (4, playful brands only)
54. F8 `fin.glitch` (5, playful or tech only)
55. C4 `cam.dolly-zoom` (3)
56. C8 `cam.turntable` (3, needs a supplied model)

Why this order: first what every piece needs (curves, composer, level
guard, one type reveal, a quiet join, a camera move, grade and grain,
an end card and a mark), then what lifts picture to the REF pattern
(cut-out, depth, focus, shutter blur, speed ramp, bloom), then sound,
then field-dependent and playful items last.

## The five that matter most in each family

1. Type in motion: T1 line mask rise; T2 word cascade; T4 active-word
   captions; T3 range animator (the engine behind the first two); T8
   bilingual lockup (the UAE need that no template market serves).
2. Transitions and joins: J8 the quiet dissolve family and the plain cut
   rules; J1 whip blur push; J2 shape wipe from a motivated origin; J4
   shape match; J6 cover, reveal and push.
3. Camera, depth and 3D: C1 named moves; C2 layered parallax; C3 depth
   photo; C7 focus pull; C6 handheld drift.
4. Picture treatment, masks and time: P3 cut-out placed in a scene; P1
   mask reveal; P4 speed ramp; P2 text matte; P8 rhythm cuts.
5. Finish: F1 grade; F2 grain; F3 bloom; F7 shutter blur; F5 optics.
6. Graphics, data and brand: G7 end card; G6 logo reveal; G5 lower
   third; G2 counter; G4 callout.
7. Motion core and sound: M1 curves and springs; M8 composer; M2
   stagger; M5 synthesised cues; M6 mix and ducking.

Also considered and not ranked (candidates for a second round): text on
a path, particle bursts, a map route, glass-panel backdrop blur, a
scramble or decode text effect, liquid and 3D extruded logos, a shape
morph engine, and vector animation playback. The last (Lottie MIT, Rive
MIT [V NPM]) is better used as an import than rebuilt.

## What separates leading work, and what could not be learned

Checklists per family (about 45 checkable statements, each with its
evidence) and 13 questions for a viewer model or a person are in
`s3-studio-effects-8-bar-and-questions.md`.

## Licence and use flags for the lead

- GSAP (3.15.1) is under its own "standard no-charge" licence, not an
  OSI licence, and the owner ruled no GSAP: do not build it in. We
  specify the techniques without it. [V NPM]
- Remotion and `@remotion/transitions` carry a licence file, not MIT
  (the studio design already excludes them as a dependency); its sound
  and motion-blur packages are source-available only. [V NPM]
- MIT: anime.js 5.0.0, motion 15.0.1, lottie-web 5.13.0, three 0.187.0,
  pixi.js 8.23.0, gl-transitions 3.7.0, tsparticles 4.6.0, rough-notation
  0.5.1, matter-js 0.20.0, lenis 1.3.30, opentype.js 2.0.0, harfbuzzjs
  1.6.4, @rive-app/canvas 2.57.1. Apache-2.0: hyperframes 0.10.15,
  @theatre/core 0.7.2. Zlib: postprocessing 6.39.6. Unlicense: ogl 1.0.11.
  (Licence field of each package's latest version, read 2026-12-06; the
  licence file of each is to be read before pinning.)
- Depth-estimation, segmentation, optical-flow and beat-tracking models:
  licences vary and larger variants are often non-commercial; none is
  chosen here. This is a check for the lead (items C3, P3, P4, M4).
- Join shaders in gl-transitions are individually MIT as a package;
  each file's header names its author: keep the notices.

## Risks

- The strongest numbers (curves, springs, overshoot mathematics,
  stagger options) come from pages read; the Adobe-derived parameter
  models (text animators, trim paths, depth of field, track mattes) are
  from snippets and public parameter names and are the first thing a
  builder should check against a rendered test.
- Many timings are our estimates (E). They must be validated by the
  rendered-frame tests and by a viewer before they are called a
  standard.
- The REF study covers coffee, landscape, English and no sound; it
  cannot tell us about vertical pieces, Arabic or any other field. The
  ranking leans to real-picture work for that reason; software, finance
  and property clients will need their own reference study.
- Marketplace evidence is listings only; what a pack contains is not
  verified file by file and none was downloaded.
- GSAP and Remotion are ruled out. The licence of any model is a
  decision for the lead before use.
