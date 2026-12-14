# React and Next.js for client builds

Verified: 2026-12-13 and again 2026-12-14 (React and Next.js
documentation read; Next.js 16.5 is the latest release on its blog
that day; S18911).

Use when: a brief needs an app-like site (account area, configurator, dashboard,
large catalogue) and the choice is React, Next.js or something lighter; or when
reviewing a Next.js build for speed, caching or security. Not for: brochure
sites (see [Astro and Svelte](astro-and-svelte.md)), rendering choices for
crawling (see [headless and SPA](../../frameworks/headless-and-spa.md)).

Map: component rules from "React rules that matter"; Next.js from
"Server and client"; caching from "Caching"; security from "Server
functions are public"; the choice from "Choosing".

## React rules that matter

- Rule: an Effect synchronises a component with something outside
  React (a socket, a non-React widget, the browser). If no external
  system is involved, no Effect is needed. [S5408]
- Starting point: derive values during render instead of copying
  props into state; run user-caused work in the event handler that
  caused it, not in an Effect watching state. [S5408]
- Trap: an Effect that sets state from other state creates an extra
  render and, often, a loop. Compute the value in render; reset state
  with a `key` on the component. [S5408]
- Trap: fetching in an Effect makes a waterfall (page, then data) and
  races on fast navigation. Load data on the server, in the router's
  loader, or with a data library with cancellation. [judgment]
- Trap: context that changes often re-renders every consumer. Split
  context by change rate, or keep fast state local. [judgment]
- Lists: a stable `key` from the data id, never the array index when
  items reorder.

## Server and client (Next.js App Router)

- Rule: layouts and pages are Server Components by default. They run
  on the server, can be async, can read data directly, and send no
  component script to the browser. [S5409][S5411]
- Add `'use client'` only at the leaf that needs state, effects,
  event handlers or browser APIs. The directive marks a boundary;
  everything imported below it ships to the browser. [S5411]
- Starting point: keep pages as Server Components; pass server data
  down as props; pass a Server Component into a client one as
  `children` so it stays on the server. [S5411]
- Trap: marking a layout `'use client'` turns the whole subtree into
  client code and loses the speed gain. Move the directive down.
- Trap: a Client Component cannot import a server-only module; secrets
  fail at build time only if you use `server-only`. Add
  `import 'server-only'` to modules that read secrets.

## Caching

- Rule: decide the freshness of each data read; do not rely on a
  default you have not read in the version in use. The Next.js docs
  describe time-based and on-demand revalidation
  (`revalidate`, tags, paths) and new apps from `create-next-app` have
  Cache Components and Partial Prefetching enabled. [S5410]
- Setting: Cache Components is on when `cacheComponents: true` is in
  `next.config.ts` (with `partialPrefetching` for prefetch). The
  `use cache` directive caches an async function, component, page or
  whole file; pair each with `cacheLife` (for example `'hours'`),
  because without one the implicit default profile applies. A
  component that needs fresh data on every request must not use
  `use cache`. Read 2026-12-14. [S18911]
- Trap: a `use cache` entry gated behind request data is cached
  in memory, which does not persist across serverless requests, so
  it may re-evaluate on each one; extract the runtime value and
  pass it to a shared cached function, or use `use cache: private`
  for cookies, headers or `searchParams`. [S18911]
- Starting point for a marketing site: static pages with time-based
  revalidation (for example hourly) plus on-demand revalidation from
  the CMS publish webhook. Price and stock: never cached longer than
  the shop can tolerate; fetch live or revalidate by tag on change.
- Trap: caching changed between major versions. Pin the version in
  `package.json`, read the caching page for that version before
  review, and write the freshness rule per route in the hand-over.
- Trap: personalised content (a logged-in price) in a cached shared
  response leaks one visitor's data to the next. Mark such routes
  dynamic and keep cookies out of cached fetches. [judgment]

## Server functions are public

- Rule: a function marked `'use server'` becomes an endpoint anyone can
  call with any arguments. Check authentication and authorisation
  inside it, validate the arguments with a schema, and never trust
  values captured from the page. [S5412]
- Starting point: a data access layer, a single module that every
  server read and write goes through, which checks the session and
  returns only the fields the caller may see. [S5412]
- Trap: returning a whole database row to a Client Component sends
  every column to the browser. Return a small DTO. [S5412]
- Trap: environment variables without the public prefix stay on the
  server; those with it ship to the browser (see
  [build tools](build-tools.md)).

## Choosing

- Next.js: fits an account area, a configurator with server data, a
  store front end on a headless back end, a site that needs per-route
  caching and previews. Misfit: a ten-page brochure (the framework's
  weight and caching rules cost more than they return).
- React with Vite (client rendered): fits an internal tool or a widget behind a
  login. Misfit: any page that must rank or be quoted (see
  [headless and SPA](../../frameworks/headless-and-spa.md)).
- Astro with React islands: fits content sites with one or two
  interactive parts. Misfit: an app where most of the page is state.
- Shopify Hydrogen: fits a headless Shopify store (see
  [Shopify Liquid and Hydrogen](shopify-liquid-hydrogen.md)).

## Quality gate

Done when each page is a Server Component unless a named reason
exists; every `'use client'` is at a leaf; each route has a written
freshness rule; each server function checks identity and parses its
input; `server-only` guards secret modules; the framework version is
pinned.
