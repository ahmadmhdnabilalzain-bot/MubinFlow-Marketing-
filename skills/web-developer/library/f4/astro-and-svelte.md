# Astro and Svelte (and SvelteKit)

Verified: 2026-12-13 (Astro and Svelte documentation read).

Use when: a content-led or campaign site should ship the least script, or a team
wants a small, fast interactive front end without React. Not for: choosing a
platform at all (see [choosing the build](../../frameworks/build-choice.md));
React apps (see [React and Next.js](react-and-nextjs.md)).

Map: Astro from "Astro: islands and collections"; server islands and
images from "Astro: server islands and images"; Svelte from "Svelte
5 state"; SvelteKit from "SvelteKit rendering"; the choice from
"Choosing".

## Astro: islands and collections

- Rule: Astro renders components to HTML on the server and ships no
  component script unless a component is marked with a client
  directive. Each marked component is an island that hydrates alone.
  [S5413]
- Directives: `client:load` (at once), `client:idle` (when the browser
  is idle), `client:visible` (when it scrolls into view),
  `client:media` (a media query matches), `client:only` (skip server
  render, framework named). [S5414]
- Starting point: `client:visible` for anything below the fold,
  `client:idle` for a header search, `client:load` only for what the
  first tap needs. Default to no directive.
- Trap: `client:only` renders nothing on the server, so it adds a
  layout shift and hides content from crawlers. Reserve a box with
  CSS and use it only for browser-only widgets (maps, canvases).
- Trap: a directive on a component that imports a large library ships
  that library. Check the build output sizes.
- Content collections: a `loader` fetches content from files or a CMS
  and an optional schema (Zod) types and validates every entry at
  build time, so a missing field in a CMS entry fails the build, not
  the page. [S5415]
- Starting point: one collection per content type (services, case
  studies, team), `glob` loader for Markdown, a schema with `z.string()`
  for required fields, and a language field for Arabic and English
  entries. [S5415][judgment]

## Svelte 5 state

- Rule: `$state` makes a value reactive; with an array or a plain
  object the result is a deeply reactive proxy, so `array.push(...)`
  updates the view. A class instance or `Object.create` object is not
  proxied. [S5416]
- Starting point: `$state` for local state, `$derived` for values
  computed from it, `$effect` only for work outside Svelte (a canvas,
  a third-party widget), `$props` for inputs.
- Trap: destructuring a `$state` object copies values and loses
  reactivity; read through the object. [S5416][judgment]
- Trap: a proxy is not the original object; passing it to a library
  that compares by identity or clones structurally can misbehave.
  Use `$state.snapshot` before handing data to such code. [judgment]

## SvelteKit rendering

- Rule: by default SvelteKit renders each page on the server, sends
  HTML, then renders again in the browser to make it interactive
  (hydration). Page options (`prerender`, `ssr`, `csr`) are set per
  layout or page, and children override parents. [S5417]
- Starting point: `export const prerender = true` in the root layout
  for a marketing site, then switch it off for pages that need
  request data. [S5417]
- Trap: `csr = false` removes the page's script; good for a pure
  content page, fatal for one with a form handler that needs it.
  Test the form without script (progressive enhancement) or keep csr.

## Astro: server islands and images

- Server islands: add `server:defer` to a component and the page
  renders at once with fallback content, while the component's own
  content is fetched on the client. It needs a server adapter. [S45711]
- Use one for personal or live content on an otherwise cacheable page
  (account name, stock level, a price that changes). Keep the rest
  static. Not for content a crawler must read: it is not in the first
  HTML. [S45711][judgment]
- Props must be serialisable (no functions, no circular objects). Give
  the fallback the final size so nothing shifts. [S45711]
- Images: keep local images in `src/` so the `Image` and `Picture`
  components resize and convert them; files in `public/` skip
  processing. Remote images are processed only from authorised
  sources set in the config. [S45712]
- Styles in a component are scoped by default, so low-specificity
  selectors are safe; to style a child component, wrap it. [S45714]
- Vue and Nuxt: accept them when the client's team already runs them;
  nothing in this pack starts there. [judgment]

## Choosing

- Astro: fits marketing sites, blogs, landing pages, bilingual
  content sites where most of the page is static and one or two
  widgets are interactive; mixes React or Svelte islands. Misfit: a
  logged-in dashboard where nearly everything is state.
- SvelteKit: fits an interactive site with a small team that wants
  little framework runtime and routes, forms and server code in one
  tool. Misfit: a client whose agency or in-house team only knows
  React (hand-over cost); a site that relies on a React-only library
  such as a React Three Fiber scene (see the 3D pack files).
- Next.js: see [React and Next.js](react-and-nextjs.md).
- No framework (static HTML, a theme): fits a five-page site with
  one editor and no build team. Misfit: a catalogue with filters.

The hand-over test: name who edits and who deploys in a year. If the
answer is "the client's marketing person", prefer the platform or CMS
that person already uses over the framework you prefer. [judgment]

## Quality gate

Done when every island has a stated directive and reason; the build
output shows each island's size; content schemas fail the build on a
missing field; Arabic and English entries share one schema; and the
page works with script disabled for everything except the named
islands.
