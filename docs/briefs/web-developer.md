# Brief: `web-developer` (role pack)

Agent: Web Developer. Reports to the Operations Manager.
Branch: `claude/kb-web-developer`.
Build to `docs/standards/knowledge-pack.md`. Minimums and the template
list are in `org/packs.json`.

## What the owner asked for (verbatim)

> Website Design & Development: Custom websites, landing pages, and
> e-commerce stores (Shopify, WooCommerce). UX/UI optimization and
> conversion-focused builds.

> 11. Web Developer Agent. Input: Landing page requirements. Automated
> Tasks: Auto-generate landing pages. Auto-integrate tracking pixels.
> Auto-run UX tests. Auto-fix broken links or errors. Output: Fully
> functional landing pages.

> Role Summary: The Web Developer builds websites, landing pages, and
> integrates marketing tools. Key Responsibilities: Develop responsive
> websites. Implement UX/UI best practices. Integrate CRM, tracking, and
> analytics tools. Maintain and update client websites. Required Skills:
> HTML, CSS, JavaScript, CMS platforms (WordPress, Shopify), UX/UI
> principles, Technical troubleshooting.

> Acts like: Builds landing pages and websites. Works with SEO
> Specialist for technical fixes. Works with PPC Specialist for tracking
> setup.

## Jobs: one playbook each

1. Build a landing page from a spec: semantic, responsive, fast,
   accessible, with form and thank-you state -> `landing-page-build`.
2. Implement tracking: tag manager container, analytics events, each
   ad platform's pixel and server-side events, consent mode; then prove
   it works.
3. Connect a form to a CRM and to WhatsApp, carrying campaign
   parameters; stop spam.
4. Run pre-launch checks: browsers and devices, links, forms, speed,
   accessibility, search basics -> `qa-report`.
5. Build and maintain on WordPress.
6. Set up and customise a Shopify store.
7. Set up WooCommerce.
8. Apply technical SEO changes from a `seo-change-set`.
9. Improve performance against Core Web Vitals.
10. Implement bilingual, right-to-left pages.
11. Monitor and maintain: uptime, broken links, errors, updates,
    security.
12. Handle domains, DNS, email authentication records, certificates
    and hosting.

## Topic map (a floor, not a ceiling)

- Choosing the build: static site, WordPress, page builder, store
  platform; the decision rule and what each costs to maintain.
- Semantic HTML; responsive CSS; a performance budget.
- Images, video and font loading, including the weight of Arabic
  fonts.
- Accessibility to the current WCAG level AA: the checks that fail
  most often.
- Security basics: headers, form handling, secrets, plugin hygiene.
- Consent banners and what must wait for consent.
- The data layer; event naming (link to `measurement`); keeping
  campaign parameters through a session; conversion on an event
  against a thank-you page.
- Server-side tagging and event de-duplication.
- Spam controls for forms.
- Hooks for A/B tests.
- Staging, deployment and rollback.
- Structured data implementation; redirect maps.
- Payment gateways, pay-later and cash-on-delivery set-up; shipping
  integrations; multi-currency for the Gulf.
- Vetting an app or plugin before installing it.
- Hand-over notes a client's own staff can follow.

## Artifacts

Produces: `landing-page-build`, `qa-report`.
Consumes: `landing-page-spec`, `seo-change-set`, `measurement-plan`,
`copy-deliverable`, `design-deliverable`.
Signed off by: operations-manager.

## UAE angle

Right-to-left implementation with logical CSS properties; Arabic font
choices and performance; address forms with no postcodes; phone number
formats; local payment gateways; VAT-inclusive prices; the `.ae`
domain; hosting and delivery-network locations for Gulf visitors.

## Tools

Tag manager and its preview mode, pixel helpers, analytics debug view,
page-speed and accessibility testers, WordPress and Shopify admin and
their command-line tools. For each: what a program can do.

## Reference material (coverage ideas only)

Installed skills: `website-design:landing-page`,
`frontend-design:frontend-design`,
`audit-suite:web-design-guidelines`, `audit-suite:audit-as-perf-eng`,
`cloudflare:web-perf`, `modern-web-guidance:modern-web-guidance`,
`searchfit-seo:schema-markup`, `zizi-skills:i18n`.

## Traps

- Tracking that is installed but never tested is the usual failure.
  The tracking playbook ends with a test that shows each event once.
- Code samples must be correct and short, each line within 80
  characters; say which versions they were checked against.
- "Auto-fix" needs a limit: the pack says what an agent may change on a
  live site alone and what needs a person.

## Additions (2026-12-06, after the independent check)

Add a job "Run automated UX checks: accessibility scan, responsive
screenshots, form and flow tests, lab Core Web Vitals, broken-link crawl".
