# Questions (W3 teardowns of current sites): web-developer

Answer from the pack and the benchmark alone. Each shows the expected answer
and the file that holds it. Questions marked (expert) go deeper than recall.
No hands-on task is set (LEDGER 4gs).

### Q1
What are the only three things a first screen may be, and what is it never?
Expected: The finished hero, the poster of the hero, or a gate with a reason;
  never an empty frame with a counter.

File: library/w3/first-frame-and-gates.md

### Q2
When is an enter gate allowed, and what must it carry?
Expected: Only when sound must start on a user gesture, or a large download
  should be the visitor's choice. A real button in the first HTML, a skip link,
  keyboard Enter, a label for what it unlocks, and an 8-second timeout to the
  poster page.

File: library/w3/first-frame-and-gates.md

### Q3
Why can a canvas-led 3D page report a fast LCP while its scene is not up, and
what do you add? (expert)
Expected: LCP counts img, SVG image, video poster, background image and text
  blocks, not a canvas. Add a performance mark after the first rendered frame
  (two animation frames) and report it beside LCP.

File: library/w3/first-frame-and-gates.md

### Q4
Size and timing limits for a consent layer, a newsletter pop-up and a region
question?
Expected: Consent: a bottom bar of at most 20 per cent of the viewport. Pop-up:
  waits until the second page or 50 per cent scroll. Region question: a line in
  the header, not a modal.

File: library/w3/first-frame-and-gates.md

### Q5
State the pixel-ratio governor's numbers. (expert)
Expected: Cap 2, floor 0.75, step 0.25; average over 30 frames; step down above
  24 ms, up below 14 ms. A gap between the two keeps it from flickering.

File: library/w3/first-frame-and-gates.md

### Q6
Which two browser features stop rendering off-screen, and what did the run show?
(expert)
Expected: IntersectionObserver and the visibilitychange event. About 40 frames a
  second in view and 0 once the host was off-screen.

File: library/w3/first-frame-and-gates.md

### Q7
What are the three weight stages and their default limits?
Expected: Stage 0 first paint: the 500 KB flat-page budget. Stage 1 the scene: 5
  MB desktop, 3 MB phone. Stage 2 later scenes: each fits stage 1 and loads one
  screen ahead.

File: library/w3/weight-ledger-from-teardowns.md

### Q8
What was the median phone-to-desktop byte ratio, and how did the 41 sites split?
Expected: 0.97. 19 sent the phone at least 10 per cent less, 12 about the same,
  10 more.

File: docs/benchmarks/web-award-sites/findings.md

### Q9
Where do three.js Draco and KTX2 decoder paths come from, and what do you do?
(expert)
Expected: The page sets them (setDecoderPath, setTranscoderPath); nothing is
  implied. Self-host from our origin, pin versions in the lockfile, cache for a
  year, no third-party host for runtime files.

File: library/w3/weight-ledger-from-teardowns.md

### Q10
Which five sites carried one recurring award stack, and what was it?
Expected: IVRESS, Hubtown, Sleep Well Creatives, Primland and Immersive Garden:
  Three.js, GSAP with ScrollTrigger, Lenis, and Draco, KTX2 and Meshopt
  decoders.

File: docs/benchmarks/web-award-sites/findings.md

### Q11
GSAP is out of our builds. What replaces a scrubbed ScrollTrigger and how does
the damped value behave? (expert)
Expected: CSS animation-timeline, Motion scroll(), or a damped scroll value.
  With k of 0.08 at 60 fps it feels like a one-second catch-up; use one
  damped value only, so two smoothers do not stack.

File: library/w3/first-frame-and-gates.md

### Q12
A bike workshop has 5 frames, 3 wheels, 2 saddles and 3 tapes and wants free
orbit. Which route? (expert)
Expected: 90 combinations; images from 3 angles would be 270, so real-time WebGL
  (Route B) with a hybrid (images and a Rotate in 3D tap) on phones. Never pixel
  streaming.

File: library/w3/playbook-showroom-configurator-site.md

### Q13
Why is pixel streaming never offered to our clients?
Expected: It needs a GPU server per live session; the cost does not fit a
  workshop. One maker left streaming for browser WebGL to drop the GPU bill.

File: library/w3/showroom-and-configurator-choices.md

### Q14
In the configurator state helper, what happens to an unknown key, an invalid
value, and what is the price of base 24,500 with matte (1,800) and forged wheels
(4,200)? (expert)
Expected: Unknown keys are dropped; an invalid value falls back to the first
  catalogue option; the total is AED 30,500. The server recomputes the price
  from its catalogue.

File: library/w3/showroom-and-configurator-choices.md

### Q15
Which three options can a hero dish get, with sizes?
Expected: Image with depth (a 150 KB image and a shader); turntable (36 to 48
  frames or a loop of 1.5 MB or less); real-time model (600 KB or less, 1024
  textures), for 6 to 10 hero dishes.

File: library/w3/food-and-hospitality-3d.md

### Q16
What did the 30-swap dish-stage test prove, and which code does it? (expert)
Expected: At most 4 geometries alive and 1 at the end, with 1 shader program: no
  leak, because the old model is removed and its geometry, maps and materials
  disposed.

File: library/w3/food-and-hospitality-3d.md

### Q17
How does the depth-shift shader work, and what were the measured results?
(expert)
Expected: The photograph's brightness stands in for depth, so brighter pixels
  move more toward the pointer. Pulled: 158,826 bytes changed; at strength zero:
  0 changed; GL error 0.

File: library/w3/food-and-hospitality-3d.md

### Q18
How many of 41 sites declared Arabic alternates, and which groups had none?
Expected: 4 (Polestar, which also set right to left, Notion, Nothing, Mandarin
  Oriental). None of the 11 studios and none of the 6 3D showcases.

File: docs/benchmarks/web-award-sites/findings.md

### Q19
Two sites sent a bare shell. Give sizes and the other rendered-page counts.
Expected: A studio at 4 KB and a carmaker at 12 KB, no h1 in the raw HTML. In
  the rendered DOM 33 of 41 had an h1, 24 had JSON-LD, and 2 had no lang on the
  root.

File: docs/benchmarks/web-award-sites/findings.md

### Q20
Where does a 3D object go in an RTL page, and what is never mirrored? (expert)
Expected: To the inline-end side, so x is negative (-1.2 against 1.2). Never
  mirror the model: chain side, driver seat, logos and clock faces stay.

File: library/w3/bilingual-and-crawlable-rich-sites.md

### Q21
What does Google say each language version must list, and what is x-default for?
Expected: Each version lists itself and all the others; x-default is the
  fallback for unmatched languages.

File: library/w3/bilingual-and-crawlable-rich-sites.md

### Q22
What makes a scene accessible, and what did the reduced-motion run show?
Expected: aria-hidden canvas with an HTML twin of options, facts and price; no
  focus trap, Escape leaves; end state with reduced motion. Four teardown sites
  still ran more than 10 web animations with the setting on.

File: library/w3/bilingual-and-crawlable-rich-sites.md

### Q23
Give the probe's courtesy rules. (expert)
Expected: Public pages only, no forms or logins; one load per mode per site; at
  most four sites at once; stop at a block page and record it; respect robots;
  never copy code, models, pictures or words.

File: library/w3/probe-a-site.md

### Q24
Why is no frame rate quoted for a WebGL page in our container, and how are LCP
numbers quoted? (expert)
Expected: Graphics run in software (SwiftShader) on a shared four-core
  container, so WebGL frame rates mislead. Quote LCP in bands (under 2.5 s, 2.5
  to 4 s, over 4 s) and bytes to 0.1 MB because one repeat moved LCP by seconds.

File: library/w3/probe-a-site.md

### Q25
Why does detect-stack need two patterns before it reports three.js? (expert)
Expected: A renderer class name alone gives false hits; the rule requires
  WebGLRenderer and BufferGeometry in the same script text. The test checks a
  lone renderer name is not three.js.

File: scripts/detect-stack.mjs

### Q26
Which library's licence bars client work after a 30-day trial, and what is the
verdict?
Expected: LYGIA (Prosperity Public License 3.0.0, non-commercial after 30 days):
  reject for client work, study the method.

File: library/w3/repos-w3.md

### Q27
Give the licences of Babylon.js, Theatre.js, postprocessing and OGL.
Expected: Babylon.js and Theatre.js: Apache-2.0; postprocessing: Zlib (keep the
  notice); OGL: Unlicense (package field; no licence file at the root).

File: library/w3/repos-w3.md

### Q28
What does the GSAP licence page read as, and why is GSAP still out of our
builds? (expert)
Expected: Permitted uses on any site; it bars tools for building animations
  without code that compete with Webflow; licensor may end it. Owner rule 4dx
  keeps it out; a client's existing GSAP stays under the client's licence.

File: library/w3/repos-w3.md

### Q29
When do you pick Babylon.js or PlayCanvas rather than Three.js?
Expected: Babylon.js for rule-heavy configurators (two big brand tools use it);
  PlayCanvas when a non-coder editor is needed or Gaussian splats carry the
  scene.

File: library/w3/recurring-stacks-by-site-kind.md

### Q30
Name the three cost tiers of the idea patterns and a pattern in the cheapest.
Expected: Tier 1: no 3D engine, 3 MB or less on desktop (one type voice,
  photograph and reservation, interface as hero, character voice). Tier 2: one
  small scene or loop, 6 MB or less, scene 3 MB or less on a phone. Tier 3: a
  real-time scene or world, staged, scene stage 5 MB or less on desktop.

File: library/w3/idea-patterns-from-the-best.md

### Q31
Two idea patterns fit a client. Which do you take, and when do you depart?
(expert)
Expected: The lower tier. Depart when the client's competitors already use
  the same pattern; then change one part of it (the verb, the place, the
  toggle) so the site is not a copy of the category.

File: library/w3/idea-patterns-from-the-best.md

### Q32
A hotel-style desert camp asks for a site like the best 3D ones, with a small
budget and no models. Which idea pattern and tier, and why not the nearest two?
(expert)
Expected: A place that changes (dawn and dusk) as a toggle of one photograph
  pair, tier 1 to 2; not a real-time world (no models, tier 3) and not the
  photograph-and-reservation page alone (it ignores the wish for depth). Lower
  tier wins.

File: library/w3/idea-patterns-from-the-best.md

### Q33
A two-option bike shop on weak phones wants a configurator. Which route, and why
not B or D? (expert)
Expected: Route A, a short image set with fixed angles; B costs a model and
  phone weight the audience cannot carry, D adds a tap and code they do not
  need.

File: library/w3/showroom-and-configurator-choices.md

### Q34
A restaurant has strong photographs and a layered mezze board. Which dish
options, and why not real-time for all?
Expected: Depth image for the photographed dishes, real-time only for the
  layered board; real-time for all adds weight, models and chef checks the other
  dishes do not need.

File: library/w3/food-and-hospitality-3d.md

### Q35
A law firm asks for a 3D hero. Which pattern fits and why do the 3D ones not?
(expert)
Expected: One type voice and one colour (tier 1): the proof is real work and
  trust, and an object, verb or world has none to sell.

File: library/w3/idea-patterns-from-the-best.md
