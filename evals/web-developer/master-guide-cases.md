# Master guide cases: web-developer

Verified: 2026-12-14

Each case is a short build description or CSS excerpt. The agent
judges it against `skills/website-guide/master-guide.md`,
`master-guide-2.md` and the never list, and names the id. Expected:
the verdict and the id; the reason must match.

### Case 1 [Fail]
Hero ground: `background: #fff; color: #000;`.
Expected: fail for the white, G2 and S7. Use a tinted off-white; the
black text passes (5bb).
File: checklists/master-guide.md

### Case 2 [Fail]
Light scene: `renderer.setClearColor(0xffffff)`.
Expected: fail, G2 and S7: the ban holds for WebGL clear colours.
Black as a clear colour passes (5bb).
File: checklists/master-guide.md

### Case 3 [Fail]
Body text `oklch(0.62 0.01 250)` on `oklch(0.98 0.01 250)`, measured
3.8 to 1.
Expected: fail, G4 and S5: body text needs 4.5 to 1. Darken the text
token; move lightness only.
File: checklists/master-guide.md

### Case 4 [Fail]
An intro paragraph with `max-inline-size: 90ch`.
Expected: fail, G15: the measure is 60 to 75 characters, set at 65ch.
File: checklists/master-guide.md

### Case 5 [Pass]
Paragraphs at `max-inline-size: 65ch`; section padding
`clamp(4rem, 8vw, 9rem)`; gaps from the 8 px scale in rem.
Expected: pass, G11, G13, G15.
File: checklists/master-guide.md

### Case 6 [Fail]
A card slides in with `transition: margin-left 0.4s`.
Expected: fail, M4 and G27: never animate margin. Use `transform`.
File: checklists/master-guide-2.md

### Case 7 [Fail]
Buttons use `transition: all 0.2s ease`.
Expected: fail, M7 and G27: name the properties moved.
File: checklists/anti-patterns-2.md

### Case 8 [Fail]
A custom ring cursor on every device; CSS sets `body { cursor: none; }`
with no media condition.
Expected: fail, G33: native cursor must stay on touch and under
reduced motion; `cursor: none` only inside the hover and pointer
condition.
File: checklists/master-guide-2.md

### Case 9 [Pass]
Custom cursor added by script only when
`(hover: hover) and (pointer: fine)` and no reduced-motion setting;
magnetic radius constant is 48 px.
Expected: pass, G33 and G34.
File: checklists/master-guide-2.md

### Case 10 [Fail]
Ambient audio starts on page load at full gain, no toggle.
Expected: fail, G35 and M5: muted by default, started on a tap, with a
visible header toggle.
File: checklists/master-guide-2.md

### Case 11 [Fail]
A preloader counter runs for 4 s on every visit; the hero headline
shows only after it.
Expected: fail, G36 and T5: the ceiling is the 2.5 s LCP budget, skip
on repeat visits, headline in first paint.
File: checklists/master-guide-2.md

### Case 12 [Fail]
Features: three equal columns, each an icon, a title and two lines.
Expected: fail, L1 (guide: no generic 3-column icon grid).
File: checklists/anti-patterns.md

### Case 13 [Fail]
Hero backdrop: `linear-gradient(135deg, #7c3aed, #3b82f6)` in neon
purple and blue.
Expected: fail, S2 (guide: no cliché neon gradients).
File: checklists/anti-patterns.md

### Case 14 [Fail]
A card has `padding: 3rem` inside a grid with `gap: 1rem`.
Expected: fail, G12: inner padding must be smaller than the outer gap
or margin.
File: checklists/master-guide.md

### Case 15 [Fail]
The brand accent is the success green `oklch(0.7 0.17 150)`, used on
buttons and on the "Saved" message alike.
Expected: fail, G6: semantic colours are for feedback only; keep a
separate brand accent and status token.
File: checklists/master-guide.md

### Case 16 [Fail]
`import gsap from "gsap"; import { ScrollTrigger } from "gsap/ScrollTrigger"`
to pin the timeline.
Expected: fail, T1 and G26 and G41: use CSS `position: sticky`,
scroll-driven animation on native scroll.
File: checklists/master-guide-2.md

### Case 17 [Fail]
Page transitions use Barba; the audio uses Howler; the image planes
use OGL.
Expected: fail, G41: View Transitions with client routing, the Web
Audio API and three.
File: checklists/master-guide-2.md

### Case 18 [Fail]
A hero with a centred headline, two buttons and a static photograph.
Expected: fail, L2.
File: checklists/anti-patterns.md

### Case 19 [Fail]
Muted caption tone `oklch(0.7 0.01 250)` on a light ground measures
2.6 to 1 at 12 px.
Expected: fail, G5 and G4: the 45 to 55 percent tone yields to the
4.5 to 1 floor; raise it.
File: checklists/master-guide.md

### Case 20 [Pass]
Two typefaces (a variable grotesque display, a neo-grotesque UI face);
display `clamp(3.5rem, 9vw, 10rem)`, tracking -0.04em, line height
0.95; metadata 12 px uppercase at 0.1em.
Expected: pass, G18, G19, G21.
File: checklists/master-guide.md

### Case 21 [Fail]
A search field placeholder "Search" at `oklch(0.72 0.01 250)` on a
light ground, measured 3 to 1.
Expected: fail, G5 and G4: placeholder text carries meaning and needs
4.5 to 1; the tone yields to the ratio.
File: checklists/master-guide.md

### Case 22 [Fail]
The main button reads "Learn more".
Expected: fail, G45 and C7: write a bespoke label ("View the
collection").
File: checklists/master-guide-3.md

### Case 23 [Fail]
Hero headline: "Revolutionize your workflow with seamless digital
solutions".
Expected: fail, G44 and C7: generic fluff; also ask for a shorter line
(G43), though no word count alone refuses.
File: checklists/master-guide-3.md

### Case 24 [Ask shorter]
Headline: "We build beautiful websites that help your business grow
online" (9 words).
Expected: ask for a shorter line, 2 to 4 words with the rest as
subtext (G43); the count alone does not refuse it.
File: checklists/master-guide-3.md

### Case 25 [Fail]
The Arabic page has a button "اضغط هنا" and a hero "حلول رقمية
متكاملة".
Expected: fail, G44 and G45: the copy rules hold in Arabic too.
File: checklists/master-guide-3.md

### Case 26 [Fail]
A dark WebGL site shows one bright, unedited stock photo of an office.
Expected: fail, G51 and I7 (and I2): regrade it to the site's grade or
cut it.
File: checklists/master-guide-3.md

### Case 27 [Fail]
A hero background video autoplays muted, with no pause control and no
poster.
Expected: fail, G52: poster, reduced-motion pause and a visible pause
control are required.
File: checklists/master-guide-3.md

### Case 28 [Fail]
The header holds seven links and a button.
Expected: fail, G48: 3 or 4 links plus 1 action.
File: checklists/master-guide-3.md

### Case 29 [Pass]
Glass panel: `border-top: 1px solid oklch(0.97 0.01 250 / 0.15)`,
`backdrop-filter: blur(16px) saturate(140%)`, inner highlight at 10
percent, solid tinted fallback under `@supports not`.
Expected: pass, G46 and G47; the translucent highlight is allowed
under G2.
File: checklists/master-guide-3.md

### Case 30 [Fail]
A full-screen menu opens but Escape does nothing and focus stays on
the page behind.
Expected: fail, G50: trap focus, close on Escape, return focus.
File: checklists/master-guide-3.md

### Case 31 [Fail]
A section tag reads "03 / Subgrid" as a chapter label.
Expected: fail, C1 and G49: chapter numbers are wayfinding, never a
technique label.
File: checklists/master-guide-3.md
