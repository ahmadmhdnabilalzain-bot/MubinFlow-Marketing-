# SEO for a B2B software or SaaS site in the UAE

Verified: 2026-12-16. Read when the order is a website for a software
firm selling to companies: few searches, long cycle, a demo as the goal.
It sits on [keyword research](../playbooks/keyword-research.md), [site
architecture](architecture-linking.md), [structured data as an entity
graph](structured-data-entity-graph.md) and [GEO and AEO](
geo-aeo-strategy.md); it adds what is particular to software. The firm
below is invented.

## The page set

Plan one page per intent, in both languages (see [multilingual SEO](
../playbooks/multilingual-seo.md)):

- **Home**: who it is for, the category, the proof, the demo action.
- **Product or feature pages**: one per job the software does for the
  buyer, named in the buyer's words, not the build's.
- **Solution pages**: by sector and by firm size (for example, small
  trading firms, clinics), each with the same product but its own
  problem, steps and proof.
- **Integration pages**: one per tool the product really connects to
  today, with how it works and what it needs. A page for an integration
  that does not exist is a false claim. Mass-produced pairs follow
  [programmatic SEO guardrails](programmatic-seo-guardrails.md).
- **Pricing**: what is included, what changes the price, how to get a
  quote. Whether prices are public is the client owner's decision.
- **Comparison and alternative pages**: see below.
- **Resources**: guides, a glossary, templates: topics where a buyer
  searches before they know a vendor ([topic clusters](clusters-eeat.md)).
- **Help or documentation**: indexable, one topic per page; versioned
  pages point their canonical at the current version.
- **Customers**: only stories the client has approved, with their
  facts. No client name or figure goes in a pack; in a real build they
  come from the client's written approval.
- **Security and data page**: what the client really does, written with
  their technical owner; no certification or compliance claim without
  the client's written evidence.
- **Contact and demo**: one URL each, linked from every template.

## Keywords, with small numbers

- Volume is small. Do not filter by it; cluster by intent and judge a
  page by whether it brings a qualified demo ([keyword research](
  ../playbooks/keyword-research.md)).
- Order of work: bottom of funnel first (the problem plus the category,
  the alternatives, the integrations), then the guides that feed them.
- Arabic: buyers search in Arabic and English, and mix them. Research
  both with the Arabic data route and the attested-usage step in
  [Arabic and English search craft](arabic-english-search-craft.md);
  the Arabic editor confirms software terms (one product category may
  be searched with more than one Arabic word). Example brief
  (fictional): for a small-firm accounting program, test the Arabic
  forms of "accounting software" and "program" against the attested
  usage before the page is named.
- One primary query per page. Titles and `h1` say the category and the
  buyer's job, then the brand.

## Comparison and alternative pages

- They draw buyers who are choosing. Write them factually: what each
  option does, who it fits, and where the client's product is not the
  best fit. A page that only praises does not rank or convert.
- Every claim about a competitor comes from that vendor's public page,
  quoted by date, re-checked each quarter (the cro-specialist's claims
  cross-check).
- Naming other companies has legal and brand risk: the client signs the
  page; the agent never decides alone. [judgment]

## Structured data that is true

- `Organization` (name, logo, `sameAs` links to real profiles, contact)
  belongs on the home page or a single page about the firm; it need not
  be on every page. [S38927]
- `SoftwareApplication` is eligible for Google's rich result only with a
  name, `offers.price` and a rating or a review of the app. [S38926]
- So: no ratings the firm cannot show; the pack's rule is never to
  invent a number. If reviews exist on a third-party site, link to them
  with `sameAs`; add the markup only when the visible page carries real
  reviews. [S38926] [judgment]
- Add `BreadcrumbList`, `WebSite` and the entity links from the [entity
  graph](structured-data-entity-graph.md). Validate, deploy a few pages,
  inspect them, then roll out. [S38926]
- Structured data is not required for generative AI search, and there is
  no special markup for it. [S38928]

## AI search for a software firm

- Google AI features need a page that is indexed and eligible for a
  snippet; Google needs no special markup. [S38928] We still make
  `llms.txt` and `llms-full.txt` (4tc).
- A `nosnippet` or very low `max-snippet` rule takes a page out of that
  display; apply them to a page only on purpose. `data-nosnippet` hides
  parts. [S38928][S38929]
- OpenAI separates its crawlers: OAI-SearchBot surfaces sites in ChatGPT
  search; GPTBot is for model training; ChatGPT-User fetches on a user's
  request. Allow or block each by decision of the client, logged. [S38930]
- Software buyers also ask assistants for alternatives. The sources
  those answers use are reviews, directories, partner pages and the
  vendor's own docs; plan the third-party work in [GEO and AEO](
  geo-aeo-strategy.md).

## Measuring

- Report non-brand impressions and clicks by page type and language
  from Search Console, then demos requested, held and accepted by
  landing page, joined by an enquiry id from the CRM
  ([revenue attribution](../playbooks/revenue-attribution-forecast.md)).
- The cycle is weeks. Report leading signals first (non-brand clicks to
  product, solution and comparison pages; demo requests) and the late
  ones (accepted, won) with their lag stated.
- Never promise a ranking or a number of demos.

## Example (invented)

Raqam Books, accounting software for small trading firms in Dubai.
Intent clusters: "accounting software for small business" (product),
"switch from spreadsheets" (solution), two integrations it supports
today (integration pages), "alternatives to" two named tools
(comparison, client-signed). Eight English pages and the same eight in
Arabic at launch; docs added in month two; `Organization` on the home
page; no `SoftwareApplication` markup until real reviews are shown on
the page. Plan reads: non-brand clicks to the eight pages and demos
held, monthly, with a 60-day lag note.
