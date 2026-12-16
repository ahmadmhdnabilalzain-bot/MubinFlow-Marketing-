# Facts read from a public Dubai dental clinic site (read 2026-12-16)

Read with `node tools/web.mjs read` and `curl` from the build container,
logged out, no UAE exit. The business is described, not named; its
address is written `clinic.example`. Each line is one fact seen.

## Files and size
- robots.txt: status 200; `User-agent: *`, `Allow: /`, one `Sitemap:` line.
  No rule for any named assistant crawler.
- sitemap.xml: status 200; 30 addresses; 20 are blog posts,
  15 of those have "invisalign" in the address; 0 addresses hold /ar.
  No `lastmod` dates in the sitemap.
- Home page: status 200, 655 KB of HTML, fetched in about 0.3 s
  (one fetch from the container, not a visitor's load).
- Blog post on Invisalign cost: status 200, 283 KB, about 0.4 s.

## Home page head
- Title: "the clinic: Cosmetic Dentistry" (brand plus a general term).
- Description: "Straighten your smile with expert Invisalign treatment in
  Dubai. We offer advanced dental care with personalized aligner plans..."
- Canonical: the home page itself. `html lang="en"`. No hreflang. Viewport
  meta present. Robots meta: max-image-preview:large.
- Structured data on the home page: Dentist, PostalAddress,
  OpeningHoursSpecification. No FAQPage markup.
- Headings: two H1 elements, both the text "Winter Smile Sale, Enjoy 50% off
  Invisalign!"; 12 H2; 14 H3.
- The home page lists services (Checkup, Invisalign and Clear Aligners,
  Whitening, Veneers, Implant, Crown) and shows questions as H3 headings
  with no answer text found in the page source: "How much does Invisalign
  cost in Dubai?", "Is Invisalign covered by insurance in the UAE?", "What
  is the normal cost of Invisalign?". Elsewhere on the page the text says
  "Most insurance plans cover our Invisalign services" and "Covered by many
  insurance plans", with no source or condition.
- Page is built with a visual site builder; much of the first screen is a
  photograph, a rating "4,9", and a partner logo strip.

## Invisalign cost post
- Title: "How Much Does Invisalign Cost in Dubai? - the clinic".
- One H1, 10 H2, 23 H3. Canonical to itself. Structured data: BreadcrumbList,
  BlogPosting, Organization, WebPage.
- The post opens with two paragraphs of introduction ("Your smile is one of
  the most valuable assets you have") before the price answer; the price
  table (plans from AED 7,000 to 26,000, "2026") comes after the third
  heading. The table is real HTML.
- Prices are shown as ranges with plan names; no date of last check shown
  on the page; no named dentist or reviewer on the page.
- Questions appear as headings ("What influences Invisalign cost in
  Dubai?"). Arabic version: none found.

## Pages overlapping on one topic
- Blog addresses include "how-much-does-invisalign-cost-in-dubai",
  "invisalign-dubai-cost-process-benefits-explained",
  "invisalign-vs-braces-in-dubai-which-is-right-for-you",
  "invisalign-vs-braces-dubai", "invisalign-vs-traditional-braces-in-dubai-
  prices-pros-cons", "invisalign-dubai-demand", "invisalign-benefits".
  Several look to share one intent (cost; Invisalign against braces).

## Language
- English only. No Arabic page, no language switcher, no hreflang.

## Not read
- Search results pages (no UAE location, no search access), Search Console,
  field speed data, any assistant or generated answer, the profile on maps.
