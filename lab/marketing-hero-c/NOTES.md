# Hero lab C, round two: one gate, 31 strands, real work

## The concept in 5 lines

1. A glass gate. 31 strands, one per specialist, enter it as tangled
   work and leave it as 31 straight lines.
2. Real deliverables ride the strands through the gate: a post, an
   ad, a logo pack, a website page, an SEO and GEO card. They enter
   as dim drafts and leave lit, with a tick.
3. Plan, Make, Decide. At "You decide." the post card parks at the
   gate and a real Approve / Revise panel appears. Approve flares the
   gate, snaps the strands straight, stamps a tick and releases the
   card. Revise kicks it back.
4. The headline is real HTML text, painted first. The scene is a lazy
   layer that arrives after it, with a designed poster underneath.
5. Under the story: the 31 roles by name (from `org/org.json`), and a
   prices band with the real price rows. No VAT anywhere (LEDGER 4io).

## What changed in round two

- GSAP removed (4dx). Lenis smooths the scroll; `src/scroll.js` maps
  it to a progress value and the five beats. Magnetic buttons are plain
  pointer code.
- Text column locked: copy sits in one column (40 vw), the strands and
  cards fade in from the column's edge, so nothing runs behind text.
- No voids: the stage is 400 svh, every beat has a headline, a list
  and a scene element, and the closing line holds to the end. A beat
  swap is a 0.22 s hide, then a 0.55 s show, never a held dim state.
- Scene: textured deliverable cards (canvas textures, drawn in code),
  520 depth particles with parallax, an idle camera drift plus pointer
  parallax, a frosted refraction pass with edge blur and chromatic
  split, a shockwave ring and 3x bloom at the approve moment, and
  strands that snap straight on approve.
- Phone: one short sentence, both buttons above the fold, the gate
  placed from the measured text height, the slab sized to the width so
  it is never cut. At 320 px the buttons sit above the gate.
- The "31" bar is gone. The five service areas stay on wide screens,
  at 13 px and up, in AA contrast. Arabic body copy is larger (about
  19 px), white, and shorter.
- Hero price note removed. Copy follows `site/content` on
  `origin/claude/site-design`: "SEO and GEO" (4ip), price rows as on
  the site.

## Why it beats the obvious routes

- **Cards on a desk** is a product screenshot in 3D. It shows an
  interface, not an idea, and every SaaS hero uses it.
- **A network of 31 nodes** is the stock AI picture. Nodes and edges
  say "connected", not "approved", and 31 dots cannot show where the
  client's decision sits.
- **This route** keeps one object and one gesture. The gate is the
  only place the client appears, so the page sells the one thing that
  separates this agency: the client's final say. It is also cheap to
  draw (31 ribbons and one fullscreen pass), which keeps the first
  paint and the phone safe, and it reads in Arabic with the flow
  mirrored (the work enters from the right).

## Techniques

- three.js 0.178, raw (`scene.js`): one scene, no React cost.
- 31 ribbons built in the vertex shader (`shaders.js`).
- Render target, then one glass pass (`gate.glsl.js`): refraction,
  frosted edge blur, chromatic split, mip-chain bloom, shockwave.
- Deliverable cards as canvas textures (`card-art.js`, `cards.js`).
- Depth particles (`dust.js`), camera drift and pointer parallax.
- Lenis and an own progress map (`scroll.js`), no GSAP.
- Adaptive pixel ratio, frame-time guard, poster fallback.
- Portrait turns the flow vertical (`uPortrait`); RTL mirrors it
  (`uDir`).
- One generator for both languages (`scripts/gen-pages.mjs`).

Palette: ink #10151c, paper #f4f6f8, viridian #0b6b57, mint #4fbfa3,
grey ramp. Wordmarks copied unaltered from `origin/claude/site-design`.
Type: IBM Plex Sans and IBM Plex Sans Arabic, self-hosted.

## Configurable pieces

- Sign-up URL: `site.config.json` or `SIGNUP_URL` at build time (a
  placeholder value).
- Test flags: `?scene=force` runs the scene on a software renderer,
  `?scene=off` shows the poster.

## Fallback ladder

1. Scene (WebGL2, a real GPU).
2. Scene at a lower pixel ratio (frame time over 34 ms for 45 frames,
   steps to 0.75).
3. The designed poster: the same 31 strands and the gate as inline SVG,
   rotated for portrait and mirrored for Arabic. Used when: reduced
   motion, no WebGL2, a software renderer (SwiftShader, llvmpipe),
   Save-Data, very low memory, a lost context, or sustained slow frames.
   In those cases **zero three.js bytes** are fetched.
4. Reduced motion also swaps the sticky story for a plain stacked
   layout (the three beats are listed under the hero).
5. No JavaScript: the page is the poster plus all text and both buttons.


## Measured numbers (round two)

Lighthouse 12.6.1, emulated phone, 4x CPU, slow 4G, headless Chromium,
`vite preview` on localhost, three runs each.

- `/en/` poster path: LCP 1367, 1309, 1321 ms. CLS 0.0000.
  TBT 288, 170, 408 ms.
- `/ar/` poster path: LCP 1737, 1810, 1737 ms. CLS 0.0003, 0.0003,
  0.0000. TBT 115, 416, 789 ms.
- `/en/?scene=force` (scene running): LCP 1300 ms, CLS 0.0000, one run.
  TBT 157 ms is a software renderer drawing on the CPU, not a GPU
  figure.
- The LCP element is the paragraph under the headline in every run:
  text, never the canvas. Gate: LCP within 2.5 s, CLS at most 0.1.
- Horizontal overflow: 0 px at 320, 375, 414, 768, 1024, 1280, 1440
  and 1920, English and Arabic, at three scroll positions each
  (`node scripts/overflow.mjs`).
- Lines: every file in `src/` and `scripts/` is at most 80 characters
  wide and under 300 lines.
- Arabic: `text-hygiene.mjs` CLEAN; `dialect-markers.mjs` no blocking
  marker, over every Arabic string including the 31 role names.
- No VAT text anywhere. No GSAP: the scroll chunk is Lenis only.

## Files

- `shots/en-<w>.jpg` and `shots/ar-<w>.jpg` for the 8 widths.
- Tours with the approve click: `shots/motion-1440.webm` (24 s),
  `shots/motion-375.webm` (18 s), `shots/motion-375-ar.webm` (15 s).
  Recorded on a software renderer, so they run slow.
- `scripts/shots.mjs`, `scripts/states.mjs`, `scripts/overflow.mjs`.

## Honest weak points

- Never run on a real GPU or a real phone; frame time, heat and
  battery are unknown.
- The reference sites could not be captured: `tools/capture.mjs`
  needs the workspace dependencies, which this worktree lacks. No
  comparison to them is claimed.
- The glass is a signed-distance slab with offset refraction, not a
  true transmission material.
- Card art is drawn in code, flat and schematic, not real work.
- The poster does not show the deliverable cards.
- The tours are long because software rendering is slow.
- The sign-up URL is a placeholder.

## Round three (cold review: FIX, 6/10)

Changes, in the reviewer's order:

1. Voids: giant outlined Plex Mono numerals (01, 02, 03, 31) fill the
   lower-left of every beat on desktop. A new "Example work" beat sits
   between Make and Decide. No frame in the 25-step series on desktop,
   English phone or Arabic phone has an empty half (`frames.mjs`).
2. Cards are now drawn in a second pass, after the glass, so they get
   no bloom or refraction: crisp. Texture is 2x. Card text is fitted
   to the card. Cards fade before the viewport edge. The parked card
   is opaque, larger on top, and released after the Decide beat.
3. Example work: a post, an ad and a logo pack as real HTML (crisp),
   each about a third of the viewport high on desktop, in both
   languages, each tagged "Example" / "مثال". No client is implied.
4. Close: "31 specialists. Your final say." plus Start, with the 31
   numeral on desktop. The phone close shows the line and Start above
   the scene.
5. Type signature: Plex Mono numerals and kickers, and a Plex Serif
   italic "decide" in the English Decide headline.
6. States: hover, focus-visible ring and pressed for Start, See the
   prices, Approve and Revise: `shots/states-buttons-en-1440.png`.
7. Poster: the SVG poster now shows cards; reduced motion pins it to
   the first screen. `shots/poster-en-1440.jpg`, `poster-ar-375.jpg`.

Measured (Lighthouse 12.6.1 phone profile, localhost, 3 runs):
- /en/ LCP 1500, 1503, 1505 ms; CLS 0.0000; TBT 7, 0, 0 ms.
- /ar/ LCP 1805, 1881, 1876 ms; CLS 0.0003; TBT 13, 0, 0 ms.
- LCP element: the lede paragraph. These TBT figures are far below
  round two because the Chrome build differs; compare with care.
- `?scene=force` run: TBT is meaningless (software GL on the CPU).
- Overflow: 0 px, 8 widths x 2 languages x 3 scroll spots, run after
  the last source edit (the last edit was a poster opacity rule and
  a line wrap; overflow was re-run on that build).
- Lines: 0 over 80 characters, no file over 300 lines.
- Arabic: text-hygiene CLEAN; dialect-markers no blocking marker.

Weak points now: never run on a real GPU; the reference sites were not
captured; the in-scene cards sit in front of the glass, so the gate no
longer refracts them (a deliberate trade for crispness); the example
cards are HTML, so on phones they are small at 320 px; the tours were
recorded before the final poster tweak and run slow on software GL;
frames were sampled by scroll position, not by video time.

## Round four (cold review: FIX, 6/10)

- Poster rebuilt: two drawings (landscape, portrait), each already
  mirrored for Arabic, with real cards (words, not grey boxes) drawn
  with a lit side, shade side, rim line and soft contact shadow. No CSS
  rotation or flip, so no word is ever turned. Reduced motion shows
  only the hero over the poster; the story is a separate plain block
  below. Stills: `shots/poster-{en,ar}-{1440,375}.jpg`.
- Phone first paint shows the real cards (poster), and the live scene
  fades in over it. Example samples are a clean 2 + 1 grid on phones
  and a spaced row on desktop: opaque, no overlap.
- In-scene cards get a lit/shade gradient, rim line and a soft shadow
  plane. One material language: lit satin panels with a white rim,
  matching the frosted capsule rim.
- Type scale (bar item 4: headline at least 4x body). Desktop: h1 is
  66 to 80 px against a 16 px (EN) or 17.6 px (AR) lede, 4.1x to 5x
  at 1024 and up. Phone: h1 is 53 px (EN) at 375 against 14.4 px, 3.7x;
  Arabic phone is about 3.2x. Not fully met on phones: 4x would need
  a 56 px headline or a 13 px body.
- States: hover, focus-visible and pressed for buttons, language
  switch, logo link, example cards (hover and pressed; they are not
  focusable). `shots/states-controls-en-1440.png`.
- The gate is a control: click it on the Decide beat to approve;
  click it elsewhere to jump to Decide. It still plays on scroll.
  `shots/gate-before-click.jpg`, `shots/gate-after-click.jpg`.
- Timing: `shots/timing-poster.png`. Lighthouse phone profile (2 runs
  each): EN FCP 1057/1203 ms, LCP 1281/1503 ms, CLS 0, TBT 9/0 ms. AR
  FCP 1211/1206 ms, LCP 1882/1879 ms, CLS 0, TBT 28/12 ms. The LCP
  element is now the headline text.
