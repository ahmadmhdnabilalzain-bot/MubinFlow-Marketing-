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
functions are public"; streaming, metadata, images and fonts from
"Streaming, metadata, images, fonts"; styling and headless libraries
from "Styling and component libraries"; the choice from "Choosing".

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

## Streaming, metadata, images, fonts

- Suspense and streaming: a `loading` file wraps its page in a
  Suspense boundary, so a shell shows at once and slow data streams
  in. It does not cover runtime data read in the layout: move that
  read into the page or its own boundary. [S45709]
- Stream only what is slow and below the fold. The fallback has the
  final size (skeleton in the same box) so nothing shifts. Keep the
  hero and the main text out of a fallback. [judgment]
- Errors: model expected errors (a failed form check) as return
  values; let unexpected ones reach an `error` boundary with a
  retry button, and use `not-found` for a missing record. [S45710]
- Metadata API: export `metadata` or `generateMetadata` from a Server
  Component page for title, description, canonical and social tags.
  Streamed metadata is switched off for known bots, so social
  previews and crawlers read it in the head. [S45706]
- Open Graph images: a static `opengraph-image` file per route, or a
  generated one with `ImageResponse`; load the Arabic font file into
  it, or Arabic text renders as boxes. Check the result in a
  preview, one per language. [S45706]
- `next/image`: always give `width` and `height` (or import the file)
  so the box is reserved; give the hero image `preload` (`priority` is
  deprecated from Next.js 16); list remote hosts narrowly in the
  config allowlist. Set `sizes` for fluid images. [S45707]
- `next/font`: self-hosts the file, so no request to the font host
  and no layout shift; prefer a variable font; apply it in the root
  layout. Load the Arabic subset with the Latin one. [S45708]

## Styling and component libraries

- One primary styling approach per build, named in the hand-over:
  utility classes, CSS Modules or plain CSS with layers. Do not mix
  three. [judgment]
- CSS Modules scope class names per file, so the same name in two
  components never collides. Fits React builds with a few authors.
  [S45713]
- CSS-in-JS that injects styles at run time costs script and needs
  care with Server Components; avoid it in a new build unless the
  client's code already uses it. [S45713][judgment]
- Layers (see [modern CSS](modern-css.md)) put a library's styles
  below your own so overrides need no `!important`.
- Headless libraries (Radix, React Aria, Headless UI, shadcn-style
  copied components) give keyboard, focus and ARIA behaviour with no
  look. Use them as the foundation for menus, dialogs, tabs and
  selects, then restyle to the art direction with the project's
  tokens. Never ship a library's default look as the identity.
  [judgment]
- Check each library: bundle weight, last release, licence, RTL
  support and `lang` handling, and whether it renders on the server.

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
