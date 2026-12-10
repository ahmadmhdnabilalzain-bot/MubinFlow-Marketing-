# Coverage: web-developer against the Senior Website Designer bar

Bar: owner direction 58 (2026-12-10), file "Senior Website Designer
Capabilities". Unit BB3. Statuses: Matches, Partial, Missing, Route.
Paths are inside `skills/web-developer/` unless stated; eval ids are in
`evals/web-developer/` (`Q` in questions-bar.md, `B` in
scenarios-bar.md).

Totals before: Matches 1, Partial 10, Missing 7, Route 1.
Totals after: Matches 18, Partial 0, Missing 0, Route 1.

## Design and UX mastery

1. **Design systems and scalability** (components, documented).
   Before: Missing. Only a mention of the UAE design system.
   After: Matches. `frameworks/design-system-and-tokens.md` (audit,
   three token tiers, component states, Arabic mode, mapping, governance,
   Figma variables and components, W3C token format). Evals: Q1, B1.
2. **End-to-end UX/UI architecture** (sitemaps, flows, wireframes,
   prototypes). Before: Missing. After: Matches.
   `playbooks/ux-architecture.md` (order, card sort and tree test
   thresholds, navigation rules, flow and wireframe method, prototype
   fidelity). Evals: Q2, B2.
3. **Responsive and adaptive design** (fluid grids, breakpoints, touch).
   Before: Partial (`frameworks/html-css-foundations.md` rules;
   `playbooks/automated-ux-checks.md` screenshots; no layout decisions).
   After: Matches. `frameworks/responsive-layout.md`. Evals: Q3, B3.
4. **Accessibility** (WCAG, contrast, keyboard, screen reader).
   Before: Partial (`frameworks/accessibility-aa.md` is a build and
   audit list; no design-stage decisions, motion rules or Arabic
   screen-reader checks). After: Matches.
   `frameworks/accessible-design.md`. Evals: Q4, B3.
5. **Brand stewardship and storytelling** (iconography, type scales,
   visual direction). Before: Route (the `graphic-designer` produces
   brand assets; the pack held no brief or judging knowledge).
   After: Route, met. `frameworks/brand-and-art-direction.md` (rules to
   screen, icon brief, five-pass review). The web-developer cannot
   draw icons or logos: the `graphic-designer` does, by `brand_kit`.
   Evals: Q5, B4.
6. **Motion and micro-interaction** (Lottie, Rive, CSS). Before:
   Missing (one line on reduced motion). After: Matches.
   `frameworks/motion-design.md`. The agent cannot play an animation or
   run After Effects, Lottie or Rive editors; a motion designer builds
   from its spec. Evals: Q6, B5.

## Technical and web fluency

7. **Front-end literacy** (HTML, CSS, JS; inspect builds; feasibility).
   Before: Partial (`frameworks/html-css-foundations.md`; nothing on
   inspecting live builds or rating feasibility). After: Matches.
   `frameworks/frontend-feasibility.md`. Evals: Q7, B6.
8. **CMS and no-code** (Webflow, WordPress, Framer, Shopify; Salla, Zid).
   Before: Partial (`playbooks/site-builders.md`, `shopify-store-setup`,
   `wordpress-build-maintain`, `salla-and-zid`: limits and tracking, not
   how design reaches the platform). After: Matches.
   `playbooks/no-code-and-cms-builds.md`. The agent has no editor for
   these platforms: a person builds from its spec. Evals: Q8, B6.
9. **Performance and SEO awareness.** Before: Matches
   (`frameworks/performance-budget.md`, `playbooks/core-web-vitals.md`,
   `playbooks/technical-seo-changes.md`, `frameworks/media-and-fonts.md`).
   After: Matches; design-time items added in
   `checklists/design-review.md`. Evals: Q9, B5.
10. **AI-assisted workflows.** Before: Missing. After: Matches.
    `frameworks/ai-assisted-design.md`. Evals: Q10, B7.
11. **Legal and privacy awareness** (consent banners, data capture,
    transparent checkout). Before: Partial
    (`frameworks/consent-and-data-layer.md` is tag mechanics;
    `frameworks/gulf-commerce.md` is payments). After: Matches.
    `frameworks/consent-and-trust-design.md`, pointing to the
    `compliance` pack for the law. Evals: Q11, B8.

## Strategy, research and conversion

12. **Conversion rate optimisation.** Before: Partial
    (`frameworks/ab-test-hooks.md` hooks only; the cro-specialist owns
    hypotheses). After: Matches. `frameworks/cro-page-design.md`.
    Evals: Q12, B9.
13. **Data-driven iteration** (analytics, heatmaps, A/B results).
    Before: Partial (`playbooks/automated-ux-checks.md`,
    `playbooks/monitor-and-maintain.md`; no funnel, segment or
    behaviour-tool method). After: Matches.
    `playbooks/iterate-from-data.md`. The agent cannot install or run
    a heatmap tool alone. Evals: Q13, B9.
14. **User research and validation.** Before: Missing. After: Matches.
    `playbooks/user-research-and-usability.md`. The agent cannot
    moderate or recruit: a person does, from its plan. Evals: Q14, B10.
15. **Content strategy and UX writing.** Before: Missing. After:
    Matches. `frameworks/ux-writing-and-content.md`. Arabic register is
    signed by the `arabic-editor`. Evals: Q15, B11.

## Leadership and operations

16. **Stakeholder communication.** Before: Partial
    (`playbooks/handover-notes.md` for staff only). After: Matches.
    `playbooks/present-design-decisions.md`. The agent cannot attend a
    meeting; a person presents. Evals: Q16, B12.
17. **Cross-functional handoff.** Before: Partial
    (`checklists/pre-handoff.md`, `playbooks/handover-notes.md`: client
    notes, no developer spec). After: Matches.
    `playbooks/design-to-dev-handoff.md`. Evals: Q17, B13.
18. **Mentorship and art direction.** Before: Partial
    (`checklists/review.md` reviews builds, not design). After:
    Matches. `checklists/design-review.md`, and the review and feedback
    method in `frameworks/brand-and-art-direction.md`. Evals: Q18, B13.
19. **Project scoping and estimation.** Before: Missing. After:
    Matches. `playbooks/scope-and-estimate.md`. Rates, capacity and
    price come from the operations-manager. Evals: Q19, B14.

## Assessor's added bullets (docs/assessment/bars/web-developer.md)

The assessor's bar adds nine bullets beyond the owner's file. All were
rated Matches or Exceeds before this unit; none was changed, and the
three rated "not scenario-tested" now have evals.

- Bilingual and right-to-left design: `playbooks/bilingual-rtl-pages.md`.
  Eval: existing 8 and 19; B3, B11.
- Performance and technical SEO: `playbooks/core-web-vitals.md`,
  `playbooks/technical-seo-changes.md`. Eval: existing 5, 9; B5.
- Tracking, consent and tag management:
  `playbooks/tracking-implementation.md`. Eval: existing 2, 15; B8.
- Forms, CRM and WhatsApp routing: `playbooks/forms-crm-whatsapp.md`.
  Eval: existing 3.
- Hosting, domains and monitoring: `playbooks/monitor-and-maintain.md`.
  Eval: B17, Q22 (was untested).
- Security basics: `frameworks/security-basics.md`. Eval: B16, Q21.
- Gulf commerce: `frameworks/gulf-commerce.md`, with transparent
  checkout design added. Eval: existing 8, 14; B8.
- Pre-launch QA and release discipline: `playbooks/pre-launch-qa.md`.
- Incident handling: `playbooks/monitor-and-maintain.md`. Eval: B15,
  Q20 (was untested).
- Hand-over notes and mentorship: `playbooks/handover-notes.md`, plus
  `checklists/design-review.md` for junior standards.

## What stays open and why

- Nothing is blocked by a key or connector. Four things need a person
  by design, and the pack says so: running design, motion and no-code
  editors; moderating and recruiting tests; presenting in a meeting;
  running screen readers. The agent writes specs and reads results.
- Per-plan Webflow limits could not be mapped to plan names from the
  pricing page text read: marked `[unverified]`.
- Estimate hours in `playbooks/scope-and-estimate.md` are `[judgment]`
  starting ranges, to be replaced by the agency's own history.

## Sources not read

- Webflow University lesson pages (404) and the Framer custom-code
  help article (404): not cited.
- Salla and Zid theme documentation was only read at the portal home
  level; theme claims for them rest on the existing pack sources.
- NN/g pages on the System Usability Scale and microcopy returned 404;
  the SUS figure comes from another NN/g page (S189).

## Shared-pack gaps (not edited)

- `uae-market` or `platform-specs`: no page on Arabic web typography
  families and their licences.
- `measurement`: heatmap and session-recording consent patterns.
- `compliance`: no page on the UAE executive regulations once they
  publish; `cookies-and-tracking.md` already says to recheck.
