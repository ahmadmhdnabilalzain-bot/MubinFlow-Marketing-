# Open-source libraries for motion, scroll and transitions

Use when choosing a library for motion, smooth scroll, text splitting,
page transitions, Rive or Lottie, and when a client or a reference
site names one. Each entry has the licence read from the project's
own LICENSE file (or, where the file was not found, from the npm
registry field, and said so), the last activity, what it gives, and a
verdict. Nothing is vendored: we install from the registry and pin.
A verdict of use is about the licence: `site_workspace` installs only
its allowlist, so report any other package as not built.

Verdicts: **use** (commercial use allowed, kept up, fits the stack);
**study only** (read it for method, do not ship it, or ship only
where a client already holds it); **reject** (stale, unsafe for the
page or wrong for Arabic).

Verified: 2026-12-13. "Last activity" is the registry's last-modified
date on 2026-12-13, not a repository push date. [S607]
Method files: [index](../../w2-index.md).

## Scroll, motion and timelines

- **GSAP** (gsap 3.15.1). Licence: Standard "No Charge", not an OSI
  licence; free for commercial use, bars no-code animation builders
  that compete with Webflow. [S600][S607] Last activity 2026-12-11.
  Gives: timelines, ScrollTrigger, SplitText, Flip, MorphSVG and more.
  Verdict: study only (LEDGER 4dx); not used in any build.
  See [GSAP core](gsap-core.md).
- **Lenis** (lenis 1.3.30). MIT, LICENSE read. [S609] Last activity
  2026-12-01. Gives: smooth scroll on native scroll, anchors,
  nested-scroll handling, snap package. Verdict: **reject** for our
  builds: native scroll only ([smooth scroll](smooth-scroll.md), LEDGER
  4sh item 103). Run for study. [S608]
- **Locomotive Scroll** (5.1.2). MIT, LICENSE read. [S638] Last
  activity 2026-12-02. Gives: Lenis plus parallax helpers; depends on
  Lenis 1.3.27. [S607] Verdict: study only, like Lenis.
- **Motion** (motion 15.0.2). MIT, LICENSE read. [S636] Last activity
  2026-12-08. Gives: `animate`, `stagger`, `scroll`, `inView`,
  springs, layout animation in React. Verdict: **use**. Run. [S610]
- **anime.js** (animejs 5.0.1). MIT, LICENSE read. [S637] Last
  activity 2026-12-08. Gives: timelines, SVG path draw and morph,
  scroll observers. Verdict: **use** for SVG-heavy sections, pinned at
  4.5.0 until a build tests 5.x. Not run here.
- **react-spring** (@react-spring/web 10.1.2). MIT, LICENSE read.
  [S640] Last activity 2026-11-26. Gives: physics springs for React.
  Verdict: **use** in a React app that needs springs; Motion covers
  the rest. Not run here.
- **auto-animate** (@formkit/auto-animate 0.11.0). MIT, LICENSE read.
  [S641] Last activity 2026-11-23. Gives: one-line add, remove and
  move animation for lists. Verdict: **use** for lists in apps; check
  reduced motion. Not run here.
- **ScrollMagic** (2.0.9). Registry licence field "MIT OR GPL-3.0+";
  LICENSE file reads MIT. [S642][S607] Gives: scroll scenes.
  Verdict: **reject**; CSS timelines and Motion replace it, and the
  dual licence needs a ruling.
- **AOS** (2.3.4). MIT, LICENSE read. [S643] Last activity
  2022-06-13. Gives: reveal on scroll by data attribute. Verdict:
  **reject**; stale, and a CSS `view()` reveal does the job.
- **tempus and hamo** (darkroom.engineering helpers, MIT). [S648]
  Gives: a shared frame loop and viewport hooks that sit beside Lenis.
  Verdict: study only. Not run here.

## Text splitting

- **Our splitter** (in [type motion](type-and-arabic.md)). Licence: ours. Run,
  0 pixels different on Arabic. Verdict: **use**.
- **SplitText** (inside GSAP). Same licence and verdict as GSAP.
  [S602]
- **Splitting** (splitting 1.1.0, MIT per registry). Last activity
  2024-05-31. Gives: splits into chars, words, lines with CSS
  variables. Verdict: study only; its character split is not safe for
  Arabic. Licence file not found at the usual path; field read from
  the registry. [S607]
- **SplitType** (split-type 0.3.4, ISC per registry). Last activity
  2023-10-22. Verdict: **reject**; stale and character-based.

## Page transitions and view transitions

- **Astro** (7.5.1). MIT, LICENSE read. [S645] Last activity
  2026-12-11. Gives: `<ClientRouter />`, `transition:name`,
  `transition:persist`. Verdict: **use**. Run. [S619]
- **SvelteKit** (@sveltejs/kit 3.5.2). MIT, LICENSE read. [S646]
  Last activity 2026-12-08. Gives: `onNavigate` for transitions.
  Verdict: **use**. Not run here. [S623]
- **Next.js** (16.5.1). MIT per registry. [S607] Last activity
  2026-12-13. Gives: `<ViewTransition>` support. Verdict: **use**.
  Not run here. [S620]
- **Swup** (4.10.0). MIT, LICENSE read. [S639] Last activity
  2026-09-03. Gives: a page-swap router with animation hooks.
  Verdict: **use** only to keep a scene alive across pages. Not run.
- **Barba.js** (@barba/core 2.10.3, MIT per registry). Last activity
  2024-08-12. Verdict: study only; Swup is kept up. [S607]
- **view-transitions-polyfill** (1.0.6, ISC per registry). Last
  activity 2025-07-29. Verdict: study only; with the API Baseline,
  prefer no polyfill. Not run here. [S607][S613]
- **WICG view-transitions** (the specification reports). W3C
  Software and Document Licence. [S647] Verdict: read for method.

## Rive and Lottie

- **Rive web runtime** (@rive-app/canvas-lite and canvas 2.59.0).
  MIT, LICENSE read. [S625] Last activity 2026-12-09. Gives: state
  machines on canvas. Verdict: **use** (canvas-lite). Run. [S624]
- **Rive React** (@rive-app/react-canvas 4.43.0, MIT per registry).
  Last activity 2026-12-10. Verdict: **use** in a React app. Not run.
- **lottie-web** (5.13.0). MIT, LICENSE read. [S628] Last activity
  2025-05-21. Gives: Lottie player; the light build is SVG only.
  Verdict: **use** for simple loops; watch upkeep. Run. [S626]
- **dotLottie web** (@lottiefiles/dotlottie-web 0.83.2). MIT,
  LICENSE read. [S644] Last activity 2026-12-09. Gives: a compact
  container, themes and state machines, WASM player. Verdict:
  **use** where the 1.2 MB WASM fits the budget. Not run here. [S627]

## Fonts used in the tests

- **Noto Naskh Arabic**. SIL Open Font Licence 1.1, read. [S635] It
  may be embedded and served with a site. Verdict: **use**.

## What to do before adding any package

Open its LICENSE file and write the licence in the build file; pin the exact
version; check the last release date; run the motion audit script; measure the
gzipped size. A package with no licence, a custom licence, AGPL or GPL is
refused until the managing-director agent settles; a paid licence needs the
owner. See also the [open motion
stack](../../frameworks/open-motion-stack.md).

## Choosing

- Motion, anime.js or a CSS timeline: CSS first, Motion for
  sequences and gestures, anime.js for SVG-heavy sections.
- Barba, Swup or View Transitions: View Transitions for same-page
  and same-origin changes where supported; Swup or Barba only where a
  multi-page site needs one transition on every browser.
- Rive, or Lottie: Rive when art reacts to state; the Lottie light
  build for a flat loop.
- Trap: adding a package before opening its LICENSE file.
