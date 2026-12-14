# Selection questions (W2, LEDGER 4gx): web-developer

Given a brief, which approach and why not the near alternatives. The
answer must name why the choice fits and why the others do not.

### S1 (expert)
A five-page bilingual clinic site wants smooth transitions between pages.
Which approach, and why not the others?
Expected: Native cross-document view transitions with @view-transition. Under
  five pages with nothing persistent, so a client router (Astro ClientRouter,
  Swup) adds script for no gain; Next.js or SvelteKit hooks do not apply; a
  transition on checkout or a slow server would feel like a frozen click.
File: library/w2/page-transitions.md
### S2 (expert)
A restaurant wants a sideways menu section on its landing page. What do you
choose, and what do you refuse?
Expected: A stacked default with a sticky Motion scroll() row only at 900 px
  and wider without reduced motion, three to six panels. Refuse it if diners
  must compare dishes side by side, and refuse GSAP pin and snap under 4dx;
  snap needs inertia false if ever used.
File: library/w2/scroll-recipes.md
### S3 (expert)
A bike workshop wants a bike that turns as visitors scroll, with a 1 MB
budget. Sequence, video or 3D?
Expected: A scroll-scrubbed image sequence of 60 frames or fewer under about
  1.5 MB, because the visitor only paces it. Scrubbed video suits a longer
  move; live 3D only if the visitor must rotate or configure it.
File: library/w2/scroll-sequence.md
### S4
A bakery blog asks for Lenis smooth scroll. Do you add it, and what instead?
Expected: No: it is a content page, so smooth scroll adds weight and lag. Use
  native scroll with scroll-padding and CSS anchors; Lenis is for camera-led
  or choreographed pages.
File: library/w2/smooth-scroll.md
### S5 (expert)
An Arabic headline should animate in. Which split, and why not the near
options?
Expected: Split by word with the open splitter or SplitText type words. Per-
  letter splits break joins (11,032 px differ), letter-spacing changes the
  shapes, and an LCP headline gets a CSS-only rise instead.
File: library/w2/type-and-arabic.md
### S6
A dental clinic wants an animated tooth icon that reacts when hovered. Lottie
or Rive?
Expected: Rive only if it has states and inputs and a 0.4 to 1 MB runtime is
  justified; otherwise a small Lottie loop or CSS. A hover-only reaction must
  not carry information, and touch needs another route.
File: library/w2/rive-lottie.md
### S7 (expert)
A launch page has six beats and overlapping animations that share labels. GSAP
or the open twin?
Expected: The open twin up to about four beats; overlapping beats with labels
  are where GSAP earns its place, but only if the client holds it or the owner
  lifts 4dx. Otherwise cut to four beats or split into two pins.
File: library/w2/open-twins.md
### S8
Choose a custom cursor for a booking page and a portfolio. Which gets it, and
why?
Expected: The portfolio only, on fine pointers. A booking page needs focus and
  speed, and a cursor adds cost on a page at its budget; give booking hover
  colour and press scale.
File: library/w2/cursor-micro.md
