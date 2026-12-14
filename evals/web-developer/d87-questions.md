# Settings questions (D87): web-developer

Keys are in the named file. Read 2026-12-14.

### Q1 [Expert]
A client's site must show a screen-reader pass for a UAE audience. Which
reader do you test first, and what does the 2026 survey say about the
region?

Expected: NVDA with Chrome first. WebAIM survey 11 puts NVDA ahead of
  JAWS in Africa and the Middle East (83.0 to 13.6 percent), from a
  small regional sample; JAWS leads worldwide at 55.0 percent.

File: library/j10/screen-reader-tests.md

### Q2 [Expert]
Which two reporting settings does MDN say to send with a CSP today?

Expected: A `Reporting-Endpoints` header named in `report-to`, and the
  deprecated `report-uri` as well until report-to is universal.

File: library/j10/csp-and-hardening.md

### Q3 [Selection]
A client blog wants three products to buy. Buy Button, Storefront API
or Hydrogen?

Expected: Buy Button: in all plans, built for a non-Shopify blog.
  Storefront API or Hydrogen suit a branded storefront, not three
  products on a blog.

File: playbooks/integrations.md

### Q4 [Expert]
A new TypeScript 6 or 7 project cannot find Node globals. Why?

Expected: `types` defaults to `[]` from 6.0; list `"types": ["node"]`.

File: library/f4/typescript-for-sites.md

### Q5 [Selection]
An anchor-positioned menu must work on all visitors' phones. What do
you ship?

Expected: Baseline newly available since 8 December 2026 (Chrome 157,
  Firefox 162, Safari 27), so older phones lack it: ship a
  `@supports not (position-area: top)` fallback.

File: library/f4/modern-css.md

### Q6
A new block needs `apiVersion`. Which, and why?

Expected: 3; it must work in the iframed editor, which WordPress 7.1
  uses always.

File: library/f4/wordpress-theme-code.md
