# Edge and caching rules for SEO

Use when a site sits behind a CDN or edge workers, when a developer
proposes redirects or header changes at the edge, when Google sees stale
pages, or when language or country is chosen from request headers.

Verified: 2026-12-14. Header checks run with `curl -I` (see "Run").

Decision rule: cache what is the same for everyone, vary only on what
changes the page, and make the edge return what Googlebot would get
without it.

Map: Google and caching from "What Google reads"; headers from "Headers";
edge jobs from "Edge jobs"; risks from "Risks"; choice from "Choosing".

## What Google reads

- Google's crawlers support heuristic HTTP caching through `ETag` with
  `If-None-Match`, and `Last-Modified` with `If-Modified-Since`. [S9508]
- If both are present, the `ETag` is used; Google recommends `ETag`
  because it has no date-format problems. [S9508]
- Other caching directives are not supported by Google's crawlers.
  [S9508] Set `Cache-Control` for browsers and the CDN; do not expect it
  to steer crawling.
- A `304 Not Modified` saves crawl effort, so an unchanged page should
  answer 304 to a conditional request [judgment].

## Headers

From MDN [S9511]:

- `Cache-Control: no-store` stores nothing anywhere; use for private
  pages. Do not use the old kitchen-sink combinations.
- Without `Cache-Control`, caches may store by heuristic; set it
  explicitly.
- `Vary: Accept-Language` makes a cache keep a copy per language; varying
  on a header with many values (cookies, full `User-Agent`) kills reuse.
- Starting point [judgment]: HTML `max-age=0` or a short `s-maxage` with
  validation (`ETag`); fingerprinted assets one year, immutable.

## Edge jobs

| Job | Fits | Care |
|---|---|---|
| Redirect rules | thousands of simple 301s | test chains and loops |
| Header changes | `X-Robots-Tag`, caching | one place, documented |
| HTML rewrites | add a tag the CMS cannot | same HTML for bot and user |
| Language or country routing | only with a visible choice | see below |
| Bot-specific content | never | cloaking risk |

- Locale routing from `Accept-Language` or IP: Google may crawl from
  locations that do not match your rule, so every language URL must also
  be reachable without a redirect. Test method:
  [locale redirects](../../frameworks/locale-redirect-testing.md).
- hreflang pairs stay in the page or sitemap
  ([hreflang](../../playbooks/hreflang-pairs.md)).

## Risks

- Cache serving an old page after a content or redirect change: purge on
  publish, then confirm with the live URL test. [S9517]
- A worker error returning 200 with an error body: soft 404.
- The edge blocks a crawler by a bot rule: check logs and the robots
  rules ([robots](../../frameworks/crawl-render-index.md), [S9516]).
- Rules nobody owns: keep a rule list with owner, date and test URL.

## Run

You have no shell: ask the web-developer to run these.

```
curl -sI https://example.com/ | head -20
curl -sI -H 'If-None-Match: "<etag>"' https://example.com/
```

Read `cache-control`, `etag`, `last-modified`, `vary`, `x-robots-tag` and
the status. The second call should give 304 if validation works.

Own run on 2026-12-14: `curl -sI` on a Google documentation page returned
`last-modified`, `vary: Accept, Cookie` and `cache-control: no-cache,
must-revalidate`: a page that is cached but always revalidated, and no
`etag` was shown. This shows how to read the headers; it is not advice
for any client.

Trap: an edge rule that adds `noindex` to every response during a test
and is never removed.

## Choosing

- Edge redirects: fit large redirect maps and a CMS that cannot do them;
  do not fit a few redirects the CMS handles.
- Origin rules (server config): fit small, stable sites with server
  access; do not fit a locked SaaS platform.
- Edge HTML injection: fits a platform that cannot edit the head; does
  not fit anything that changes content for bots only.
- Long HTML caching: fits static brochure sites; does not fit stock
  or price pages that change hourly.
