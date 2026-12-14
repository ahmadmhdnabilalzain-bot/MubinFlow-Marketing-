# Edge caching and cache headers

Verified: 2026-12-14 (MDN and Cloudflare documentation read; headers
served and read here).

Use when: a site sits behind a CDN such as Cloudflare, pages are slow
for the first visitor, a change does not show, or a cache rule is
needed. Not for: image and font weight (see [media and fonts](
../../frameworks/media-and-fonts.md)); host choice (see [domains, DNS
and hosting](../../playbooks/domains-dns-hosting.md)).

Map: headers from "Headers that decide"; what the edge caches from
"Edge defaults"; rules from "Cache rules"; stale content from
"Revalidate"; the choice from "Choosing".

## Headers that decide

- Rule: fingerprinted assets (a hash in the file name) get a year and
  `immutable`: `Cache-Control: public, max-age=31536000, immutable`.
  A new build means a new name, so the old copy is never wrong. [S8605]
- Rule: HTML is the page that points to those names, so keep it short
  or validated: `max-age=0, must-revalidate` or `no-cache`, never a
  long age. [S8605][S8606]
- `no-store` forbids storing at all; `no-cache` allows storing but
  forces validation first; `private` keeps it out of shared caches.
  Pages with a login or a basket use `private` or `no-store`. [S8605]
- `s-maxage` sets the age for shared caches such as a CDN; browsers
  ignore it, so a page can live 10 minutes at the edge and 0 in the
  browser. [S8609]
- Trap: `s-maxage` has the semantics of `proxy-revalidate`, so it
  disables `stale-while-revalidate` at a shared cache. [S8609]
- Trap: no `Cache-Control` at all leaves the age to heuristics; the
  result differs by cache. State it on every response. [S8606]

## Edge defaults

- Cloudflare does not cache a response with `private`, `no-store`,
  `no-cache` or `max-age=0`, a `Set-Cookie` header, or a method other
  than GET. It caches when `public` and `max-age` above 0, or a future
  `Expires`; with no header it still caches by file type and status.
  [S8607]
- If `max-age` and `Expires` both exist, `max-age` is used. [S8607]
- Trap: a `Set-Cookie` on every response (a session cookie set by a
  plugin on the home page) turns the cache off for that page. Find it
  with `curl -sI` and remove or move it. [S8607]
- Trap: HTML is not cached by file extension by default; a page rule is
  needed, and a rule that caches pages with a cart in them serves one
  person's basket to another. Cache only anonymous routes. [judgment]

## Cache rules

- Rules match on host, path, cookie or header, then set eligibility, the
  edge age, the browser age and the cache key. Free plans have 10
  rules, Pro 25, Business 50, Enterprise 300. [S8608]
- Starting rules for a marketing site [judgment]:
  1. Static assets path: eligible, edge age one month, browser follows
     origin headers.
  2. Public HTML routes: eligible, edge age of minutes, bypass when a
     login or cart cookie is present.
  3. `/cart`, `/checkout`, `/account`, `/wp-admin`: bypass.
- A custom cache key that includes headers or cookies stops dashboard
  single-file purge from working; purge by tag or prefix instead. [S8608]
- Depart when: the origin already sends correct headers; then do not
  override them, since origin control is the default. [S8607]
- Trap: ignoring the query string in the key to raise hits also merges
  pages that differ by query (a language or a filter).

## Revalidate

- `stale-while-revalidate=N` lets a cache serve a stale copy for N
  seconds while it fetches a fresh one in the background; at the edge
  it is asynchronous, so the first request after expiry gets the stale
  copy. [S8609]
- Purging: purge a URL after a fix; for a deploy, prefer a new file
  name over a global purge, which sends every visitor to the origin at
  once. [judgment]
- Verify with the response headers: Cloudflare adds `cf-cache-status`
  (HIT, MISS, DYNAMIC, BYPASS) [unverified: header name from memory];
  read `Age` and `Cache-Control` too.

## Ran here

- A local server sent `Cache-Control: public, max-age=31536000,
  immutable` for `/app.9f3a.js` and `no-cache` for `/`; `curl -sI`
  showed both as sent. Not run: Cloudflare itself (needs the client's
  account); the rules above are from its documentation.

## Choosing

- Long age plus `immutable` on hashed assets: any build tool that
  fingerprints. Misfit: a file with a fixed name (`logo.png`): use a
  short age or rename it on change.
- Edge cache for public HTML: a mostly static brochure site with
  traffic spikes (a launch). Misfit: a shop or booking site where most
  pages vary by visitor.
- `stale-while-revalidate`: content where seconds of staleness are
  fine (a menu, a blog). Misfit: prices and stock.
- No edge cache for HTML, assets only: a site with carts, logins or
  personal pages. This is the safe start when unsure.

## Quality gate

- Every response class has a stated `Cache-Control`; a table of route,
  header and expected cache status is in the handover.
- No `Set-Cookie` on a cached public page.
- A logged-in or basket page is bypassed; tested by loading it twice
  in two browsers.
- The purge steps for a content fix and a deploy are written down.
