# Edge caching and cache headers

Verified: 2026-12-14 (MDN and Cloudflare documentation read; headers
served and read here). Cloudflare settings re-read the same day, ids
S16113 to S16117.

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
  in the response headers and remove or move it. [S8607]
- Cloudflare caches by file extension, not by MIME type. HTML and JSON
  are not cached by default; `robots.txt` is. The default list covers
  images (AVIF, WEBP, PNG, JPG, SVG), fonts (WOFF, WOFF2, TTF, OTF),
  JS, CSS, PDF and archives. [S16113]
- With no `Cache-Control` or `Expires`, the default edge TTL is 120
  minutes for 200, 206 and 301; 20 minutes for 302 and 303; 3 minutes
  for 404 and 410; other codes are not cached. [S16113]
- Cacheable file size is 512 MB on Free, Pro and Business; a larger
  video goes to a video host or object storage. [S16113]
- Trap: a page rule or cache rule is needed to cache HTML, and a rule
  that caches pages with a cart in them serves one person's basket to
  another. Cache only anonymous routes. [judgment]

## Cache rules

- Rules match on host, path, cookie or header, then set eligibility, the
  edge age, the browser age and the cache key. Free plans have 10
  rules, Pro 25, Business 50, Enterprise 300. [S8608] Page Rules, the
  older tool, allow 3 on Free, 20 on Pro, 50 on Business and 125 on
  Enterprise; they need proxied DNS records and run in priority order,
  so prefer cache rules for new work. [S16115][judgment]
- Edge TTL has three modes: respect the origin header and bypass if
  none, respect it and use the default if none, or ignore the header
  and use a set time; per-status TTLs can be set. Browser TTL is
  bypass, respect origin or override. [S16116]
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
- Verify with the response headers: Cloudflare adds `CF-Cache-Status`
  with HIT, MISS, NONE/UNKNOWN, EXPIRED, STALE, BYPASS, REVALIDATED,
  UPDATING or DYNAMIC. DYNAMIC and BYPASS mean the page was not served
  from cache. `Age` is set only on HIT, STALE and UPDATING. [S16114]
- Purge limits: URL, hostname, tag, prefix and everything are open on
  every plan; the purge API allows 5 requests a minute on Free, 5 a
  second on Pro, 10 on Business and 50 on Enterprise, with up to 100
  operations a request. A deploy script must stay under that. [S16117]

## Images at the edge

- Polish (Pro and above [unverified: plan list]) strips metadata and
  recompresses images from the origin in Cloudflare's cache. Lossless
  keeps pixels unchanged and averages about 21% smaller; lossy changes
  pixels and is smaller still. Trap: lossless never turns a JPEG into
  WebP; only lossy does. [S16117]
- Image transformations on the Free plan: 5,000 unique transformations
  a month; past that, cached ones keep serving and new ones return a
  9422 error, with no charge. A catalogue with more variants than that
  needs the paid plan or pre-sized files. [S16117]

## Ran here

- A local server sent `Cache-Control: public, max-age=31536000,
  immutable` for `/app.9f3a.js` and `no-cache` for `/`; the
  response headers showed both as sent. Not run: Cloudflare itself (needs the
  client's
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
- Cache rules, or Page Rules: cache rules for new work (more rules per
  plan, finer matching); Page Rules only where a client already runs
  them and a move is not in scope. [S8608][S16115]
- Polish, or resize at build time: build-time sizing when we control
  the pipeline; Polish when the origin is a CMS that uploads large
  originals and nobody will resize them. [judgment]

## Quality gate

- Every response class has a stated `Cache-Control`; a table of route,
  header and expected cache status is in the handover.
- No `Set-Cookie` on a cached public page.
- A logged-in or basket page is bypassed; tested by loading it twice
  in two browsers.
- The purge steps for a content fix and a deploy are written down.
