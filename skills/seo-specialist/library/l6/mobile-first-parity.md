# Mobile-first parity

Use when a site has a separate mobile version, hides content in
accordions or tabs on phones, lazy-loads content, or a redesign changes
the phone layout. Google indexes the mobile version, so the phone page is
the page.

Verified: 2026-12-14.

Decision rule: everything that should rank must be on the phone page as
text, links, images and markup, without a tap needed to fetch it.

Map: parity list from "Parity"; separate sites from "Separate URLs";
tests from "Test"; choice from "Choosing".

## Parity

Google's guidance for sites with dynamic serving or separate URLs; with
responsive design the content and metadata are the same by design.
[S9505]

1. Content: the mobile page has the same primary content as desktop.
   You may fold content into accordions or tabs if it stays the
   equivalent. [S9505]
2. Robots meta: the same on both; a mobile `noindex` can drop the page
   when mobile-first applies. [S9505]
3. Lazy loading: do not lazy-load primary content upon user
   interaction; Google does not swipe, click or type. [S9505]
4. Resources: do not block mobile resource URLs in robots.txt. [S9505]
5. Structured data: the same on both, with URLs that match the version.
   [S9505]
6. Metadata: titles and descriptions the same. [S9505]
7. Images: the same image URLs on both; different URLs cause a
   temporary image traffic loss. [S9505]
8. Video: the same structured data on both. [S9505]
9. hreflang: mobile URLs point to mobile URLs and desktop to desktop.
   [S9505]
10. Arabic pages: right-to-left layout must not hide the primary
    content or move it behind a drawer [judgment].

## Separate URLs

A separate `m.` site doubles every parity risk (canonical pairs,
`Vary`, redirects). Prefer responsive design [judgment]. If it is kept:
annotate both versions and check every point above on the `m.` host.

## Test

The web-developer runs tests 1 to 3 for you; you have `site_look` (mobile
and desktop) for a first look.

1. Fetch the page with a phone user agent and view source: is the main
   text there? (See [DevTools workflow](devtools-rich-results-workflow.md).)
2. URL Inspection, live test, rendered HTML: does it show the text, links
   and markup? [S9517]
3. Crawl once as desktop and once as smartphone and compare word count,
   links, images and structured data per URL ([crawler
   reference](screaming-frog-reference.md)). Any gap is a defect.
4. Search Console: check mobile usability signals in the page experience
   area where available.

Trap: a phone menu that loads its links after a tap; the crawler never
sees them and the pages behind lose their links.

## Choosing

- Responsive design: fits nearly all new builds; does not fit a legacy
  `m.` site you cannot rebuild yet (then fix parity).
- Dynamic serving: fits large legacy platforms; needs `Vary` and
  careful testing; does not fit teams with no server control.
- Separate `m.` URLs: fit only legacy; do not fit new work.
- Accordion or tab folding: fits long pages on small screens; does not
  fit content that loads only on the tap.
