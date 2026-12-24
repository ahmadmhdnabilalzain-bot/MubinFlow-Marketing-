# Unit 46: faults

Line numbers are those of the text as read.

## Floor guidelines (generated from org/floor-guidelines.json: not edited)

- skills/web-developer/library/floor/guidelines-general.md 145-148: every
  site must paint in 1 s or less; the construction, industrial,
  interiors, fashion, finance, logistics, food and hardware files allow
  2 s, and the settled line is 2.5 s. The files do not say which gate
  wins. To fix in the generator's data.
- skills/web-developer/library/floor/guidelines-home-services.md 17-19:
  asks for a ZIP control; the UAE has no postcode. Should read area or
  price check. To fix in the generator's data.

## Floor sector files (mended)

- skills/web-developer/library/floor/consumer.md:39-40: said largest paint
  under 4 s; now at or under 2.5 s, the settled limit.
- skills/web-developer/library/floor/hardware.md:37: said largest paint 3.0
  s or less; now 2.5 s or less, the settled limit.
- skills/web-developer/library/floor/software.md:52: said largest paint 3.0
  s or less; now 2.5 s or less, the settled limit.
- skills/web-developer/library/floor/fitness-wellness.md:29: said a club
  finder with a postcode field; now an area search, the UAE has no
  postcodes.
- skills/web-developer/library/floor/fitness-wellness.md:176: said a club
  finder with a postcode field; now an area search, the UAE has no
  postcodes.
- skills/web-developer/library/floor/home-services.md:21: said a ZIP field
  as the first control; now area, the UAE has no postcodes.
- skills/web-developer/library/floor/home-services.md:76: said a ZIP field
  as the first control; now area, the UAE has no postcodes.

## Web quality files (j10)

- skills/web-developer/library/j10/web-quality-to-handoff.md:17-19: said
  send the policy report-only; now a build of ours enforces it, as site QA
  fails a report-only header.
- skills/web-developer/library/j10/web-quality-to-handoff.md:23-27: said run
  the screen-reader script, then enforce after triage; now tree and keyboard
  pass with the reader listed as not run, and report-only only on a
  retrofit.
- skills/web-developer/library/j10/web-quality-to-handoff.md:29-31: said
  gate on enforcing after a week and on a screen-reader record; now enforced
  and tree and keyboard record.
- skills/web-developer/library/j10/web-quality-to-handoff.md:52-53: said
  report-only first, always; now only on a retrofit.
- skills/web-developer/library/j10/screen-reader-tests.md:38-40: said test
  with NVDA and VoiceOver as our rule, with no word that agents run no
  reader (accessibility AA says none is run or claimed); now says so.
- skills/web-developer/library/j10/screen-reader-tests.md:39: said JAWS is
  settled by the managing-director; now a new licence needs the owner
  (README line 149).
- skills/web-developer/library/j10/screen-reader-tests.md:119-120: gate
  asked a record per template with reader and browser, which no agent can
  make; now tree and keyboard record.
- skills/web-developer/library/j10/souq-launch-hardening.md:24-26: claimed a
  screen-reader pass and a JAWS spend for the managing-director; now tree
  and keyboard pass, no reader run.

## Interactive features (m13)

- skills/web-developer/library/m13/example-showroom-ar.md:24: said a paid AR
  service needs the managing-director; now the owner, since it is a new paid
  service.
- skills/web-developer/library/m13/playbook-interactive-feature-to-handoff.md
  lines 44-45: said name paid tools as settled by the
  managing-director; now needs the owner.
- skills/web-developer/library/m13/technique-choice.md:11: said a brand site
  starts at the top rung; now it has depth by one of live 3D, film or 3D
  made in advance (5bb).
- skills/web-developer/library/m13/technique-choice.md:19-22: said a brand
  site starts at live 3D; now one of the three, recorded (5bb).
- skills/web-developer/library/m13/technique-choice.md:46-49: said film or a
  still is only the fallback; now film or a sequence are equal picks.
- skills/web-developer/library/m13/technique-choice.md:65: said Unicorn paid
  tiers need the managing-director; now the owner.

## Rich sites

- skills/web-developer/library/rich/accessibility-3d-motion.md:163-165: said
  to run a screen-reader pass where one is available; none exists here, so
  it is recorded as not run.
- skills/web-developer/library/rich/field-measurement.md:28: the beacon
  object lacked the taps array that the later tap snippet pushes to; added.
- skills/web-developer/library/rich/playbook-3d-configurator.md:68-69: said
  run checks on the real phone; now on the emulated phone, since no
  real-device tool exists.
- skills/web-developer/library/rich/playbook-3d-configurator.md:84: the gate
  needed a target phone; now the emulated one.
- skills/web-developer/library/rich/playbook-3d-configurator.md:90: said a
  real screen-reader pass is done; now recorded as not run.
- skills/web-developer/library/rich/playbook-scroll-story.md:41: a brand
  story could ship with no depth; now one of live 3D, film or 3D made in
  advance (5bb).
- skills/web-developer/library/rich/playbook-scroll-story.md:95: the trace
  needed a target phone; now the emulated one, labelled so.

## Tool guides

- skills/web-developer/library/tools/media-make.md:18-20: said only the web
  developer may use the tool; other callers exist, so the line now says when
  this role calls it.

## Unit W3 files

-
  skills/web-developer/library/w3/bilingual-and-crawlable-rich-sites.md:89-90:
  said never draw Arabic on the canvas, against the fonts file and scene
  fallbacks; now follows the fonts method.
-
  skills/web-developer/library/w3/bilingual-and-crawlable-rich-sites.md:105-106:
  said a screen reader completes the task; none is run here, so keyboard and
  accessibility tree.

## Unit W1 (real-time 3D)

- skills/web-developer/library/w1/3d-camera-and-picking.md:43:
  the snippet used GLTFLoader without importing it.
- skills/web-developer/library/w1/3d-configurator-site.md:93:
  frame rate named a low-tier phone; now the emulated one.
- skills/web-developer/library/w1/3d-configurator-site.md:98-99:
  claimed a screen-reader check; none is run.
- skills/web-developer/library/w1/3d-menu-site.md:88-89:
  frame rate named a low-tier phone; now the emulated one.
- skills/web-developer/library/w1/3d-post-and-budgets.md:119:
  the instancing snippet used GLTFLoader without importing it.
- skills/web-developer/library/w1/3d-r3f-patterns.md:95-96, 116:
  reduced motion still eased the ring and dishes; easing time is now 0.
- skills/web-developer/library/w1/3d-shaders-glsl-tsl.md:143:
  the TSL snippet used GLTFLoader without importing it.
- skills/web-developer/library/w1/3d-shaders-glsl-tsl.md:195-196:
  asked for a real GPU browser; the site_check GPU film gives that.
- skills/web-developer/library/w1/3d-three-core.md:112:
  the snippet used GLTFLoader without importing it.
- skills/web-developer/library/w1/index.md:71-72, 129-132:
  asked for a real GPU browser and a real device run; now the GPU film, and
  a phone run is called emulated.
- skills/web-developer/library/w1/our-effects-library.md:29:
  frame budget on a phone; now an emulated phone.
- skills/web-developer/library/w1/repos-w1.md:19:
  a use verdict read as installable; the workspace installs only its
  allowlist.
- skills/web-developer/library/w1/shadcn-base-layer.md:20:
  told the agent to add packages that are not on the install allowlist.

## Unit W2 (scroll and motion)

- skills/web-developer/library/w2/css-scroll-vt.md:39:
  "Firefox is a week old" goes stale; now "Firefox is new".
- skills/web-developer/library/w2/gsap-core.md:16-19:
  the line map pointed past its headings; now their lines.
- skills/web-developer/library/w2/open-twins.md:152:
  anime.js read as installable; it is not on the site_workspace allowlist.
- skills/web-developer/library/w2/page-transitions.md:15:
  sent the agent to Astro, Next.js, SvelteKit or Swup, none on the install
  allowlist; now says use native transitions or report it.
- skills/web-developer/library/w2/playbook-case-study.md:133:
  said our own site would follow this flat plan, with no source; the
  sentence is cut.
- skills/web-developer/library/w2/playbook-story-scroll.md:92:
  asked for a trace on a real mid phone; we have none, so an emulated one,
  labelled.
- skills/web-developer/library/w2/repos-w2.md:8:
  a use verdict read as installable; the workspace installs only its
  allowlist.
- skills/web-developer/library/w2/repos-w2.md:132:
  chose dotLottie for a flat loop, against rive-lottie.md which picks the
  Lottie light build.
- skills/web-developer/library/w2/rive-lottie.md:14:
  neither player is on the install allowlist; now says use a still or video
  and report.
- skills/web-developer/library/w2/rive-lottie.md:89:
  asked to play on a mid phone; now an emulated one.
- skills/web-developer/library/w2/scroll-recipes.md:23-24:
  the line map was stale.
- skills/web-developer/library/w2/scroll-sequence.md:23:
  the line map was off by one.
- skills/web-developer/library/w2/type-and-arabic.md:18-19:
  the line map was stale for the type rules.

## Sweep 15

- skills/web-developer/library/w1/3d-shaders-glsl-tsl.md: said: Arabic only
  when the browser shapes it, then offered an MSDF atlas and
  troika-three-text for it. Now neither is used for Arabic. Why:
  scene-craft-techniques.md holds troika for Latin only.
- `skills/web-developer/library/floor/fitness-wellness.md` line 19: said "1.
  Dark or warm-black ground with photography as the only colour; one neutral or
  metal accent;"; now "1. The client's own colours (4lu, 4dw), else a dark
  ground; one accent;"; 4lu, 4dw.
- `skills/web-developer/library/floor/fitness-wellness.md` line 25: said "18 to
  25 pictures a page;"; now "as many pictures as the page needs;"; 4za.
- `skills/web-developer/library/floor/fitness-wellness.md` line 78: said "2.
  Black ground with photography as the only colour."; now "2. Seen there: black
  ground, photography as the only colour; the client's own colours come first
  (4lu)."; 4lu.
- `skills/web-developer/library/floor/fitness-wellness.md` line 62: said "There
  is no hero film to stop; under"; now "Under"; the page: it has a hero film.
- `skills/web-developer/library/floor/food-drink.md` line 40: said "five to
  seven items with the order or shop one visible at all times;"; now "three or
  four header links, the order or shop one visible at all times;"; 4jg: three
  or four header links.
- `skills/web-developer/library/floor/food-drink.md` line 41: said "a footer
  with places, contact and a language choice (Delta, Thunderbuns)."; now "a
  footer with places and contact; a language choice only where the client chose
  two (5bf)."; 5bf.
- `skills/web-developer/library/floor/food-drink.md` line 96: said "5. Language
  switch visible in the nav."; now "5. Language switch in the nav only if two
  languages were chosen (5bf)."; 5bf.
- `skills/web-developer/library/floor/food-drink.md` line 143: said "4. Hero
  picture under 400 KB per view; no page ceiling (5bb)."; now "4. Hero picture
  optimised (an aim, never a fail on size); no page ceiling (5bb)."; 4za, 5bb.
- `skills/web-developer/library/floor/food-drink.md` line 242: said "1. A
  product mock in the first screen with real-looking numbers."; now "1. A
  product screen in the first view from the client's real product (5ce); no
  invented figures (4yo, 5bv)."; 4yo, 5bv, 5ce.
- `skills/web-developer/library/floor/fitness-wellness.md`: found, not mended:
  this study is mended only by floor-guidelines --mend, which makes a paid call.
- `skills/web-developer/library/floor/food-drink.md`: found, not mended: this
  study is mended only by floor-guidelines --mend, which makes a paid call.
- `skills/web-developer/library/m13/technique-choice.md`: mended: depth ruling.
