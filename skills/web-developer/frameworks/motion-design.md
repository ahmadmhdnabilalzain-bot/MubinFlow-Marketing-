# Motion and micro-interaction design

Use when a design asks for animation, page transitions, scroll effects,
loading states or interactive feedback; or when motion is hurting speed
or accessibility.

Verified: 2026-12-14

## Rule of the senior

Motion earns its place by doing one of four jobs: show cause and effect
(a button press), keep orientation (a panel slides from where it was
opened), give feedback (a field accepts input), or direct attention
once. Anything else is decoration and costs weight, battery and
attention. Refuse it on a paid landing page. [judgment]

## Decide in this order

1. **Name the job** of each motion. Done when each has one of the four
   jobs above or is cut.
2. **Pick the lightest technique that does the job:**
   - CSS transitions and keyframes for state change: no library.
   - CSS scroll and view transitions for page or element changes: the
     View Transition API animates between views within a page or
     between pages; support varies, so build it as an enhancement.
     [S193]
   - CSS scroll-driven animation (`animation-timeline: scroll()` or
     `view()`) for effects tied to scroll position: no script, runs off
     the main thread. Guard it with
     `@supports (animation-timeline: scroll())` and give the older
     browser the finished state, not a broken one. [S12308]
   - Motion (MIT) when the effect needs springs, sequences, layout
     animation or one API for scroll and gestures. Its scroll-linked
     animation uses the native scroll timeline where possible and
     scroll-triggered animation uses one shared observer, so it costs
     little when idle. [S12309] Never GSAP (LEDGER 4dx).
   - SVG or Lottie for small illustrated loops (icons, a success
     tick). dotLottie packs animations, themes and state machines
     into one compressed file. [S204]
   - Rive for interactive, state-driven graphics (a product
     configurator, a character); it ships a runtime whose size you add
     to the page; read the runtime-size page for the platform. [S205]
   - Video only for real footage.
3. **Animate only cheap properties.** `transform` and `opacity` run on
   the compositor and avoid layout work; animating `width`, `height`,
   `top` or `margin` forces layout and drops frames. [S194] The
   pipeline has three tiers: layout properties re-run layout, paint
   and composite; paint-only ones (`color`, `background-image`,
   `box-shadow`) skip layout; compositor-only ones skip both. Pick
   from the cheapest tier that gives the look. [S12310]
4. **Set durations.** Micro-feedback 100 to 200 ms, element in or out
   200 to 300 ms, page-level 300 to 500 ms; ease-out for entering,
   ease-in for leaving; never over 1 s without a reason. [judgment]
5. **Add the accessibility guard.** Wrap non-essential motion in
   `@media (prefers-reduced-motion: reduce)` and replace it with a
   fade or nothing. [S192] The feature is widely supported since
   January 2020, and the setting exists because scaling or panning
   large objects can trigger vestibular disorders, so remove those
   first; a short fade is usually safe. [S12307] Do not drop all
   motion blindly: a progress bar or a loading state that carries
   meaning keeps a still equivalent. [judgment]
   Content that moves on its own over 5 seconds
   needs pause, stop or hide (2.2.2). Nothing flashes more than three
   times a second (2.3.1). [S10] Motion triggered by interaction can
   be turned off (2.3.3, AAA, good practice). [S10]
6. **Budget it.** Lottie or Rive runtime plus files count inside the
   [performance budget](performance-budget.md); defer the player
   until the element is near the viewport; do not let motion delay
   LCP, and keep interaction handlers short so INP stays good.
   [judgment] See [Core Web Vitals](../playbooks/core-web-vitals.md).
7. **Specify it for the developer** (below).

## Micro-interactions that pay

- Button: pressed state, then a loading state while the form posts,
  then success. Prevents double submits.
- Form field: inline validation after leaving the field, not on every
  keystroke; the message names the fix.
- Add to cart: a count change plus a polite live-region announcement.
- Scroll: reveal on scroll is optional; content must be present and
  readable without script.
- Skeletons for slow content, shaped as the final content.

## The motion spec a developer can build from

Per motion: trigger, element, property, start and end value, duration,
easing, delay, reduced-motion fallback, loading and no-script
behaviour, and the owner of the file. Example row:

```
cta-press | .btn | transform: scale | 1 -> 0.97 | 120ms | ease-out |
0 | none under reduce | n/a | web-dev
```

## Tools and how this agent gets the result

- After Effects with a Lottie exporter, LottieFiles, Rive editor,
  Figma prototypes, Webflow interactions, Framer motion: a motion
  designer or the client works them. The agent has none of them.
- The agency's `motion-design` pack covers motion graphics for film,
  not site interaction; do not confuse the two.
- The agent writes the spec above, sets the file-size cap (for
  example, each Lottie at most 50 KB [judgment]), and checks the result
  on the live page with `site_speed` and `site_look`.
- Not available: viewing an animation play. Read frames of the
  page with `packages/viewer-frames` and judge frame by frame.

## Choosing

Pick by the brief's job, never by what looks current.

- **CSS transition**: hover, press, open and close. Fits every brief;
  near alternative Motion, which adds weight for no gain here.
- **CSS scroll-driven**: progress bars, reveal on scroll, simple
  parallax on a marketing page. Does not fit sequences that need
  pause, seek or springs, or any effect that must look the same in
  every browser; use Motion there. [S12308][S12309]
- **Motion**: a configurator, a storytelling page, shared-element or
  layout moves, gesture and spring feel. Does not fit a page where
  one hover is the only motion; the library is more than it needs.
- **Lottie or dotLottie**: a small illustrated loop supplied by a
  motion designer. Does not fit anything that reacts to input: use
  Rive. [S204][S205]
- **Rive**: interactive state graphics. Does not fit a one-off
  icon; its runtime is extra weight. [S205]
- **Video**: real footage only; a drawn effect as video is heavy and
  cannot respond to reduced motion except by a poster.
- Never choose a tool because an award site used it; choose the
  lightest option that does the named job. [judgment]

## Failure modes

- Hero animation that delays LCP past 2.5 s.
- Parallax that moves text, causing nausea for some visitors; guard
  with reduced motion.
- A carousel that auto-advances with no pause.
- Animating layout properties: dropped frames on mid-range Android.
- Transition that hides content from keyboard users (focus lost).
- Scroll-driven CSS with no `@supports` guard: older browsers show
  the start state forever, so the content looks missing. [S12308]
- Reduced-motion rule added to one file and missed in the library's
  own defaults. Test with the setting on, in both languages.

## Worked example: Rimal Roastery

The Shopify store wants a steaming-cup loop in the hero. Job: none
beyond decoration, so it moves to the empty-cart state (feedback) as a
30 KB dotLottie that loads on first cart open. Add-to-cart gets a
120 ms button press and a polite "Added: Ethiopia 250 g" announcement.
Under reduced motion, both fall back to a fade.
