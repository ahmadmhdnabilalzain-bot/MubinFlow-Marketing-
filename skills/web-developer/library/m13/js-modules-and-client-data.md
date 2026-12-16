# JavaScript modules, async and client data fetching

Verified: 2026-12-14 (Node 22 run for imports, fetch and abort; docs read).

Use when: a build has hand-written scripts, third-party widgets or
client-side data from an API or CMS. Types are held in
`../f4/typescript-for-sites.md`, React server data in
`../f4/react-and-nextjs.md`; this file holds the plain language and
the client cache.

Map: modules from "Modules"; async from "Async"; HTTP, URL and
history from "HTTP and the address bar"; scroll triggers from
"IntersectionObserver"; cache from "Client data cache"; components
and state from "Components and state"; the choice from "Choosing".

## Modules

- Rule: ship `<script type="module">`; modules are deferred by default,
  scoped (no globals) and run once. [S11210]
- Rule: load heavy code with `import()`; it returns a promise of the
  module and works from classic scripts too. Use it for a 3D viewer,
  a map or a chart so the first screen does not pay for it. [S11210]
- Starting point: one entry script, named exports, no default exports
  for shared helpers (renames break silently). [judgment]
- Trap: a circular import reads a `const` before it exists and throws
  `ReferenceError`. Ran here (Node 22, two files importing each other):
  the file run second threw it, the first saw the value. Move the shared
  piece to a third file.
- Trap: module scripts need CORS headers when served from another
  origin, and `file://` blocks them; test over HTTP.

## Async

- Rule: `await` in a try block, and always check `response.ok`;
  `fetch` resolves on a 404 or 500 and rejects only on a network
  failure. Ran here: a 404 resolved with `ok` false. [judgment]
- Rule: cancel stale requests with `AbortController` when a search box
  or filter fires again; ignore the `AbortError`. Ran here: abort
  after 50 ms of a 500 ms call rejected with `AbortError`. [judgment]
- Rule: independent calls run together with `Promise.all`; use
  `Promise.allSettled` when one failure must not hide the rest.
- Trap: `await` inside a loop for unrelated items; it serialises them.
- Trap: an unhandled rejection from a floating promise; return it or
  catch it.

```js
const ctl = new AbortController();
async function load(url) {
  const r = await fetch(url, { signal: ctl.signal });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}
```

## HTTP and the address bar

- Methods: GET reads and may be cached; PUT and DELETE repeat safely;
  POST does not, so a retry needs a key (see
  [APIs and webhooks](../f4/api-and-webhooks.md)). [S46100]
- Status: 4xx means your request is wrong, 5xx the server failed, 429
  means wait for `Retry-After`. Check `response.ok` before parsing.
  [S46101]
- Headers to know: `Content-Type` on a JSON post, `Authorization`
  only from server code, `Cache-Control` on what the server returns.
  [judgment]
- CORS: a script on one origin reads another origin's reply only if
  that server sends `Access-Control-Allow-Origin`; a JSON post or a
  custom header makes the browser send a preflight `OPTIONS` first.
  The cure is on the server. [S46102]
- URL: build query strings with `new URL()` and `URLSearchParams`, not
  string joins; they encode for you. Keep filter and page state in the
  query string so a link restores the view. [judgment]
- History: `history.pushState` changes the address without a reload,
  `replaceState` swaps the current entry, and `popstate` fires on back
  and forward; restore the view from the URL there. [S46103]
- Trap: `pushState` on every keystroke fills the back button. Push on
  a committed change; replace while typing. [judgment]

## IntersectionObserver

- Rule: for "when it scrolls into view" (lazy widgets, reveal,
  counters, analytics) use `IntersectionObserver`, never a scroll
  listener that reads layout. It fires when visibility crosses a
  threshold; the default is 0. [S46104]
- Set `rootMargin` to start early (a positive margin loads a widget
  before it is seen) and call `unobserve` after a one-shot reveal so
  the callback stops. [S46104]
- Trap: observing hundreds of nodes and never disconnecting. Call
  `disconnect()` on route change.
- Reduced motion still applies: the reveal shows the end state.

## Client data cache

- Rule: a library that caches server data (TanStack Query) removes
  hand-made loading flags, duplicate calls and stale screens; do not
  copy API data into a global store. [judgment]
- Defaults to know (TanStack Query v5): cached data is stale at once,
  so it refetches on mount, window focus and reconnect; inactive data
  is dropped after 5 minutes (`gcTime`); failures retry 3 times with
  back-off. [S11209]
- Set `staleTime` per data kind: a catalogue 2 to 10 minutes, a price
  or stock figure seconds, `'static'` for boot-time flags; `Infinity`
  keeps manual invalidation working, `'static'` does not. [S11209]
- Trap: a key without every input (`['items']` for a filtered list)
  shows the wrong list; put all inputs in the key.
- Trap: client fetching for content a crawler must read; render it on
  the server or at build time instead.

## Components and state

- One responsibility per component or module: if its name needs
  "and", split it. Its inputs are explicit (props or arguments with
  named types); it reads no hidden global, DOM id or parent's state.
  [judgment]
- Avoid coupling: a component never reaches into another's markup or
  store; they meet through props, events or one small shared module.
  [judgment]
- Abstract only when behaviour and meaning are shared, not when two
  things merely look alike. Copy twice, abstract on the third use.
  Two buttons that look the same but mean "buy" and "delete" stay
  two components. [judgment]
- Testable in isolation: it renders from props alone, with the
  network and time passed in or stubbed.
- State: keep it local to the component that uses it; lift it to the
  nearest common parent only when two siblings need it; use a shared
  store only for app-wide facts (session, cart, language). [judgment]
- Server state (data that lives on a server: lists, prices, stock) is
  not UI state (open menu, selected tab, input text). Server state
  goes in the query cache above; UI state stays in the component.
  Never copy one into the other. [judgment]
- Derive, do not store: a count, a total or a filtered list is
  computed from the source, not held as a second copy that can drift.
  [judgment]
- Listeners: attach once on a parent (delegation) for lists, and
  remove them with an `AbortController` signal when a widget is
  torn down, or a long page leaks memory. [judgment]
- A failed image or media file falls back to a reserved box and a
  text alternative, never a collapsed gap. Upload rules live in
  [file upload](../f4/file-upload.md).

## Choosing

- Static page, one small API call: plain `fetch` in a module. Not the near
  one: a cache library adds weight.
- Dashboard or booking list, many calls: TanStack Query. Not the near one:
  hand-made state drifts.
- Content for search: server or build render. Not the near one: client fetch
  hides it.
- Heavy widget below the fold: `import()` on view. Not the near one: static
  import loads it first.
- Form post: `fetch` plus `ok` check. Not the near one: a cache gives nothing.

## Quality gate

- Entry script is a module; heavy parts use `import()`.
- Every fetch checks `ok`, has an error state and cancels stale calls.
- Cache keys hold all inputs; `staleTime` set per data kind.
