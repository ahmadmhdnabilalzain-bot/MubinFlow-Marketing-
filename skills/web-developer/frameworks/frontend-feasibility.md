# Front-end literacy: inspect a live build and judge feasibility

Use when reading a developer's work, the client's live site, or a
design that someone says is "impossible" or "easy". It
turns knowing HTML, CSS and a little JavaScript into decisions about
what can be built, at what cost.

Verified: 2026-12-11

## What a senior can do without help

- Read markup and say whether the page is built well: landmarks,
  heading order, real buttons and links, form labels, one source per
  content block. See [HTML and CSS](html-css-foundations.md).
- Read CSS and find the reason for a layout fault: a fixed width, a
  missing `min-width: 0` on a flex child, an `!important` stack, a
  physical `margin-left` in an Arabic page.
- Read JavaScript enough to see what runs on load, what blocks
  rendering, which third parties load, and what listens to events.
- Write small, clean snippets and say which are safe to paste into a
  live theme (none, until staged).
- Refuse to guess: a fact not measured is written "not seen".

## Inspect a live build, in order

1. **Get the facts the tool gives.** `site_look` returns title,
   headings, links, forms, weight, load times, console errors, fonts
   and colours for one page; `site_survey` returns pages by language
   and kind. Done when you hold both desktop and phone readings.
2. **Read the structure.** Heading outline, landmarks, form fields,
   `lang` and `dir`. Done when you can state the page's argument from
   its outline.
3. **Read the weight.** Images, fonts, scripts, third parties against
   the [performance budget](performance-budget.md). Done when the
   three heaviest items are named.
4. **Read the errors.** Console errors and failed requests. Done when
   each is explained or flagged.
5. **Say what you could not see:** behind a sign-in, scripted after
   click. Never fill a gap with a guess.

## Feasibility: ask these before promising

For every design element, answer in this order. Done when the element
carries a rating.

1. Does the platform let us? (plan, code placement, theme, checkout)
2. Can it be done with CSS alone? If yes, cost is low.
3. Does it need JavaScript? Then budget weight, INP and consent.
4. Does it need a server or an API? Then it is a project, not a page.
5. Does it break in Arabic, on a phone, or with a screen reader?

Rate each element: **Easy** (hours; CSS or a platform setting),
**Moderate** (a day; some script, tested), **Hard** (days; new logic,
integration), **Not on this plan** (move plan or drop). [judgment]

Examples a senior knows by heart:

- Sticky header, accordion, tabs, sliders: CSS and a little script;
  moderate if accessible. Use native `<details>` first.
- Scroll-linked animation, video backgrounds, 3D and WebGL: moderate to
  hard. Go further, within budgets (next section); never refuse the
  craft, change the route when a budget would break.
- Mega menu, filter and search on a catalogue: hard on a builder; use
  the platform's own search.
- Real-time availability, payments, login: server work; use a
  platform app or an API, never fake it in the front end.
- Pixel-perfect on every device: not a goal; consistent and robust is.

## Creative web: go further, within budgets

A client who asks for a 3D hero, a scroll story or a moving type scene
gets it, built the lightest way that still wows. A budget that would
break is a reason to change the route, never to say no. Tools:
[open motion stack](open-motion-stack.md). Assets:
[3D asset rules](3d-asset-rules.md). Failure paths:
[fallbacks and right-to-left](scene-fallbacks-and-rtl.md).

1. **Still first.** The hero is a real image or poster that is the LCP
   element and tells the story alone. Motion and 3D arrive after it.
2. **Route by brief.** A brand or sales site starts at the top: a
   lazy three.js scene, scroll choreography, a designed fallback
   ([premium brand sites](premium-brand-sites.md)). Content-heavy,
   form-heavy or very-low-budget work: CSS and View Transitions,
   then a video loop, then Motion, then a scene. [judgment]
3. **Weight budgets** (starting numbers, measured in the build):
   hero under 1 MB (poster plus first paint assets); first load under
   3 MB (no fixed ceiling on the whole page); 3D code, models and
   textures deferred until
   after first paint and after the poster shows. A 3D page writes its
   own second budget in the build file; the 100 KB script line in
   [performance budget](performance-budget.md) holds for the page
   shell, not the lazy scene. [judgment]
4. **Three fallbacks, always built**: no WebGL, a slow phone, and
   reduced motion. Each has a screenshot in the `qa-report`.
5. **Words stay in HTML.** Headline, price, phone and call to action
   are real text. Arabic in motion follows the
   [right-to-left rules](scene-fallbacks-and-rtl.md).
6. **Measure on a throttled phone profile**; the agent runs
   `packages/web-capture` on a phone profile and reports the number
   (emulated, not a real handset). [judgment]

Rate the element after the route is chosen: a CSS scroll scene is
Moderate; a lazy three.js hero with fallbacks is Hard, planned in days.

## JavaScript habits that matter

- Defer non-critical scripts; no render-blocking third parties.
- One long task over 50 ms hurts INP; split work or move it off the
  main thread. [S2] [judgment on the 50 ms rule of thumb]
- Never put secrets in front-end code; see
  [security basics](security-basics.md).
- Progressive enhancement: the page works without script, then
  improves. Search bots and slow phones both thank you.

## Talk to a developer

- Bring a spec, not a picture: states, content limits, breakpoints,
  tokens, behaviours. See
  [design-to-developer handoff](../playbooks/design-to-dev-handoff.md).
- Ask the feasibility question as "what does this cost and what
  breaks", not "can you".
- When a developer says no, ask which layer blocks it (platform, code,
  time, budget) and what the nearest alternative is.

## Choosing

- **Rate each element Easy, Moderate, Hard or Not on this plan** before
  any promise: the default for every design review. Does not replace
  a build spike when a Hard item decides the whole brief; prototype it
  for a day first.
- **CSS alone versus script**: choose CSS (native `<details>`, scroll
  timelines, `position: sticky`) when it does the job; script only when
  state or input must be handled, with its weight and INP cost named.
- **Platform feature versus custom build**: a builder's own search,
  checkout and forms for catalogues; custom only when the platform
  cannot reach the brief and the plan allows the code.
- **Change the route, never refuse the craft**: when a budget breaks,
  move down the route list (video loop, then Motion, then scene) rather
  than say no.
- Decide by who owns the page after hand-off and what the plan allows.
  [judgment]

## Failure modes

- Judging a build by its screenshot. Catch: read the outline and
  console.
- Promising a hover interaction that has no touch equivalent.
- Accepting "it is the framework" for a 4 MB page. Catch: the budget.
- Pasting a snippet into the live theme. Catch: staging rule.

## Worked example: Daleel Home Care

A designer wants a live technician map on the quote page. Rating: Hard
(server data, a map script, consent for the map cookie set). Nearest
alternative: area pages with a static map image and an ETA line,
Easy, shipped in a day. The map goes to the phase-two list with an
estimate.
