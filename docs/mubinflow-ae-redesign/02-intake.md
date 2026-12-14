# 02 Intake: visitors, jobs, unknowns and assumptions

> **Revision 2 (LEDGER 4ih, 4ii, 4ij, 4ik, 4il). This block replaces
> anything below that conflicts with it.** The first version of this
> document assumed an upgrade in place, an HR base with sectors on top,
> and a Marketing page with a price table. Since then the owner has ruled:
> a full rework; six products (two live, four coming soon) with no HR or
> payroll product or headline; Marketing is the agency's own service, not
> software for sale, so it has no page or prices here and its card leads to
> its own site (one configurable placeholder URL); every other card opens
> the contact form with that product selected (early-access wording for
> coming-soon ones, no dates); one data entry adds a product; the footer
> legal line stays as it is. The "smartest agency in the UAE" line is
> still declined (no evidence) and left for the owner.


The agent cannot ask, so every unknown carries the assumption made
and what would change it.

## What changed in this file, and why

An earlier plan had MubinFlow as one HR, payroll and finance system
plus a marketing line joining it. The lead then passed an owner
decision (LEDGER 4ie): MubinFlow is an **umbrella brand with one
product per sector**, named "MubinFlow - <sector>": Insurance Broker
(built), Marketing (launching), Legal (planned), more later. The HR,
payroll, finance, and sales-and-supply system is the **foundation**
the sector products stand on, not one more sector. The site's job is
now: say what MubinFlow is, let a visitor find their sector's
product, and grow by adding a sector as one entry, not a redesign.
A second decision (4if) fixed the logo and palette; a third moved
the work onto the existing Astro source. This file and the routes
were written after those; 01-diagnostic judges the live site as it
stands and is unchanged.

## The business in one line (from the brief)

MubinFlow: a foundation for running a UAE company, and a product for
each sector built on it. Not yet launched publicly (the site is
`noindex` until the owner's word).

## Visitors and the job each comes to do

| Visitor | Arrives | Job | What they must see in 5 seconds |
|---|---|---|---|
| A. Owner or manager of a UAE company, any sector | Owner's link, a referral, later search | Work out what MubinFlow is and whether it is for them | One sentence of what it is; a list of sectors; their own |
| B. Insurance broker (principal, head of operations) | The same, with intent | Find the broker product; learn what it covers; ask for a demo | A door named "Insurance Broker", marked built |
| C. A business needing marketing | The same, or from the agency's own outreach | Learn what the agency does, what it costs, how it starts | A door named "Marketing"; services; prices; one action |
| D. HR or finance manager | Referral from A | Check the base is correct for UAE rules (pay, WPS, gratuity, VAT) | The payslip with its working; the cited rules |
| E. A lawyer or a firm in another sector | Curiosity | Learn whether their sector is coming; be told when | A "coming" mark on Legal and "more sectors"; a way to write |
| F. A partner, investor, press or the owner's own contact | A shared link | Judge whether this is a real company | Calm, specific, nothing inflated; who makes it |
| G. Any of the above, reading Arabic | Same | The same jobs, in Arabic, right to left | The same in their language, composed for it |

## Unknowns and assumptions (one each)

1. **Who arrives, and how.** Unknown: there is no analytics (by
   design) and the site is `noindex`. Assumed: mostly people sent a
   link by the owner or a seller, so they come with a name to check
   and a question ("is there something for my sector?"). Changes: real
   traffic after launch.
2. **Phone or desktop.** Unknown. Assumed: phone first (UAE business
   owners read links on a phone, messaging apps open links in an
   in-app view with a narrow viewport), desktop for the longer
   evaluation. The phone first screen must carry the whole idea.
3. **English or Arabic first.** Unknown. Assumed: both are first
   class; English is the default address, Arabic gets its own
   composition and its own checks, not a mirror.
4. **Insurance Broker: how public.** The platform repo shows it is
   built, in demonstration with fictional data, rule-based assistant
   and document reading labelled "Demo", and Arabic "parked". Assumed:
   the site may say it is built and what it covers, may not show its
   screens with any client's name, and must not claim Arabic, AI, or
   live clients for it. Changes: the owner's word on a public demo.
5. **Marketing: launch date and state.** "Launching", no date given.
   Assumed: shown as launching, with services and prices from LEDGER
   4ho to 4hz; no "start today" promise. Changes: the date, and the
   owner's yes to publish prices.
6. **Marketing prices on a public page.** Not decided who sees them.
   Assumed: shown (the brief hands them over as requirements), marked
   "before VAT", with ad spend apart. Needs owner approval before
   launch (a public price is a brand decision).
7. **"The smartest digital marketing agency in the UAE"** (LEDGER
   4hm). A superlative with no evidence on the page and no source.
   Assumed: not used as a claim; the page shows what is done instead.
   Needs the owner's call; recorded in 05-decisions.
8. **Legal.** Planned; no feature list exists. Assumed: shown as
   "coming" with one sentence and no promise of features or dates.
9. **Is the foundation sold alone?** The live site says yes (modules
   agreed per client). Assumed: yes, and the foundation is shown as
   what the sector products stand on and also as the thing a company
   in any sector can have.
10. **Product names.** "MubinFlow - Insurance Broker". Assumed: the
    typography splits the name (small "MubinFlow", large sector) while
    the full name stays in the text and in the accessible name. The
    Arabic name of Marketing "مبين فلو - التسويق" is marked [AU]
    (unverified) in the marketing repo; the page keeps the Latin
    wordmark and writes the sector in Arabic, flagged for the Arabic
    editor.
11. **Who makes it.** The live site names the maker in the footer and
    the terms. Assumed: unchanged; no new company claims.
12. **Social proof.** None exists. None invented: no clients, no
    numbers, no testimonials, no certifications, no claim of
    compliance or regulator acceptance.
13. **The form.** Static for this round; the contact function and its
    subjects stay as they are (book a demo, privacy request, something
    else). Assumed: a visitor interested in a sector uses "Book a
    demo" and names the sector in the message. A sector field would
    change the function and is left to the lead.
14. **Number of sectors over time.** Unknown. Assumed: five to ten in
    the next two years. The sector list must hold ten without a
    layout change and show a new one from one data entry.
15. **Palette and logo.** Fixed (4if). Palette read from the live
    computed styles and the platform brand files: ink `#10151c`,
    paper `#f4f6f8`, white, greys `#434c59`, `#5b6471`, `#aeb7c4`,
    `#e9edf1`, and the highlighter `#f7c948`. The platform app also
    carries a viridian accent for in-app controls; the public site
    does not use it and nor will this route.

## Out of scope for this round

Deploy, DNS, the contact delivery, analytics, a page per sector
other than Marketing (Insurance Broker's page waits for its owner
approving screens), the app.
