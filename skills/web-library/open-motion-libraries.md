# Open source: how the open tools themselves work

Read from the published source of the libraries the web developer
builds with, never from a title. Every licence file was read. These
are MIT, so the ideas and, with credit, the code may be adapted.
Speed, Phone and Arabic lines are advice for our build.

### Scroll that picks the native timeline (github.com/motiondivision/motion)
- Source: https://github.com/motiondivision/motion, licence MIT
  (adapt with credit); packages/framer-motion render/dom/scroll
- Sector: studio
- Idea: one scroll() call links an animation to scroll position and
  uses the browser's own scroll timeline whenever it can
- Techniques: scroll-scrub, css-scroll-driven, parallax
- Key code idea: if the animation has no target and no offset it
  attaches to a native ScrollTimeline; with a target whose offset
  maps to a named range it uses a ViewTimeline; any other case falls
  back to a JavaScript observer; a reversed offset swaps the range
  and plays backwards
- Built with: Motion scroll(), ScrollTimeline, ViewTimeline
- Speed: native timelines run off the main thread
- Phone: same call; native support first, JS fallback after
- Arabic: pass axis x with the container direction in mind; progress
  runs from the start edge, which is the right in rtl
- Use for: the scroll block in site-runtime

### Stagger that understands grids (github.com/motiondivision/motion)
- Source: https://github.com/motiondivision/motion, licence MIT
  (adapt with credit); packages/motion-dom utils/stagger.ts
- Sector: studio
- Idea: delays between items counted from the first, last, centre,
  edges, random or any index, or by 2D distance across a grid
- Techniques: fade-up, bento, instanced-grid
- Key code idea: a function of index and total returns a delay;
  distances from the origin are cached per total, normalised, and
  can pass through an easing so the ripple accelerates or settles
- Built with: Motion stagger()
- Speed: pure arithmetic; cached per list length
- Phone: pass the real column count so the ripple matches the layout
- Arabic: in rtl "first" starts at the right, "last" at the left
- Use for: grid reveals, menu and card entrances

### Inertia scroll and its switches (github.com/darkroomengineering/lenis)
- Studied only: our builds keep native scroll and never use it (4sh
  item 103).
- Source: https://github.com/darkroomengineering/lenis, licence MIT
  (adapt with credit); packages/core lenis.ts
- Sector: studio
- Idea: smooth wheel scrolling with a small set of switches that
  decide when to leave the browser alone
- Techniques: smooth-scroll, scroll-snap
- Key code idea: lerp 0.1 by default; touch is not smoothed unless
  syncTouch is set (with its own lerp 0.075); orientation and
  gesture orientation allow horizontal pages; infinite, anchors,
  overscroll and autoRaf are options; it reads the reduced-motion
  query; autoResize watches the page
- Built with: Lenis
- Speed: one frame loop for the whole page, shared with other tweens
- Phone: leave touch native; smoothing on touch fights browsers
- Arabic: horizontal mode must be given the right-to-left origin
- Use for: reference only; our builds keep native scroll

### Spring easing from a plain CSS function (github.com/argyleink/open-props)
- Source: https://github.com/argyleink/open-props, licence MIT
  (adapt with credit); src props.easing.css
- Sector: product
- Idea: bouncy, springy movement in CSS alone, with no library
- Techniques: fade-up, minimal
- Key code idea: spring curves are written as the CSS linear()
  function with sampled values that overshoot 1 and settle; a set of
  named properties (spring 1 to 5, elastic, out 1 to 5) is used in
  animation shorthand
- Built with: CSS linear() easing, custom properties
- Speed: no script; runs on the compositor for transform
- Phone: same CSS
- Arabic: easing is direction-free
- Use for: buttons, menus, small reveals

### Ready-made keyframe set (github.com/argyleink/open-props)
- Source: https://github.com/argyleink/open-props, licence MIT
  (adapt with credit); src props.animations.css
- Sector: product
- Idea: a named set of entrance and attention animations (fade in,
  bloom, scale up, slide in up, shake, spin) as shorthand variables
- Techniques: fade-up, minimal
- Key code idea: each variable holds a whole animation shorthand
  (name, time, easing from the easing set), so a class can be one
  line; the keyframes are defined once
- Built with: CSS custom properties, keyframes
- Speed: tiny, tree-shakeable
- Phone: same
- Arabic: slide animations need logical variants for rtl
- Use for: UI micro-motion
