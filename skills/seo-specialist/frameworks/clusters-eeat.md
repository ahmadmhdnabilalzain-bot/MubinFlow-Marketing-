# Framework: topic clusters and trust signals

Verified: 2026-12-14.

Use when: planning content depth around a commercial topic, or judging
whether a site looks trustworthy for its subject. Not for: padding a
site with articles to "build authority".

## Topic clusters

A cluster is one commercial page (the hub) plus supporting pages that
answer the questions a buyer asks before and after choosing. Build it in
this order [judgment]:

1. Hub: the service or category page that converts. It exists first.
2. Spokes: one page per distinct question with its own intent (cost,
   process, comparison, risks, aftercare, local variants). Two questions
   that the same results page answers belong on one page.
3. Links: every spoke links to the hub with descriptive anchor text; the
   hub links to every spoke; spokes link to two or three siblings.
4. Stop rule: when the next spoke would repeat an existing page's answer,
   stop and improve the existing page instead.
5. Demand test before writing a spoke [judgment]: it passes only if
   (a) the question shows Search Console impressions, tool volume or
   repeated client enquiries, (b) its results page differs from the
   hub's top results, (c) the client can add something first-hand (a
   price, photo, named expert, local fact), and (d) a next step to the
   hub fits naturally. Fail any one and fold the answer into the hub as
   a section.

Sizing rule [judgment]: three to seven spokes per hub for a small
business; more only where search demand and the client's capacity to
write accurately support it.

Do not publish a spoke per suburb or per keyword variant with the same
text; Google treats pages made mainly to rank for similar queries as
doorways and many low-value pages as scaled content abuse. [S26]

## Experience, expertise, authoritativeness, trust

- Google names trust as the most important of the four; content need not
  show all four, and E-E-A-T is not itself a ranking factor but a mix of
  factors can identify content that shows it. [S28]
- Systems give more weight to these qualities on topics that could affect
  health, financial stability, safety or society (YMYL), which covers Sahaab
  (medical) and Tharwa (tax and finance). [S28] The rater guidelines (edition
  dated 10 December 2026, read as a PDF) define YMYL and say trust is the most
  important member. [S99]
- Raters judge effort, originality, skill and accuracy of the main
  content; mass generative AI text with no oversight is treated as
  little effort. [S28][S29]

## Signals to put on the page (the "who, how, why" test)

- Who: a visible author or reviewer with credentials, linked to a bio
  page; for medical content, the licensed doctor who checked it with
  the check date. Never fabricate a profile, photo or credential. [S28]
- How: disclose automation or AI assistance where readers would expect
  it. [S28]
- Why: the page exists to help the reader decide, not to catch searches.
  [S28]
- First-hand experience: photographs from the clinic or job, real
  prices, process steps only a practitioner would know. [S28]
- Business trust: address, phone, licence number where applicable,
  policies (returns, privacy), consistent business details across the
  site and the Business Profile. [judgment]
- Reviews and third-party mentions earned by real customers
  ([local](../playbooks/local-seo.md)).

## Dates and freshness

Update a page when something changed, and change the visible date only
then. Google warns against changing dates to look fresh and against
mass-adding or removing pages to seem fresh. [S28] For tax content,
state "last reviewed" with the rule's effective date; Tharwa's pages
must show the date the rule was checked.


## Re-read from Google, 2026-12-14

- The helpful-content page frames E-E-A-T as a mix of factors that
  identify content showing experience, expertise, authoritativeness
  and trust; it is not a single ranking factor [S14022].
- Its self-check questions to apply to a hub: clear sourcing and
  evidence of expertise; author background through an author or
  About page; first-hand use or visit; a primary purpose for the
  site; no easily verified errors [S14022].
- Warning questions: extensive automation across many topics;
  summarising others with little added; writing for trends not
  expertise; entering a niche only for traffic; promising an answer
  that does not exist; a word count target (Google has none)
  [S14022].
- Fan-out variants made only to rank fall under scaled content abuse
  [S14056].

## Advanced methods

1. Question-to-spoke audit. List each spoke's query and the first
   result's page type; if two spokes share a first result, merge.
2. Evidence budget. Each spoke must carry at least one asset a copy
   writer cannot invent: a price list, a photo series, a named
   expert quote, a local licence fact; no asset, no spoke.
3. Author ledger. A table of authors and reviewers with credentials,
   page list and review dates; pages without a row do not ship.
4. Entity link. Author pages carry the same name in Arabic and Latin
   script and link to the profiles that prove it.
5. Consolidation test. A spoke with under 10 clicks after 6 months is
   reviewed, and folded into the hub with a 301 only when more than the
   click count says so ([pruning](pruning-consolidation.md)).
6. Update trigger. A spoke is re-reviewed when its rule, price or
   regulation changes, with the date and the reviewer.

## Choosing

- Brief: clinic or tax firm (high stakes). Few spokes, each reviewed
  by a named licensed professional with the date. Why not many fast
  articles: errors cost trust.
- Brief: home services with local variants. A hub per service and one
  page per area actually served. Why not suburb pages for areas not
  served: doorways.
- Brief: ecommerce with guides. Buying guides linked from categories,
  written from product handling. Why not generic listicles.
- Brief: a new business with no authors. A founder page with proof of
  experience and one hub; build spokes after the first proof.
- Brief: a client who wants 100 articles. Refuse the count; start with
  the 5 hubs and the questions that sell.

## More traps

- Author bio with a stock photo and no credential.
- Changing the visible date without changing the content.
- A cluster whose spokes all link to each other but not to the hub.

## Worked mini-example

Hub: "Laser hair removal in Jumeirah" (Sahaab). Spokes: how many
sessions, pain and downtime, laser types by skin tone, price factors,
aftercare, who should not have it. Each spoke has "Reviewed by Dr Reem,
medical director, date", links to the hub, and the booking button. No
spoke is created for "laser hair removal Al Barsha" because the clinic
does not operate there; that would be a doorway page.
