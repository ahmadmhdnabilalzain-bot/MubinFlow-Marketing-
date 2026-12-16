# Search assessment (`assessment-search`)

- Client: a Dubai dental clinic (public site; not named)
- Version: v1, 2026-12-16
- Author: `seo-specialist`
- Status: draft
- Built from: `client-brief` v1
- Sign-off: `performance-lead`, not yet signed

## Looked at
- Robots file; clinic.example/robots.txt; read; 2026-12-16
- Sitemap; clinic.example/sitemap.xml; read; 2026-12-16
- Home page head, headings, markup; clinic.example/; read; 2026-12-16
- Home page services and question headings; clinic.example/; read;
  2026-12-16
- Blog post on Invisalign cost; clinic.example, the address that holds
  "how-much-does-invisalign-cost-in-dubai"; read; 2026-12-16

All five were read logged out from the build container, with no UAE
exit. No results page, phone view or assistant was looked at.

## Coverage

- home: read 1 of 1
- blog post: read 1 of 20 (the sitemap lists 20 of its 30 addresses)
- service: not read; the number of service pages is not read
- about, contact, legal, other: not read

## Findings
- F1 (observed, high): The home page has two H1 headings, both the sale
  line "Winter Smile Sale, Enjoy 50% off Invisalign!". Evidence: Two H1,
  12 H2 and 14 H3 on the home page; row 3.
- F2 (observed, high): The home page says "Most insurance plans cover
  our Invisalign services" and "Covered by many insurance plans" with no
  source or condition, and carries a 50% sale claim. Evidence: Both
  texts on the home page; row 4. A compliance matter for the client's
  clinician and the compliance pack to judge; no legal conclusion here.
- F3 (observed, medium): Three questions on the home page are H3
  headings with no answer text found in the page source. Evidence: "How
  much does Invisalign cost in Dubai?", "Is Invisalign covered by
  insurance in the UAE?", "What is the normal cost of Invisalign?"; row
  4.
- F4 (observed, medium): The cost post puts its price table after two
  introduction paragraphs and the third heading, and shows no date of
  last check and no named dentist or reviewer. Evidence: Table is real
  HTML; price ranges by plan name; row 5.
- F5 (inferred, medium): Several blog pages look to share one intent,
  cost and Invisalign against braces, so they may compete. Evidence:
  Seven addresses on those two topics in the sitemap, 15 of 20 posts
  carry "invisalign"; content of the others not read; row 2.
- F6 (observed, medium): The site is English only: no Arabic page, no
  language switcher, no hreflang. Evidence: `html lang="en"`, 0 of 30
  sitemap addresses hold /ar; rows 2, 3 and 5.
- F7 (observed, low): The home title is the brand plus a general term,
  while the description speaks only of Invisalign. Evidence: Title "the
  clinic: Cosmetic Dentistry"; row 3.
- F8 (observed, low): The sitemap carries no `lastmod` dates. Evidence:
  30 addresses, none dated; row 2.
- F9 (observed, low): The robots file allows all crawlers and names no
  assistant crawler. Evidence: `User-agent: *`, `Allow: /`, one Sitemap
  line; row 1. It is a fact, not a fault.
- F10 (inferred, medium): The first phone screen of the home page may
  lean on a photograph, a rating and a logo strip, with a heavy page.
  Evidence: Page text shows them; 655 KB of HTML fetched in about 0.3 s,
  one fetch from the container, not a visitor's load; visual site
  builder; the phone view was not seen; row 3.

## Strands
- SEO: Checked: robots file, sitemap, the home head and headings, and
  one blog post. Showed: two identical H1, a brand plus general title,
  an English-only site and overlapping Invisalign posts; results pages
  not read. Findings: F1, F5, F6, F7, F8. Report line: non-brand clicks
  and indexed pages, from Search Console once verified.
- GEO: Checked: whether the robots file blocks assistants' crawlers, and
  the clinic's facts on its own pages. Showed: no block and no named
  rule; the insurance and sale lines are unsourced, so an assistant
  could repeat them; no assistant was asked, not read. Findings: F2, F9.
  Report line: prompt set run in English, mention and accuracy as
  ranges, once agreed.
- AEO: Checked: whether pages open with a short answer under a question
  heading. Showed: home questions have no answer text in the source; the
  cost post answers after the third heading; no FAQ markup; no results
  page read. Findings: F3, F4. Report line: pages with a direct answer
  block, and snippet wins from Search Console.
- AIO: Checked: nothing on a results page. Showed: not read; no UAE
  location or search access. Eligibility facts only: the pages return
  200 and allow a preview image. Findings: none. Report line: Search
  Console generative AI impressions and clicks, once verified.
- SXO: Checked: the home and the cost post, from page text, not on a
  phone. Showed: a first screen of photograph, rating and logo strip,
  a sale line in two H1, a price table below the introduction and no
  date of last check; phone view not read. Findings: F1, F4, F10.
  Report line: booked consultations from organic visits, once call
  tracking is set up.

## Opportunities
- O1: Hand the insurance coverage lines and the sale line to the
  clinician and the compliance pack; keep or reword them only on their
  word, with a source and a condition. Because: F2. Effect: The page
  makes no claim the clinic cannot support. Effort: small. Needs: The
  clinician's decision and the compliance pack's reading. Can start:
  needs-client.
- O2: Give each question on the home page a short answer under its
  heading, or move it to the page that answers it. Because: F3, F4.
  Effect: A reader and an answer engine can find a plain answer near the
  question. Effort: small. Needs: Clinician checks every answer. Can
  start: needs-client.
- O3: Put the price answer first in the cost post, with a date of last
  check and a named reviewer. Because: F4. Effect: The searcher sees the
  answer and who stands behind it. Effort: small. Needs: The clinician's
  name and approval. Can start: needs-client.
- O4: Keep one H1 on the home page; write a title that says what the
  clinic does and where. Because: F1, F7. Effect: The listing and the
  page say the same thing. Effort: small. Needs: Edit access to the
  site. Can start: after-connection.
- O5: Map the Invisalign posts by intent, then merge or redirect the
  ones that repeat another. Because: F5, F8. Effect: One page per
  question, with the links in one place. Effort: medium. Needs: A read
  of all 20 posts and Search Console. Can start: after-connection.
- O6: Plan Arabic pages written by a person for the services patients
  ask about. Because: F6. Effect: Arabic readers can find the clinic in
  their own language. Effort: large. Needs: The client's choice of
  services and a native writer. Can start: needs-client.

## Not assessed
- Results pages, answer boxes, generated answers. Why: No UAE location,
  no search access. Would let it be: A UAE look at the head terms.
- Search Console data: queries, clicks, indexing, manual actions. Why:
  No access. Would let it be: A verified property.
- Real-user speed. Why: One container fetch is not a visitor's load.
  Would let it be: The field report from Search Console.
- Links to the site. Why: No link export. Would let it be: A link
  report with access.
- Crawl depth and orphan pages beyond the pages read. Why: Only the
  home and one post were read. Would let it be: A full crawl.
- Rankings by term and market. Why: No rank source. Would let it be: A
  rank source set up for the client.
- Any assistant's answer about the clinic. Why: None was asked. Would
  let it be: An agreed prompt set run from the UAE.
- The phone view of any page. Why: Not seen. Would let it be: A phone
  look at the home page and a service page.
- The profile on maps and its reviews. Why: Not read. Would let it be:
  A read of the profile.
- Service, about and contact pages, and 19 of 20 posts. Why: Not read.
  Would let it be: A site survey; until then this stays a draft.
- The Arabic market. Why: No Arabic pages or research. Would let it be:
  Native Arabic search research.

## Do not
- Adding FAQ markup to chase an answer box. Why: FAQ rich results
  stopped appearing in 2026; a real FAQ is for readers.
- A new page for every follow-up question. Why: Thin pages on one
  topic compete with each other.
- Machine-translated Arabic. Why: Arabic is written, not translated.
- Repeating the insurance or sale lines in titles or new pages first.
  Why: They wait for the clinician and the compliance pack.
- Any line that promises a rank, a citation or a place in an answer.
  Why: None can be promised.

## Top three
- O1, O2, O4

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Clinician reads insurance and sale lines | Client's clinician | - |
| Compliance pack reads the same lines | `compliance` pack | - |
| Read the rest of the site, then sign | `seo-specialist` | 2026-12-18 |
| Verify Search Console | Client's site owner | - |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `account-manager` | Read O1 to O6 into `agency-recommendation` | 2026-12-18 |
| `marketing-strategist` | Read it into the win plan | 2026-12-18 |
