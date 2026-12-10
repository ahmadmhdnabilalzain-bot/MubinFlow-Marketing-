# Front-end literacy: inspect a live build and judge feasibility

Use when reading a developer's work, the client's live site, or a
design that someone says is "impossible" or "easy". It
turns knowing HTML, CSS and a little JavaScript into decisions about
what can be built, at what cost.

Verified: 2026-12-10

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
- Scroll-linked animation, video backgrounds: moderate to hard; costly
  in LCP and battery; usually refuse on a paid page.
- Mega menu, filter and search on a catalogue: hard on a builder; use
  the platform's own search.
- Real-time availability, payments, login: server work; use a
  platform app or an API, never fake it in the front end.
- Pixel-perfect on every device: not a goal; consistent and robust is.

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
