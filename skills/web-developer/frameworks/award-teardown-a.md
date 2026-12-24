# Award-level sites, part A: nine studio case studies

Use to learn what lifts a site to the level of the galleries the owner
set as the minimum standard. Technique only: no site is copied, no
code or asset is taken, and none is named in client work. Read with
[the technique catalogue](award-techniques.md) and the quality
reviewer's website standard (`skills/quality-reviewer`).

Verified: 2026-12-11

## How these were read

Each entry comes from the studio's own case page, which states the
accolades it claims, the build time, its role and its stack. [S233] The
live sites were not loaded, so a line about motion or 3D is what the
stack and the description say, plus what the same tools do in a build
that meets the standard. [judgment] The accolade counts are the
studio's claims and were not checked on the award sites, which this
round could not read. [S238] The studio's stacks use GSAP; each entry
names the open tool we use instead ([GSAP map](gsap-to-open-map.md)).

## 1. Journey: a studio's seven-year story

- Level: three Awwwards, four CSS awards and one FWA claimed. [S233]
- Idea: the story is a path. Eight beats, one per year, a scene each.
- Stack read: WebGL, Three.js, GSAP, Lottie, React, Firebase. [S233]
- Open build: R3F for the scene, Motion for the scroll values, Lottie
  or dotLottie for flat sprites, Theatre.js core for the camera path.
  [judgment]
- Weight: one scene shell, each beat loaded when the one before ends,
  a poster for every beat. [judgment]
- Mobile: the same path with one camera angle and fewer objects.
- Arabic: the path runs right to left; years in Arabic-Indic digits
  only where the client's own style uses them. [judgment]

## 2. Windmills, "The Power of Sound": a two-day idea

- Level: two Awwwards and four CSS awards claimed, built in two days at
  an internal hackathon. [S233]
- Idea: the visitor's voice turns the blades. The input is the idea.
- Stack read: HTML, CSS, SVG animation, GSAP. [S233]
- Lesson: award level is a clear idea, not a big budget.
- Open build: Web Audio `AnalyserNode` for level, Motion or CSS
  variables to turn a model-made picture of the blades (5bd). Ask for the
  microphone only on a tap, with a
  tap-to-play fallback that needs no permission. [judgment]
- Sound: the page is the sound. Muted by default for output; the
  microphone is never on without a visible indicator.
- Arabic: a spoken word in Arabic works the same; the labels mirror.

## 3. Motion: a site that teaches motion

- Level: three Awwwards, four CSS awards and one FWA claimed. [S233]
- Idea: each principle of animation is shown by the page doing it.
- Stack read: GSAP with ScrollTrigger, Webflow, SoundManager. [S233]
- Open build: CSS `animation-timeline: view()` for most scenes, Motion
  for springs, one `<audio>` pool for sound with a visible switch.
  [S215] [judgment]
- Interaction: sound answers a gesture; it never starts alone.
- Type: the type moves with the lesson, split by our own Arabic-safe
  splitter so letters are never cut apart in Arabic. [judgment]

## 4. Altered State Machine: a sci-fi product story

- Level: two Awwwards, four CSS awards claimed; two months. [S233]
- Idea: a whole identity (branding, 2D and 3D art, animation) in one
  world so the product feels like a place. [S233]
- Stack read: SVG, GSAP, Lottie, TypeScript. [S233]
- Open build: film-model loops for the characters (5bd), Motion for the scroll
  choreography, a three.js scene for the one 3D hero. [judgment]
- Lesson: one world for the whole page; no clip-art breaks it.
- Mobile: the 3D hero becomes a poster and a short loop.

## 5. Evergreen: one realistic 3D piece at the centre

- Level: one Awwwards, four CSS awards and a Dribbble pick claimed.
  [S233]
- Idea: a clean corporate page with a single realistic 3D animation of
  the company's work as the centrepiece. [S233]
- Stack read: Webflow, SVG, GSAP, ScrollTrigger. [S233]
- Open build: the animation is rendered offline in Blender and shipped
  as a short AV1 or H.264 loop with a poster, or as a scrubbed image
  sequence for a scroll-driven turn. [judgment]
- Lesson: realism comes from the render, not the browser; the page
  only plays it. This is the lightest route and often the best.
- Weight: loop compressed (aim 1.5 MB), poster first
  ([fallbacks](scene-fallbacks-and-rtl.md)).

## 6. Brightmark: a process told in three pages

- Level: one Awwwards and three CSS awards claimed; seven months. [S233]
- Idea: a complex process (waste to gas) shown as a sequence of
  drawn steps, one page per subject.
- Stack read: GSAP, ScrollTrigger, SVG, React, the Vimeo API. [S233]
- Open build: sticky sections and `animation-timeline: scroll()` for
  the sequence, model-made stills revealed step by step (5bd), `<video>` with
  our own controls instead of an embed script. [judgment]
- Detail: each step has a name and a number in the text, so the page
  reads without the animation.
- Accessibility: every step is a heading and a paragraph in order.

## 7. Gentle Rain: a period look and a 3D loop

- Level: two Awwwards, three CSS awards and one FWA claimed. [S233]
- Idea: an early-1980s west-coast look (type, colour, grain) with a
  looping three.js hero that carries the product idea. [S233]
- Stack read: Three.js, GSAP, Lottie, Lenis, Webflow. [S233]
- Open build: R3F with `frameloop="demand"`; the camera reads native
  scroll (no smooth-scroll library, 4sh item 103). [S212]
- Type: a display face with character and a quiet text face; two only.
- Arabic: the period look does not travel; the Arabic page keeps the
  structure and takes its own display Arabic face, attested wording
  only.

## 8. Optikka: a tunnel that explains the product

- Level: two Awwwards, three CSS awards and one FWA claimed. [S233]
- Idea: structured grids for the system, flowing paths for the
  rhythm, and one central 3D animation of the transformation. [S233]
- Stack read: Astro, TypeScript, GSAP, Lottie, Lenis. [S233]
- Open build: an Astro page with one island for the scene: R3F and a
  curve the camera follows, tied to scroll by Motion values. [judgment]
- Weight: the page shell is static HTML; the scene is lazy, after the
  poster.
- Lesson: static shell plus one island is the weight pattern of the
  set.

## 9. Maslo: product, app and site as one family

- Level: two Awwwards and four CSS awards claimed. [S233]
- Idea: the site, the mobile app and the web app share one visual
  language, so the site shows the product it sells. [S233]
- Stack read: React, MobX, Three.js, WebGL, Lottie, Expo. [S233]
- Open build: shared tokens ([design system](design-system-and-tokens.md))
  so the 3D palette, the type and the app screens match.
- Lesson: the site is judged with the product's screens beside it.

## Choosing

- **Read a teardown, or build from the brief**: read one entry when the
  client asks for "a site like that" so the idea can be named in a
  sentence; skip them when the brief is a booking or catalogue site,
  where the studies of clinics and shops in
  [studied sites](studied-sites.md) fit better.
- **Open build, or the studio's stack**: always the open build (Motion,
  Three.js, Blender); the stack read is what the studio used,
  not what we may use (`LEDGER.md` 4dx).
- **Take the judgement, not the picture**: the lesson line of each entry
  is the transferable part; the accolade count is the studio's own
  claim and proves nothing about our build.
- **Trap**: copying the weight. Most entries ship a full-screen scene;
  the budget for the client's phone and the UAE network decides, not
  the entry ([performance budget](performance-budget.md)).
