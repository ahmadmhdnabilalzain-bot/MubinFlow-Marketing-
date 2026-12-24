# Award-level sites, part B: nine more studio case studies

Use after [part A](award-teardown-a.md). Same rules: technique only,
nothing copied, accolade counts are the studio's own claims read on its
case pages, the live sites were not loaded. [S233] [S238]

Verified: 2026-12-11

## 10. TL/E: a tile shop that looks like a gallery

- Level: three weeks, three pages; accolades "in process". [S233]
- Idea: a premium tile site where you try a tile on a floor or wall in
  an editor, or download it for your own project. [S233]
- Stack read: HTML, CSS, GSAP with ScrollTrigger, SplitText,
  ScrollSmoother, Observer. [S233]
- Open build: a canvas 2D or R3F plane with the tile as a texture and
  a room photo as the base; Motion for the transitions; our splitter
  for headings. No smooth-scroll hijack on a product page. [judgment]
- Lesson: the "wow" is a useful tool, the try-it-in-your-room view.
- Arabic: tile names and sizes in both languages; the editor controls
  mirror; the room photo does not.

## 11. BiomeSense: complex science, shown simply

- Level: two Awwwards and four CSS awards claimed. [S233]
- Idea: show an intricate technology through bespoke animation made
  in After Effects and Cinema 4D, not a template. [S233]
- Stack read: Webflow, Figma, After Effects, Cinema 4D. [S233]
- Open build: Blender for 3D, film-model loops for the motion (5bd),
  short video loops for the 3D, a CSS scroll scene for the reveal.
  [judgment]
- Lesson: the craft is offline. The page ships light files.

## 12. BioAge: a mission page with an identity

- Level: one Awwwards and three CSS awards claimed; eleven months.
  [S233]
- Idea: a full identity (design and brand) built with the site, so the
  motion language matches the logo. [S233]
- Stack read: Firebase, Webpack, GSAP, SVG. [S233]
- Open build: lettering morphs with anime.js 4 or Motion (5bd); one easing curve
  and one duration scale in the tokens so every move feels related.
  [judgment]

## 13. Idle.finance: a futuristic finance site that stays clear

- Level: one Awwwards, four CSS awards and one other award. [S233]
- Idea: futuristic visuals that never hide the message: financial
  control for a user who wants a plain answer. [S233]
- Stack read: Webpack, GSAP, SVG, a CSS framework. [S233]
- Open build: CSS and SVG motion; numbers in tabular figures; every
  claim in HTML text. [judgment]
- Lesson: a finance page may be bold but never vague. For a UAE
  client the claim rules in [compliance](../../compliance/SKILL.md)
  come first.

## 14. Mosey: a sales-led product story

- Level: one Awwwards and four CSS awards claimed; six and a half
  months. [S233]
- Idea: plain graphics and animation show the product doing the hard
  task, one step at a time, to sell it. [S233]
- Stack read: Hugo, Vite, TypeScript, Tailwind, GSAP, Lottie. [S233]
- Open build: a static site (Astro or Hugo), short screen captures of the real
  product for the demo loops (5bv), CSS scroll scenes for the steps. [judgment]
- Lesson: the animation is the demo; it must match the product
  screens exactly, so it is reviewed against them.

## 15. Explicit: animation as the page

- Level: one Awwwards and one CSS award claimed. [S233]
- Idea: the animation is the cornerstone; it promises a smooth path
  into music for a new artist. [S233]
- Stack read: React, MobX, GSAP, Firebase, Lottie. [S233]
- Open build: film-model loops tied to scroll position with Motion (5bd); each
  loop under 100 KB; the plan chooser is real HTML. [judgment]
- Sound: a music product may offer a preview, started by a tap only.

## 16. UpOrder: character in hand-drawn marks

- Level: three months; accolades "in process". [S233]
- Idea: hand-drawn illustration and small micro-animations guide the
  eye and add character to a tool page. [S233]
- Stack read: Webflow, GSAP, Lenis. [S233]
- Open build: model-made art revealed on view with CSS (5bd), hover nudges with
  Motion, no smooth scroll needed. [judgment]
- Detail: micro-animation always points at one thing: the next action.

## 17. Ooki: crowded space, calm homepage

- Level: one Awwwards and four CSS awards claimed; one month. [S233]
- Idea: branding, 2D illustration and Lottie animation on one homepage
  that stays smooth because text and characters share space with care.
  [S233]
- Stack read: TypeScript, Webpack, Lottie, SVG, GSAP. [S233]
- Open build: film-model loops for the characters (5bd), one
  `IntersectionObserver` that plays
  only what is in view and pauses the rest. [judgment]

## 18. Acquire: a product site and the product together

- Level: two Awwwards, four CSS awards and a Product Hunt mention
  claimed; worked on since 2019. [S233]
- Idea: the marketing site and the web app are built by one team so the
  promise on the page is the experience in the app. [S233]
- Stack read: React, MobX, GSAP, Firebase, Lottie. [S233]
- Lesson: a long relationship beats a one-off; the standard reviews the
  site against the product it sells.

## Choosing

- **Use part B for the second opinion**: after part A, when the brief's
  kind (tile shop, science product, tool) matches an entry; the nine
  here lean to product and tool pages, so a service or clinic brief
  gets less from them.
- **Which route for the effect**: a short film loop (5bd) when the idea is a
  diagram; a 3D scene only when the
  visitor changes the object (try-it-on-a-floor, configurators);
  otherwise a loop is lighter. [judgment]
- **Carry no smooth-scroll hijack over**, on a product or a story page:
  scroll stays native (4sh item 103).
- **Trap**: reading "awards claimed" as evidence the site performs on
  a phone. Part C is the only part where sites were loaded.
