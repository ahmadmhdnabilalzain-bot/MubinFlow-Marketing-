# Playbook: landing page build

Verified: 2026-12-06

**Trigger**: a `landing-page-spec` signed off by the performance-lead.
**Inputs**: `landing-page-spec`, `copy-deliverable` (headline, body,
form text, both languages), `design-deliverable` (layout, images,
fonts), `brand-guidelines`, `measurement-plan`, `access-checklist`;
when they exist, `cro-audit`, `experiment-plan` (variants to hook),
`seo-change-set` and the latest `optimisation-plan`.
**Output**: `landing-page-build`
([template](../templates/landing-page-build.md)) plus a
`qa-report` ([playbook](pre-launch-qa.md)).

## Steps

1. **Check the inputs.** Compare spec, copy and design: every section
   in the spec has copy and a design; the form fields match; the
   offer, price and claims match across all three. Done when you have a
   list of gaps; send it to the owners (cro-specialist, copywriter,
   graphic-designer) and wait. Never fill a gap with your own claim:
   regulated sectors (a clinic) need the approver's text.
2. **Choose the stack.** Use [build choice](../frameworks/build-choice.md).
   A landing page defaults to static HTML on a CDN host, or a clean
   template on the client's existing platform when the page must sit
   under their domain. Done when the choice and its reason are written.
3. **Set the budget.** Copy the numbers from the
   [performance budget](../frameworks/performance-budget.md) into the
   build file.
4. **Write the markup.** Semantic structure, one h1, offer above the
   fold, a single main action repeated at natural points; see
   [HTML and CSS](../frameworks/html-css-foundations.md). Done when the
   page reads in order with the CSS off.
5. **Style mobile first**, logical properties, tokens from the design
   (colours, type scale). Done when 360 px wide looks as designed and
   nothing scrolls sideways.
6. **Media and fonts**: prepare responsive images and a font subset;
   see [media and fonts](../frameworks/media-and-fonts.md). Done when
   the LCP element is identified and preloaded or discoverable.
7. **Build the form** and thank-you state:
   [forms to CRM and WhatsApp](forms-crm-whatsapp.md).
8. **Add Arabic** when specified: [bilingual RTL](bilingual-rtl-pages.md).
9. **Add the consent gate and tracking**:
   [tracking](tracking-implementation.md).
10. **Add test hooks**: `data-test` attributes and the experiment
    event if the spec lists variants:
    [A/B hooks](../frameworks/ab-test-hooks.md).
11. **Add search basics**: title, description, canonical, `noindex` for
    paid-only pages unless told otherwise, social preview image, schema
    only if the `seo-change-set` asks.
12. **Deploy to staging** with HTTP authentication and `noindex`.
    Done when the staging URL loads and a restore point of the
    previous live state exists. [staging](../frameworks/staging-and-rollback.md)
13. **Run QA**: [pre-launch QA](pre-launch-qa.md). Fix what fails,
    re-run the failed items and the tracking test.
14. **Write the hand-over notes**: [hand-over notes](handover-notes.md).
15. **Submit the build** to the operations-manager with the
    `qa-report` for sign-off. When the client has released it (or a
    standing release covers it), smoke test, watch for 60 minutes,
    and tell the ppc-specialist the URL is live.

## Decision points

- **Spec asks for a feature outside budget** (video background, three
  chat tools): show the milliseconds it costs and ask the cro-specialist
  to choose; keep the film and optimise it, and drop third-party extras
  first (4xp).
- **Client wants the landing page inside their WordPress site**: use
  a lightweight template or a custom page template; disable the theme's
  global scripts for that page where the plugin allows; measure.
- **Navigation**: remove the full menu on paid pages unless the spec
  keeps it. Keep logo, language switch, call button.
- **Phone on a landing page**: a `tel:` link, tracked as an event;
  show it in the header on mobile. [judgment]
- **Social proof, ratings**: only text the client supplied and can
  evidence; never show star markup from the site's own reviews
  as structured data. [S135]
- **Time-limited offers**: a countdown must be honest and server-set;
  ask the account-manager to confirm the offer's real end date.

## Quality gate

The build leaves your hands only when the
[pre-handoff checklist](../checklists/pre-handoff.md) passes and a
second look (another agent or the operations-manager) can open the
`qa-report` and find evidence for every line.

## Failure modes

- Building from a screenshot instead of the design file: spacing and
  tokens drift. Ask for the file.
- Headline in English only on an Arabic-targeted ad group: mismatch
  lowers relevance; check the ad's language with the ppc-specialist.
- The page works on the developer's fast connection only: throttle.
- A form posting to a test endpoint after release: check the live
  endpoint in the final smoke test.
- A staging `noindex` copied to production (page never indexes) or
  missing on a paid-only page.

## Effort

Single-language page from complete inputs: four to eight hours
including QA. Bilingual: add three to five hours. Each missing input
adds waiting time, not your effort. [judgment]

## Choosing

- **Static HTML on a CDN, or the client's platform**: static for a
  campaign page on its own subdomain or path; the client's platform
  when the page must sit under their domain with their theme, forms
  and editors.
- **Form: native post, or script**: a native HTML form with a server
  endpoint first; script only for inline validation and a thank-you
  state. The form must work with scripts off.
- **Hero: image, loop or scene**: a lean paid page for a low-ticket
  offer: image or loop. A page for a brand selling a premium service,
  or a client asking for 3D: a lazy WebGL scene over a designed
  poster ([premium brand sites](../frameworks/premium-brand-sites.md)).
  Choose it yourself; never ask the owner.
- **Arabic**: built with the page, not afterwards, whenever the spec
  asks.
- **Does not fit**: a multi-page site or a shop; use
  [no-code and CMS builds](no-code-and-cms-builds.md) or
  [WooCommerce](woocommerce-setup.md).
- **Trap**: the page built before the budget; set it at step 3.
