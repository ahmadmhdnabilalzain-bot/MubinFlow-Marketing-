# Playbook: the SEO brief for a new website order

Verified: 2026-12-16. Trigger: a client orders a new site (or a rebuilt
one) that will serve English and Arabic, and the team is at the brief or
sitemap stage. Inputs: `client-brief`, the business read, the order's
page list. Outputs: a `keyword-map`, a URL and template plan, and a
`seo-change-set` for the web-developer, all before design is final.
For a site that replaces a live one, start with [migration protection](
migration-protection.md) as well. The order of work across all roles is
in [website order](../../industry-playbooks/website-order.md).

## 1. Join before design is final

Late SEO means rework: titles that do not fit, a scene with no text, one
URL for five services. Ask to see the sitemap and the first-screen idea
before any page is designed, and say what search needs from each.

## 2. Page and keyword plan

- Build the `keyword-map` with [keyword research](keyword-research.md),
  Arabic and English as separate clusters ([multilingual SEO](
  multilingual-seo.md)). One primary intent per page.
- Every page that should earn search traffic is in the sitemap plan with
  its template, its primary query and its owner.
- A client that sells to companies follows [B2B software site SEO](
  ../frameworks/b2b-software-site-seo.md); a premium 3D or scroll-driven
  design also follows [SEO for 3D and scroll sites](
  ../frameworks/seo-for-3d-and-scroll-sites.md).

## 3. URL plan, each chosen language (5bf)

- One URL per language version, and each version names the others with
  hreflang that points back; `x-default` goes on a selector or fallback
  page; when the bare URL is simply the English page, follow [hreflang
  pairs](hreflang-pairs.md) and record the choice.
  Alternate URLs are fully qualified. [S38931]
- Google recommends separate URLs per language over cookies or browser
  settings, advises against automatic redirects by presumed language,
  and does not use IP location to adapt content. [S38932]
- Default for a UAE business: one domain, `/en/` and `/ar/`
  subdirectories ([multilingual SEO](multilingual-seo.md)); English at
  the root with `/ar/` is as sound, one rule recorded; a country
  domain or subdomain is a client decision with its costs written down.
- Slugs in the page's language; Arabic slugs are allowed, in UTF-8 and
  escaped in links. [S38932]
- The bare domain serves the default language page; a visible prompt
  may suggest the other language. The web-developer's rules are in its
  locale routing file; the tests are in [language and location redirects](
  ../frameworks/locale-redirect-testing.md).
- Page language is read from visible text, so each page uses one
  language in content and navigation. [S38932]

## 4. Templates per page type

For each page type (home, service or product, solution, integration,
article, contact) write, in each language the order chose (5bf):

- title and description patterns with the primary query and brand,
  within display limits ([titles and media](../frameworks/titles-media.md));
- one `h1` and the heading outline; alt text rule;
- canonical and robots defaults;
- structured data set ([entity graph](
  ../frameworks/structured-data-entity-graph.md)): `Organization` on the
  home or about page, `BreadcrumbList` below it, nothing the page does
  not show. [S38927]
- internal link rules ([architecture and linking](
  ../frameworks/architecture-linking.md)).

Website Arabic is formal Modern Standard unless the client asks for a
dialect (4rh, 4um, 5bf): Gulf and Latin-letter forms are otherwise
research inputs, and the Arabic editor decides what enters a page.

The Arabic text is written by the Arabic writer with the Arabic editor's
attested-usage check; you supply queries and constraints, not Arabic copy.

## 5. Indexing plan

- Sitemap per language set with alternates, lists only canonical 200
  pages; robots rules written; staging blocked and the block listed as a
  launch item to remove.
- Search Console property verified for the live host before launch;
  Bing Webmaster Tools too ([speed, schema, Bing](speed-schema-bing-tools.md)).
- AI crawlers: decide per bot with the client and write it in the file:
  search (OAI-SearchBot), training (GPTBot), user fetch (ChatGPT-User).
  [S38930]
- Snippet controls only on purpose: a page with `nosnippet` is out of
  Google's AI features. [S38928]

## 6. Performance and rendering asks

- Name the LCP element per template with the web-developer; text and
  links are in the HTML, not drawn in a scene ([SEO for 3D and scroll
  sites](../frameworks/seo-for-3d-and-scroll-sites.md)).
- Field Core Web Vitals report after launch, by device and language
  ([Core Web Vitals](../frameworks/core-web-vitals.md)).

## 7. Launch gates and the first month

- Run [change-set review](../checklists/change-set-review.md) on staging
  and again on production within an hour of launch: robots, canonical,
  hreflang pairs, sitemap, titles, redirects, structured data.
- Day 1: the client's team submits sitemaps and inspects the home page,
  one product page and one Arabic page with URL Inspection.
- With an SEO order only (we keep no watch on a delivered site, 4qt):
  week 1 coverage, errors and sitemap read; day 30 queries, pages,
  language split and enquiries ([first 90 days](first-90-days.md)).

## 8. Owner decisions

Domain or subdomain structure, public pricing, and any claim,
certification or customer name are the client's or owner's calls. Bring a
recommendation. A comparison page names categories, never another company
(4yb, 4zf).

Done when: keyword map, URL plan, templates, indexing plan and launch
gates exist in each chosen language, and the web-developer has the
`seo-change-set` before the build starts.
