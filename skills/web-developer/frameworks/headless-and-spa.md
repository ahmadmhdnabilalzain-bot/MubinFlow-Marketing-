# Headless sites and single-page apps

Use when a client's site is a framework app (Next.js, Astro, Nuxt or
similar), a single-page app, or a headless store with a separate
front end, and when you are asked to track, speed up or index one.
Skip for WordPress, Shopify themes and builders: use
[choosing the build](build-choice.md) and the platform playbooks.

Verified: 2026-12-10

Anchor: the [Core Web Vitals playbook](../playbooks/core-web-vitals.md)
holds the targets and the LCP and CLS steps. This file adds what is
specific to framework apps and does not repeat them.

## Rendering choices and what each does

| Choice | Crawling | Tags and consent | INP risk |
|--------|----------|------------------|----------|
| Static build | Full HTML | Simple | Low |
| Server render | Full HTML | Simple | Medium |
| Client render | Needs render | Fragile | High |
| Server plus islands | Full HTML | Per island | Low |
| Streaming server | Full HTML | Late parts | Medium |

Read as "choice: crawling, tags and consent, INP risk". The risk
column is [judgment].

- **Static and server rendering** put the title, headings, text,
  links and schema in the first HTML response. Default for anything
  that must rank or be quoted. [judgment]
- **Client rendering** sends an empty shell and builds the page with
  script. Google queues pages that return 200 for rendering, so
  content can appear later in its index than in the HTML; a non-200
  page may skip rendering. [S173] Other crawlers may not run script at
  all, which matters for AI assistants: see the
  [ai-search](../../ai-search/SKILL.md) pack.
- **Dynamic rendering** (a separate server-rendered copy for bots)
  is a workaround Google says it does not recommend long term; use
  server or static rendering instead. [S174]
- **Next.js** treats layouts and pages as Server Components by
  default; add `'use client'` only for interactivity or browser
  APIs. Server components render to a payload that also feeds the
  prerendered HTML. [S176]
- **Astro** ships static HTML and hydrates only components marked
  with `client:load`, `client:idle`, `client:visible`, `client:media`
  or `client:only`. [S179] That is the cheapest INP profile for a
  marketing site.

## Check what the crawler sees

1. Fetch the page without script (`curl` the URL; view the raw
   response). Done when you have recorded: status code, title,
   canonical, one `h1`, the main text, internal links as `a href`,
   schema, hreflang.
2. Compare with the rendered page in the browser. Done when every
   item missing from step 1 is listed with the reason (script adds
   it).
3. Rule: anything the business needs ranked or quoted must be in the
   step 1 list. Move it server side. [judgment]
4. Single-page apps: an unknown route must return a real 404
   status, or redirect by script to a URL that does. A "not found"
   message on a 200 page is a soft 404. [S173]
5. Links must be real `a href` elements; click handlers on `div`s are
   not crawlable links. [S173]

## INP in framework apps

INP has three parts: input delay, processing time in event
handlers, and presentation delay until the next frame. [S175] Target
200 ms or less at the 75th percentile. [S2]

Causes seen in framework apps, in the order to check: [judgment]
1. **Hydration of a big tree on load.** The page looks ready but the
   main thread is busy running script; taps wait. Evidence: long
   tasks right after load in the performance trace. Fix: ship less
   client script (server components, islands), load widgets on
   visibility or idle.
2. **Script evaluation of third-party tags.** Parsing and running a
   fetched script can create long tasks. [S175] Evidence: tag
   domains in the trace at the same time as slow taps. Fix: fewer
   tags, load after consent, server-side tagging
   ([server-side](server-side-and-dedup.md)).
3. **A state change that re-renders a large list** on every tap
   (filters, cart drawer, search box). Fix: narrow the state,
   memoise the list, virtualise long lists, show feedback first.
4. **Heavy work in the event handler.** Fix: do the visible change
   first, then yield to the main thread and run the rest; yielding
   by `setTimeout` or the scheduler API is documented. [S175]
5. **Presentation delay** from big DOM updates or layout work after
   the handler. Fix: reduce DOM size around the interaction.

Measure on a mid-range phone with throttling, then in the field.
Done when the slow interaction is named (which element, which
phase) and the change moves that phase in a re-test.

## Hydration breaking tags and pixels

Hydration is the step where the client script takes over server HTML.
When the two differ the page can flash, re-create parts of the tree
or log an error. Causes the Next.js docs list: checks such as
`typeof window !== 'undefined'` in render logic, time-dependent APIs
like `Date()`, and browser extensions that change the HTML. [S177]

What it does to tracking: [judgment]
- Triggers bound to an element (click, visibility, form submit) fail
  when the element is replaced after the tag attached.
- Events fired before the tag manager loads are lost: the Next.js
  GoogleTagManager component fetches its script after hydration. [S178]
  Seed the data layer early (the component takes a `dataLayer`
  option) and set the consent default before the container. [S178]
- Route changes in a single-page app do not reload the page, so a
  plain "page view" tag counts only the first page. Push a
  `page_view` event on each route change with the new path and
  title; test in preview by navigating without reloading.
- Duplicates: a component that mounts twice (development strict
  mode, layout re-mounts) fires its event twice. Fire from a
  guarded effect and use the event ID rule in
  [server-side](server-side-and-dedup.md).

Test: reload on a deep link, navigate in-app to three pages,
accept consent, then reject it in a fresh profile. Done when each
step shows the expected events once in preview and in the
platform's debug view, with no hydration error in the console.

## Edge hosting and caching

- Cache HTML at the edge only when it holds nothing per visitor. A
  language chosen by cookie makes caching unsafe; give each language
  its own path (`/ar/`, `/en/`) so each URL is one cacheable page.
  [judgment]
- Personalised or consent-dependent parts load after the first
  response, not inside the cached HTML.
- On-demand revalidation or a purge on publish keeps price and stock
  from going stale; test it with a price change. [judgment]
- Use a network with a Dubai location for UAE traffic
  ([build choice](build-choice.md) for hosting).
- Preview environments: protect with a login, send `noindex`, and
  stop analytics on non-production hostnames, or test traffic
  pollutes reports and a preview URL gets indexed. [judgment]

## Arabic fonts and RTL in component libraries

- Set `lang` and `dir` on the `html` element on the server, from the
  route. Setting it in a client effect causes a flash and a hydration
  mismatch. [judgment]
- Write layout in logical CSS (`margin-inline-start`,
  `inset-inline-end`) so one stylesheet serves both directions.
  [S182] In Tailwind use the `rtl:` and `ltr:` variants where a
  logical utility does not exist. [S181]
- Radix primitives need the Direction Provider with `dir` set, or
  menus, sliders and tabs behave left to right. [S180] Wrap the app
  once at the root.
- Flip direction-bearing icons (arrows, chevrons, progress); do not
  flip logos, phone numbers or media controls. [judgment]
- Load the Arabic font as a subset with the Latin one separate, set
  `font-display`, preload only the weight above the fold
  ([media and fonts](media-and-fonts.md)). Done when no layout shift
  appears when the Arabic font swaps in.
- Test the component library's date picker, number input and toast
  in RTL on a phone. Libraries often fix the menu and forget the
  calendar. [judgment]

## Worked mini-example

Tharwa Advisory moves its five-page site to Astro. Step 1 on the
staging build shows title and text in the raw HTML; the enquiry
form is a React island with `client:visible`. In-app navigation does
not exist, so no route-change tag is needed. The GTM container
loads from a consent-aware snippet in the base layout, and the form
pushes `generate_lead` with an event ID. Result to prove: one lead
per test submit in preview and debug; INP of the form under 200 ms
on a throttled phone; no console hydration error. Figures: to
measure in the first real job.

## When the standard move is wrong

- A full headless rebuild for a brochure site: a theme or a static
  site is cheaper to keep fast. Ask what the build buys. [judgment]
- Adding a prerender service to a client app because "SEO is bad":
  first run the check above; usually one data fetch moved to the
  server solves it. [S174]

## Failure modes

- Content only in script, indexed late or not quoted.
- Tags attached before hydration, then lost.
- One page view per session in a single-page app.
- Consent default set after the container: tags fire before the
  choice.
- Cached HTML containing one visitor's data.
- Preview site indexed and counted in analytics.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
