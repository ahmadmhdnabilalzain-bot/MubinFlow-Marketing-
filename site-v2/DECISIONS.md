# site-v2: decision log (mubinflow.ae home, English and Arabic)

Built by the web-developer agent, from its pack only. Run it with
`npm install && npm run build && npm run preview` (port 4400), then open
`/en/` and `/ar/`. `?tier=high` forces the live scene on a machine whose
GPU is software (this sandbox); `?still=N` shows chapter N bare.

## Brief and owner facts (LEDGER)
- Eight products, two live, six coming: 4ir (extends 4ih, 4ij).
- Coming-soon cards: name and "Coming soon" only, no link: 4is, as the
  lead confirmed. Insurance links to `/contact/?product=insurance-brokers`.
- Marketing card goes to `/marketing/` (placeholder); Insurance to
  `/contact/?product=insurance`, action "Book a demo": 4il.
- Logo and palette taken unchanged from the source, hex to OKLCH: 4if, G9.
- No HR or payroll product, no "smartest" line, no prices, no VAT: 4ii, 4io.
- Footer company and licence line copied by script, not retyped:
  `src/content/source.js` (4ii). Live product lines copied the same way.
- Premium, a WebGL scene and scroll motion are required: 4in; premium
  brand sites "The rule".
- Tagline: "One name. Every sector." Says what the family is, in four
  words, with no superlative and no claim: 4ik, G43, C5, 4ii.

## Idea and materials
- One idea: "one name, every sector": a dark hall where the live products
  are lit screens and the coming ones are dim named panels. brief-to-build
  step 4; it holds with motion off (hero poster plus headline).
- Default struck: SaaS hero with three icon cards and a dashboard. L1, L2,
  D2; style-materials "a style is its materials".
- Materials from the client: the ink and paper palette, the wordmark, the
  real product screens, UAE sector names. Principle 3 of SKILL.md.
- Level chosen by the agent, top of the ladder (three.js scene, Lenis
  scroll, designed poster): premium-brand-sites "The rule"; 4in.
- Scene has a job: it shows which products are live and which are coming,
  and the camera moves one product at a time. I5, premium checklist.
- Real interfaces on lit panels, no mock window: 3d-product-screens;
  D1, D2 pass because the screen is the product, not a frame around art.

## Layout and type
- Pinned stage, four chapters, each composed differently (copy start and
  subject end; copy end and subject start; copy top; hero). L3, G22.
- Grounds alternate ink, paper, ink, paper, ink; density alternates dense
  tour, quiet type wall, staircase, ruled list. layout-beats rules 1-4, G37.
- Family wall: the eight names as oversized type, live ones heavy and
  underlined, coming ones light with a mark. D4 (no cards), L1, G18.
- Company section as a staircase of three facts. layout-beats rule 1, G22.
- FAQ as a ruled accordion, native `details`. T2, G24.
- Closer: the wordmark sized to the width. layout-beats beat 9.
- Display `clamp(3.5rem, 9vw, 10rem)`, tracking -0.04em, line 0.95;
  Arabic tracking 0, line 1.25, own sizes. G18, G19, C6.
- Montserrat variable for Latin, IBM Plex Sans Arabic for Arabic: at most
  two families per language. G21, bilingual-rtl "Fonts".
- Type scale held to six sizes at a width, tokens in `tokens.css`.
  site-bar-check "font sizes", layout-tokens.
- Spacing tokens 4 to 128 px in rem, fluid section padding `clamp()`.
  G11, G13. Two optical nudges are commented in the CSS. G17.
- Paragraph measure 62ch, lede 42ch. G15.
- Colour roles per ground (`.on-ink` swaps them): 60-30-10, accent only on
  actions, links, focus, progress, the live panel edge. G1, G5.
- No `#000` or `#fff` anywhere in the styles or the scene. G2, S7. The
  palette's `#fff` "sheet" colour is not used for this reason (4if allows
  a tint of an existing colour).
- Neutrals and shadows carry hue 257. G3.
- Grain at 4 percent over every ground, plus a radial light per ground.
  G40, S3.
- Header is glass with an edge, lit top, solid fallback. G46, G47, S4.
- Header: logo, language, one action, Menu. Links live in the drawer (4).
  G48.
- Full-screen drawer: traps focus, Escape closes, focus returns, stagger,
  hover previews on fine pointers. G50, T2.
- Progress hairline by scroll timeline, with a script fallback, plus a
  chapter counter "1 / 4" (wayfinding only). G49, C1.
- Buttons: cut corner, light sweep, travelling arrow, 48 px high, padding
  ratio 2. L6, D3, G14, M2, cap-micro state matrix.

## Motion
- Camera path as data: four poses, hold then move, scroll sets t. cap-camera
  "Technique". Theatre.js was not used (see shortfalls).
- Lenis on this 3D page only, anchors on, never under reduced motion.
  open-motion-stack 5, M6.
- Exponential damping in one `requestAnimationFrame` loop, paused off
  screen and when the tab is hidden. G29, G38.
- Headline words rise out of a mask, driven by chapter progress; Arabic
  splits by word, never letter. G20, bilingual-rtl "Arabic type and motion".
- Quiet sections enter by CSS view timelines (rise, unmask, drift), end
  state is the default. M1, layout-motion "Entrance", G26.
- Pointer parallax on the camera, plus dust, floor and panels as layers.
  G25.
- Cursor ring and magnetic actions on fine pointers only, radius 48 px.
  G33, G34.
- Preloader counts to 100, 2200 ms ceiling, skip button, skipped on repeat
  visit and under reduced motion. G36, M5.
- Reduced motion, Save-Data, no WebGL, software GL: static stack with the
  designed poster and the real screens in the page. M5, T5,
  3d-poster-fallback, G39.
- Poster stills are renders of the same scene (`?still=0`), wide and tall.
  3d-poster-fallback "Minimal code".
- Scene loads by dynamic import after paint and idle. T5, cap-perf.
- Pixel ratio capped at 2 (1.25 on a weak or touch device), no antialias on
  the low tier, fewer dust motes. G38, G39.
- Transitions name their properties; none animates layout. M4, M7, G27.

## Scene craft
- Panels: bevelled extrusion, physical material, a lit face from the real
  screen texture, a light edge in the accent on live panels only. G10, G46.
- Satin floor, contact shadows, light pools, fog in the ink colour, a room
  environment at low intensity, one key and one rim light. 3d-studio-look.
- Neutral tone mapping so the brand colours stay true. 3d-studio-look.
- Palette read from the CSS tokens, one source. G9.
- Each phone chapter has its own target, direction and share so the subject
  sits above the copy, not under it. cap-camera "Portrait: the void rule".
- Each chapter lays its own scrim on the copy's side. S5, G4.

## Copy (English and Arabic)
- Headlines two to four words, each with one concrete line: G43.
- Labels say where they go: "Start Marketing", "Book a demo", "Scroll to
  tour the family". G45, C7.
- Live product lines are the client's, copied. The rest follows the AI-tells
  list: plain verbs, no threes, no borrowed authority. C5.
- "No dates yet": the owner gave none. 4ih, C3.
- Arabic is Modern Standard Arabic, written for the page, not mirrored
  English; Latin names isolated in `bdi`; the page sets its own direction.
  C6, bilingual-rtl steps 2, 5.
- Arabic arrows and progress mirror; the wordmark does not. bilingual-rtl
  "Mirrored icon versus logo".
- Language switch in the header and drawer, labelled in its own language,
  with hreflang and x-default. bilingual-rtl "Language switch", step 8.
- Western digits throughout. bilingual-rtl step 7.

## Build
- Vite, plain files, two generated pages from content modules: one place
  for copy per language. build-choice, html-css-foundations.
- No GSAP, Barba, OGL, Howler, Spline: three and Lenis only. T1, G41.
- Every code line within 80 characters; generated HTML is wrapped.
  CLAUDE.md "Everyone".

## Self-review: never list (rendered, both languages)
L1 pass. L2 pass (object is the product, copy is not centred). L3 pass.
L4 pass. L5 pass (grain and light on every ground). L6 pass. L7 pass
(voids 0 percent). L8 pass (no overflow at 320 to 1920, both languages,
both modes). S1 pass. S2 risk: the fixed palette (4if) is yellow on ink;
used for actions only, never as a gradient. S3 pass. S4 pass (no tracked
caps, no 01/02/03). S5 pass by measurement: ink on paper 16.9, text-3 on
paper 5.5, on-ink-2 on ink 9.0, ink on mark 11.7. S6 pass. S7 pass.
I1 risk: panels are modelled slabs; their faces are real screens or
names. I2 pass. I3 NOT DONE: no side-by-side with an atlas site, no cold
reviewer (the agent cannot start one). I4 pass. I5 pass. I6 pass. I7 pass.
M1 pass with scroll entrances on the quiet sections. M2 pass. M3 n/a, one
page. M4 pass. M5 pass. M6 UNVERIFIED on a throttled phone trace.
M7 pass. C1 pass. C2 pass. C3 pass. C4 pass. C5 pass by the AI-tells list,
no cold reviewer. C6 UNVERIFIED: the Arabic gate scripts were not run;
site-bar-check "arabic" passes. C7 pass. T1 pass. T2 pass by keyboard
logic and the states check; no screen-reader run. T3 link targets
(`/contact/`, `/marketing/`) do not exist in this static build, by
brief. T4 n/a, no consent banner or tags. T5 pass. D1 to D5 pass.

## Self-review: master guide
G1 pass. G2 pass. G3 pass. G4 pass by the pairs above. G5 pass. G6 n/a, no
feedback UI. G7 pass. G8 pass. G9 pass (hex only in the theme-color meta
and the arrow mask). G10 pass. G11 pass with two commented nudges. G12
pass. G13 pass. G14 pass. G15 pass by CSS. G16 pass by eye. G17 pass.
G18 pass. G19 pass. G20 pass. G21 pass. G22 pass. G23 pass: motif is the
cut corner and the lit top edge (button, panel edge, header, hairline).
G24 pass. G25 pass. G26 pass. G27 pass. G28 NOT MET: no custom shader.
G29 pass. G30 n/a. G31 n/a. G32 NOT MET: no page transitions, one page.
G33 pass. G34 pass. G35 n/a, no audio. G36 partial: no `compileAsync`.
G37 pass: dense tour, quiet wall, quiet staircase, quiet list, closer.
G38 pass. G39 pass. G40 pass. G41 pass. G42 this file. G43 pass.
G44 pass. G45 pass. G46 pass. G47 partial: no low-power-phone solid
fallback, only `@supports`. G48 pass. G49 pass. G50 pass. G51 pass: grade
is ink black point at L 0.19, hue 257, key from upper left, one warm
accent; the product screens are bright UI and are the one off-grade risk.
G52 n/a.

## Shortfalls against the pack
- G28 and G32 not met; Theatre.js path authoring not used (poses in code).
- Cold hero review (hero-first step 4) not run; I3 side-by-side not run.
- Arabic product screens do not exist in the source `public/products`;
  the Arabic page shows the English screens.
- No throttled phone trace; LCP and CLS come from site-bar-check only.
- Marketing link `/marketing/` and contact links are placeholders.

## Search and answer layer (LEDGER 4tc, unit W-G3)
- Added without changing what a visitor sees: `src/render/seo.js`
  (OpenGraph, Twitter card, JSON-LD for Organization, Brand, WebSite,
  WebPage and FAQPage), `public/` robots.txt, sitemap.xml, llms.txt,
  llms-full.txt, 404.html, descriptive picture file names, and
  `role="presentation"` on decorative pictures.
- Facts only from `source.js` and the page: no founder, founding date,
  phone or price is invented (ruling 5 and 6). They are named open
  gaps in `seo-geo-open-gaps.json`, with the new copy and pages the
  website-build step has to make (answer blocks, contact and company
  pages). `node tools/check-seo-geo-all.mjs` runs the gates here.
- JSON-LD has its spaces written as `\u0020` so the line wrapper in
  `src/render/wrap.js` can never cut a string; the wrapper is shared
  with the checker's stage.
