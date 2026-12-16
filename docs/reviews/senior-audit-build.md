# Senior audit: website build group

Roles: web-developer, cro-specialist, seo-specialist. Brief:
`docs/briefs/w-senior-audit-build.md`. LEDGER 4ke. Audited 2026-12-16.

Bar: what a senior in the role knows and does on a website order for a
UAE business site in English and Arabic (Modern Standard Arabic). Status
before: covered (file:line), thin, or missing. Paths are inside the role's
`skills/<role>/` folder.

Router check, all three: every link in each `SKILL.md` resolves, and
every Markdown file is reachable from it by links, except the README
files of the web-developer code starters, which `library/craft/index.md`
names but does not link. The link to `industry-playbooks/website-order.md`
is added in all three and resolves once the other worker's file lands.

## web-developer

1. 3D hero ladder: scene, reduced, video, poster: covered,
   frameworks/scene-fallbacks-and-rtl.md:9
2. WebGL budgets, loop pause, context loss: covered,
   frameworks/performance-budget.md:113
3. LCP, INP, CLS lab and field: covered, frameworks/performance-budget.md:90
4. Navigation speed: back cache, prerender: thin (one file)
5. Field data by scene tier: thin, library/rich/field-measurement.md:22
6. RTL layout, logical properties, bidi: covered,
   playbooks/bilingual-rtl-pages.md:23
7. Arabic type and fonts: covered, playbooks/bilingual-rtl-pages.md:102
8. Locale URLs, language choice, switcher: thin: switcher only,
   bilingual-rtl-pages.md:182
9. Arabic plurals, number and date formats: missing
10. Accessibility AA, canvas access: covered, frameworks/accessibility-aa.md:15
11. Forms to CRM, spam, retries: covered, playbooks/forms-crm-whatsapp.md:77
12. WhatsApp button: covered, playbooks/forms-crm-whatsapp.md:55
13. WhatsApp opt-in, service window, lead fields: thin
14. Consent, tags, UAE privacy: covered, frameworks/consent-and-data-layer.md:8
15. Security, hosting, DNS, QA, hand-over: covered,
   frameworks/security-basics.md:15

Added:
- `frameworks/locale-routing-and-i18n.md` (items 8, 9): one URL per
  language, no redirect by guess, switcher rules, Arabic plural forms,
  strings workflow, checks.
- `frameworks/navigation-speed-and-field-data.md` (4, 5): back/forward
  cache, speculation rules and their analytics trap, field data by tier.
- `playbooks/whatsapp-lead-handoff.md` (13): chat started by person or
  business, separate opt-in, 24-hour window, CRM fields, failure paths.
- Eval: `evals/web-developer/senior-website-questions.md` (12).
- Sources S46112 to S46121 (ten, all read 2026-12-16; one repository,
  `web-vitals`, Apache-2.0, licence file read).

Still thin: no tested numbers for speculation rules on a 3D page (the
pack states rules, not measurements); Arabic message-format libraries are
not compared; Hijri dates are only mentioned; WhatsApp Business Platform
build is left to the crm-email-specialist by design.

## cro-specialist

1. First screen and message match: covered,
   frameworks/message-match-and-first-screen.md:12
2. B2B long-cycle funnel and measures: covered, library/j8/b2b-pages.md:24
3. Software demo funnel: booking, show rate, speed to lead: thin
4. Buying committee: summary, security page, calculator: thin (one line)
5. Lead quality and counting: covered, frameworks/conversion-counting.md:11
6. Forms: covered, frameworks/form-design-evidence.md:10
7. WhatsApp counting and answered rate: covered,
   frameworks/chat-attribution-and-answered-rate.md:16
8. Test statistics, SRM, sequential: covered, frameworks/test-statistics.md:120
9. Low-traffic methods: covered, playbooks/low-traffic-pages.md:22
10. Pricing page: covered, library/f5/pricing-page-tests.md:25
11. Arabic and RTL evidence: covered, frameworks/arabic-rtl-evidence.md:73
12. Bilingual experiment design: thin, playbooks/experiment-plan.md:79
13. Judging a 3D or scroll-driven hero: missing
14. Speed and accessibility as conversion: covered,
   frameworks/page-speed-and-mobile.md:9
15. Privacy of replay and heatmaps: covered,
   frameworks/session-replay-and-privacy.md:13

Added:
- `frameworks/motion-and-3d-hero-testing.md` (13): three questions a hero
  test can answer, assignment after capability, guardrails, what to do
  when traffic is too low.
- `frameworks/bilingual-experiment-design.md` (12): separate or planned
  dimension, assignment across the switch, health checks, corrections.
- `playbooks/b2b-software-demo-funnel.md` (3, 4): stages, two actions,
  form, booking embed, speed to lead, committee set, calculator, example.
- Eval: `evals/cro-specialist/senior-website-questions.md` (13).
- Sources S40804 to S40808 (five, read 2026-12-16).

Still thin: no UAE-specific evidence on how 3D or scrolljacking affect
enquiries (the studies are general and the file says so); no measured
show-rate benchmarks for UAE B2B demos; the lead-response research that
was found sits behind a paywall and is not cited.

## seo-specialist

1. Crawl, render, index pipeline: covered, frameworks/crawl-render-index.md:9
2. JavaScript rendering diagnosis: covered,
   playbooks/javascript-rendering-diagnostics.md:13
3. Pages built on a canvas or scroll scene: missing
4. hreflang pairs and sitemaps: covered, playbooks/hreflang-pairs.md:11
5. Language structure and URL choice: covered, playbooks/multilingual-seo.md:11
6. Language redirects tested: covered, frameworks/locale-redirect-testing.md:31
7. Arabic keywords, attested usage: covered,
   frameworks/arabic-english-search-craft.md:8
8. Structured data and entity graph: covered,
   frameworks/structured-data-entity-graph.md:19
9. AI search, crawlers, citations: covered, frameworks/geo-aeo-strategy.md:17
10. Core Web Vitals for SEO: covered, frameworks/core-web-vitals.md:8
11. Software site set, integrations, comparisons: thin
12. Honest software markup (eligibility rules): thin
13. SEO brief at sitemap stage of a new site: thin (migration only)
14. Launch gates and first month: covered, checklists/change-set-review.md:7
15. Measurement with a long cycle: covered,
   playbooks/revenue-attribution-forecast.md:12

Added:
- `frameworks/seo-for-3d-and-scroll-sites.md` (3): words as HTML, one
  topic per URL, visible-on-load sections, tiers without cloaking, tests.
- `frameworks/b2b-software-site-seo.md` (11, 12): page set, small-volume
  keywords, comparison rules, true markup, AI crawlers, measuring.
- `playbooks/site-order-seo-brief.md` (13): joining before design, URL
  plan in both languages, templates, indexing plan, gates, first month.
- Eval: `evals/seo-specialist/senior-website-questions.md` (14).
- Sources S38923 to S38932 (ten, read 2026-12-16).

Still thin: no measured crawl test of a real WebGL page (the tests are
specified, not run); mobile-first indexing is stated as `[unverified]`
in one failure mode; Arabic software terms need the Arabic editor's
attested-usage check per client, so none are listed as settled.

## Checks run

- `node tools/validate-pack.mjs skills/<role>` for each role: the only
  failure is the website-order link, which resolves when the other
  worker's file is merged.
- `node tools/check-lines.mjs`: ok.
- `node --test tools/*.test.mjs`: 1820 pass, 0 fail (after `pnpm install`
  from the lockfile; the web-developer `agent.md` was regenerated with
  `npm run gen`).
- `npm run -s gen:check`: up to date.
