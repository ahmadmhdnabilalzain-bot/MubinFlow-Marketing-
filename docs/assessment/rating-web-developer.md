# Rating: web-developer

Bar: docs/assessment/bars/web-developer.md.

## Rating against every bullet

Rated on 2026-12-10 against the integration branch as checked out, crediting
packs routed on it. Ratings are one reader's judgement of the pack text
(pack-reading, spot-checked by the assessor), not a test. "Eval" names the
scenario in evals/<pack>/ that tests it.

1. **Design systems and scalability**: Partial.
   Evidence: skills/web-developer/playbooks/landing-page-build.md (step 5
   "tokens from the design"), owner graphic-designer:
   skills/graphic-designer/frameworks/tokens.md, dev-handoff.md. Eval: none.
   Gap: Web-dev only consumes tokens; no Figma or component-library practice.
2. **End-to-end UX and UI architecture**: Missing.
   Evidence: none in web-developer (owner cro-specialist:
   skills/cro-specialist/playbooks/landing-page-spec.md, only a "wireframe
   note"). Eval: none.
   Gap: No sitemap, user-flow, wireframe or prototype guidance.
3. **Responsive and adaptive design**: Matches.
   Evidence: skills/web-developer/frameworks/html-css-foundations.md,
   frameworks/accessibility-aa.md (target size, 44 px, 320 px zoom). Eval: 1, 4,
   8.
   Gap: No tablet or adaptive layout guidance.
4. **Accessibility compliance**: Matches.
   Evidence: skills/web-developer/frameworks/accessibility-aa.md (WCAG 2.2 AA,
   manual keyboard/zoom/screen-reader pass, overlay warning). Eval: 7.
   Gap: Screen-reader reading order thin; no scenario tests an audit.
5. **Brand stewardship and storytelling**: Partial.
   Evidence: skills/web-developer/playbooks/landing-page-build.md
   (brand-guidelines input), owner graphic-designer:
   skills/graphic-designer/frameworks/tokens.md. Eval: none.
   Gap: Web-dev applies brand; no type-scale or iconography direction.
6. **Motion and micro-interaction**: Partial.
   Evidence: skills/web-developer/frameworks/media-and-fonts.md (video, reduced
   motion), frameworks/accessibility-aa.md, owner motion-design pack (not in
   agent skills). Eval: 1.
   Gap: No Lottie, Rive or CSS animation performance guidance.
7. **Bilingual and right-to-left design**: Exceeds.
   Evidence: skills/web-developer/playbooks/bilingual-rtl-pages.md,
   frameworks/media-and-fonts.md (Arabic fonts), uae.md. Eval: 8, 4, 19.
8. **Front-end literacy**: Matches.
   Evidence: skills/web-developer/frameworks/html-css-foundations.md,
   checklists/review.md, frameworks/headless-and-spa.md. Eval: 1, 17.
   Gap: Feasibility-within-budget judgement spread across files.
9. **CMS and no-code platforms**: Exceeds.
   Evidence: skills/web-developer/playbooks/wordpress-build-maintain.md,
   shopify-store-setup.md, woocommerce-setup.md, site-builders.md,
   salla-and-zid.md, frameworks/build-choice.md. Eval: 14, 15, 16, 19.
   Gap: Framer rules unverified; Webflow code placement unverified.
10. **Performance and technical SEO**: Exceeds.
   Evidence: skills/web-developer/playbooks/core-web-vitals.md,
   frameworks/performance-budget.md, playbooks/technical-seo-changes.md,
   frameworks/structured-data-redirects.md, frameworks/headless-and-spa.md.
   Eval: 5, 9, 17, 6.
11. **Tracking, consent and tag management**: Exceeds.
   Evidence: skills/web-developer/playbooks/tracking-implementation.md,
   frameworks/consent-and-data-layer.md, frameworks/server-side-and-dedup.md.
   Eval: 2, 15, 18, 4.
12. **Forms, CRM and WhatsApp routing**: Exceeds.
   Evidence: skills/web-developer/playbooks/forms-crm-whatsapp.md,
   frameworks/form-spam-controls.md. Eval: 3.
13. **Hosting, domains and monitoring**: Matches.
   Evidence: skills/web-developer/playbooks/domains-dns-hosting.md,
   playbooks/monitor-and-maintain.md, frameworks/staging-and-rollback.md. Eval:
   10.
   Gap: Monitoring and restore-test not scenario-tested.
14. **Security basics**: Matches.
   Evidence: skills/web-developer/frameworks/security-basics.md,
   playbooks/vet-app-or-plugin.md. Eval: 7.
   Gap: Headers, secrets, least privilege not scenario-tested.
15. **Legal and privacy compliance**: Matches.
   Evidence: skills/web-developer/frameworks/consent-and-data-layer.md, uae.md,
   skills/compliance (shared pack, not opened in depth). Eval: 7, 18.
   Gap: Defers law to compliance pack; checkout transparency thin.
16. **AI-assisted workflows**: Partial.
   Evidence: skills/web-developer/playbooks/bilingual-rtl-pages.md (declines
   machine translation only), owners generation-specialist, graphic-designer
   playbooks/ai-images.md. Eval: none.
   Gap: No AI ideation, asset or copy-variant guidance with review.
17. **Conversion rate optimisation**: Partial.
   Evidence: skills/web-developer/playbooks/landing-page-build.md (single
   action, offer above fold), owner cro-specialist:
   skills/cro-specialist/frameworks/calls-to-action.md. Eval: 1.
   Gap: Web-dev builds to spec; hierarchy and CTA craft sits elsewhere.
18. **Data-driven iteration**: Partial.
   Evidence: skills/web-developer/frameworks/ab-test-hooks.md,
   playbooks/core-web-vitals.md, owner cro-specialist:
   frameworks/session-replay-and-privacy.md, playbooks/user-research.md. Eval:
   none.
   Gap: No heatmap or drop-off diagnosis held by web-dev.
19. **User research and validation**: Route.
   Evidence: skills/web-developer/playbooks/pre-launch-qa.md (one usability
   line), owner cro-specialist:
   skills/cro-specialist/playbooks/user-research.md. Eval: none.
   Gap: Pack never tells web-dev to route usability tests or interviews.
20. **Content strategy and UX writing**: Partial.
   Evidence: skills/web-developer/playbooks/landing-page-build.md (gaps go to
   copywriter), owner copywriter: frameworks/readability-scanning-microcopy.md.
   Eval: 1.
   Gap: Only form text and error messages; no hierarchy or microcopy craft.
21. **Gulf commerce**: Exceeds.
   Evidence: skills/web-developer/frameworks/gulf-commerce.md,
   playbooks/salla-and-zid.md, skills/ecommerce/checkout.md, payments.md. Eval:
   8, 14, 16, 19.
22. **Stakeholder communication**: Route.
   Evidence: skills/web-developer/playbooks/pre-launch-qa.md (severity, risk and
   options to operations-manager), SKILL.md (Escalate). Eval: 4, 12, 13.
   Gap: Directs reporting to ops-manager; no guidance on presenting or defending
   with data.
23. **Cross-functional hand-off**: Matches.
   Evidence: skills/web-developer/SKILL.md (Escalate, step 1),
   playbooks/landing-page-build.md (step 1, inputs from copywriter, designer,
   analyst, cro). Eval: 1, 6, 10.
   Gap: Hand-off specs not issued to others; inbound only.
24. **Pre-launch QA and release discipline**: Exceeds.
   Evidence: skills/web-developer/playbooks/pre-launch-qa.md,
   frameworks/staging-and-rollback.md, frameworks/auto-fix-limits.md,
   templates/qa-report.md. Eval: 4, 1, 5, 6.
25. **Incident handling**: Matches.
   Evidence: skills/web-developer/playbooks/monitor-and-maintain.md (confirm,
   classify, contain, tell, fix, record). Eval: 14 (diagnosis only).
   Gap: No scenario tests an incident record.
26. **Hand-over notes and mentorship**: Matches.
   Evidence: skills/web-developer/playbooks/handover-notes.md,
   checklists/review.md. Eval: 1, 14.
   Gap: Mentorship and junior standards absent beyond review checklist.
27. **Scoping and estimation**: Partial.
   Evidence: skills/web-developer/frameworks/build-choice.md (cost table, no
   figures), "Effort" sections in each playbook. Eval: none.
   Gap: No MVP versus later phases or estimate method.

Counts: Exceeds 7, Matches 9, Missing 1, Partial 8, Route 2

## Gaps to close

- Design systems and scalability (pack: graphic-designer): Web-dev only consumes
  tokens; no Figma or component-library practice.
- End-to-end UX and UI architecture (pack: cro-specialist): No sitemap,
  user-flow, wireframe or prototype guidance.
- Brand stewardship and storytelling (pack: graphic-designer): Web-dev applies
  brand; no type-scale or iconography direction.
- Motion and micro-interaction (pack: web-developer): No Lottie, Rive or CSS
  animation performance guidance.
- AI-assisted workflows (pack: web-developer): No AI ideation, asset or
  copy-variant guidance with review.
- Conversion rate optimisation (pack: cro-specialist): Web-dev builds to spec;
  hierarchy and CTA craft sits elsewhere.
- Data-driven iteration (pack: web-developer): No heatmap or drop-off diagnosis
  held by web-dev.
- User research and validation (pack: cro-specialist): Pack never tells web-dev
  to route usability tests or interviews.
- Content strategy and UX writing (pack: web-developer): Only form text and
  error messages; no hierarchy or microcopy craft.
- Stakeholder communication (pack: web-developer): Directs reporting to
  ops-manager; no guidance on presenting or defending with data.
- Scoping and estimation (pack: web-developer): No MVP versus later phases or
  estimate method.
