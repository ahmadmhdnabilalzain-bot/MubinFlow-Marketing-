# PWAs, service workers and offline

Verified: 2026-12-13 (MDN, Workbox, Cloudflare pages read; a service
worker run here in Chromium).
Re-read 2026-12-14: MDN installability, service worker, manifest,
Workbox and Cloudflare pages [S20603][S20604][S20606][S20607].

Use when: a client asks for "an app" without the app stores, an installable
site, offline pages, or faster repeat visits; or a service worker is already
causing stale pages. Not for: native app builds, push campaign strategy, or CDN
cache rules for ordinary pages (see
[server-side and dedup](../../frameworks/server-side-and-dedup.md)).

Map: whether from "Does this need a PWA"; the manifest from "Manifest";
the worker from "Service worker lifecycle"; caching from "Strategies";
safety from "Update and escape hatches"; the choice from "Choosing".

## Does this need a PWA

- Rule: a PWA is a normal site plus a web app manifest and a service
  worker; it needs HTTPS, because service workers run only on secure
  origins; `localhost` and `127.0.0.1` count for testing. [S5464]
  [S20604]
- Fits: repeat-use tools (a booking page, a loyalty card, a menu used
  at tables), field staff with poor signal, a catalogue browsed
  offline. Misfit: a brochure site visited once; a service worker adds
  risk and no gain. [judgment]
- UAE note: visitors have fast networks, so offline is rarely the
  reason. The reasons are install to the home screen, instant repeat
  loads and resilience in basements, malls and lifts. Say which one
  the client wants before building. [judgment]
- Trap: promising push notifications everywhere. Support differs by
  platform and needs permission; ask for it after value, never on
  load.

## Manifest

- Rule: the web app manifest is a JSON file linked from the page; it
  gives the name, icons, start URL and display mode (`display`,
  `display_override`) that decide how the installed app looks. [S5465]
- Installable in Chrome, Edge and Samsung Internet needs `name` or
  `short_name`, an `icons` list holding a 192 px and a 512 px icon,
  `start_url`, `display` or `display_override`, and
  `prefer_related_applications` false or absent. MDN recommends an
  `id` as well, so the app identity survives a `start_url` change.
  [S20604][S20605]
- On Android only, `description` and `screenshots` show in the install
  prompt. [S20604]
- Starting point: `name`, `short_name`, `start_url` with a tracking
  parameter you can filter, `scope`, `display: "standalone"`,
  `theme_color`, `background_color`, icons at 192 and 512 px plus a
  maskable icon, and `lang` and `dir` for Arabic. [judgment]
- Trap: a `start_url` that redirects or needs a login; the installed
  app opens to an error.
- Trap: icons without a safe zone get cropped on Android.

## Service worker lifecycle

- Rule: registration downloads the worker; `install` fires once per
  version (cache the shell here); `activate` fires when the old worker
  is gone (clean old caches here); `fetch` intercepts requests inside
  the worker's scope. A new worker waits until old tabs close unless
  you take control on purpose (`skipWaiting()`). A first-time worker
  does not control the page that registered it until a reload.
  [S5464][S20603]
- Scope is the path of the worker file by default; place it at the
  site root to control the whole site.
- Ran here: in Chromium on `localhost` (a secure context) a worker
  installed, cached `/` and `/app.js`, and after the server stopped
  the page still loaded from cache (the offline text was served by the
  worker).
- Trap: a worker that caches itself. Serve the worker file with
  `Cache-Control: no-cache` so updates are found. [judgment]
- Trap: `skipWaiting` plus `clients.claim` can swap code under an open
  page and break a form half-filled. Prompt the user to refresh.

## Strategies

- Rule: pick a strategy per request type, not one for all. Workbox
  documents the standard set: cache only, network only, cache first
  falling back to network, network first falling back to cache, and
  stale-while-revalidate. [S5466][S20606]
- Starting point: static assets with hashed names: cache first.
  HTML pages: network first with a short timeout, offline page as
  fallback. API reads that tolerate age (a menu): stale while
  revalidate. Prices, stock, cart, login and payment: network only.
  [judgment]
- Offline page: a small, branded `offline.html` cached at install,
  in each chosen language.
- Budget storage: caches are limited by the browser; keep the shell
  under a few MB and delete old versions on activate.
- Trap: caching a payment or account response; a shared phone then
  shows the last person's data.
- Trap: caching 404 or error responses as if good. Cache only
  `response.ok`.
- Trap: a CDN also caches. Cloudflare caches by file extension,
  not MIME type, and not HTML or JSON by default (read 2026-12-14);
  an Edge Cache TTL rule overrides origin headers; a worker and a
  CDN together can
  serve a page stale twice. Write which layer owns freshness.
  [S5467][S20607]

## Update and escape hatches

- Version the cache names (`shell-v7`), delete others on activate.
- Ship a kill switch: a worker version that unregisters itself and
  clears caches, ready before launch. A broken worker can lock a site
  into an old version until it is replaced. [judgment]
- Monitor: record the worker version in an analytics event, so the
  site owner can see old versions leave after a release (4rz).
- Test: Application panel in Chrome DevTools, throttle to offline, and
  a Playwright test that toggles `context.setOffline(true)`.

## Choosing

- No service worker: fits most marketing sites. The default.
- Manifest only (installable, no offline): fits a client who wants a
  home-screen icon; low risk.
- Workbox with precached shell and network first for pages: fits a
  menu, booking or loyalty app used repeatedly.
- Full offline with background sync: fits field staff forms. Misfit:
  anything needing live prices.
- A native app: fits deep device features and store presence. Misfit:
  a budget that a PWA meets.

## Quality gate

Done when the site is HTTPS; the manifest installs on Android Chrome
and iPhone (Add to Home Screen); each route type has a named strategy;
account, cart and payment routes are network only; the offline page
exists in each chosen language; the worker file is not cached; and a kill
switch has been tested.
