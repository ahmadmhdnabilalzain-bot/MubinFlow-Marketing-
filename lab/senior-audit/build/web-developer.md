# Live run: web-developer on the mubinflow.ae R1 order

- Model: Sonnet 5.5, in-session subagent, read-only
- Date: 2026-12-16
- Files loaded: agents/web-developer/agent.md, skills/web-developer/SKILL.md
  and the files it routed to (locale-routing-and-i18n, navigation-speed-
  and-field-data, whatsapp-lead-handoff, forms-crm-whatsapp,
  bilingual-rtl-pages, performance-budget, scene-fallbacks-and-rtl,
  core-web-vitals, 3d-asset-rules, scroll-and-frame-budgets, library/rich/
  loading-order, field-measurement, threads-and-budgets, library/craft/
  3d-poster-fallback). Order: site-v3 CONCEPT, DECISIONS, PICTURES, client
  source.js and brief, four route and picture reviews.

## Scenario

Plan the /en and /ar locale routing and the navigation-speed budget for
the R1 3D hero (scene tiers, what loads on a 390 phone), plus the
contact hand-off. No invented figures.

## Expected (senior bar)

Separate URL per language; no redirect by guess, Accept-Language or IP;
bare domain serves a default page with x-default; real switcher keeping
page and tags; hreflang handed to the seo-specialist; Arabic plural forms
and Western digits; string freeze order; four scene tiers with capability
choice; phone load order with poster first; back/forward cache and
speculation-rule decision with the prerender analytics guard; field labels
by tier and language; WhatsApp as person-started chat with a separate
opt-in and a server lead id; every number sourced or marked judgment.

## Actual (summary of the answer)

- Routing: /en/ and /ar/ each 200, mirrored pages, no ?lang=; first visit
  to the bare domain serves the default page, no redirect on a guess; an
  optional dismissible banner; a stored choice may use a 302 with every
  language URL still 200 (needs client release); switcher a real link with
  hreflang and lang, header and footer, carries utm, same page.
- hreflang: tags and sitemap are the seo-specialist's; web-developer hands
  over a route manifest of pairs; flagged that DECISIONS credits the web
  developer, so ownership needs correcting.
- i18n: Intl.PluralRules for ar-AE, six forms, tests at 0, 1, 2, 5, 11,
  100; Western digits; one key per sentence; freeze English first; bdi for
  Latin names; Arabic written by the Arabic writer.
- Scene text: Arabic as a 2D canvas texture, repeated in HTML; mirror the
  camera travel, not the object, ticks unflipped (from the route review).
- Gates: LCP 2.5 s, INP 200 ms, CLS 0.1 at p75, phone and desktop apart.
- Tiers: scene, reduced (DPR cap 1.5 mid, 2 flagship, drop a rung over
  33 ms), video loop 1.5 MB or less, poster. Took the stricter hero-model
  limits (1.5 MB, 100,000 triangles, 30 draw calls) for the phone.
- 390 px phone order: HTML text, poster AVIF with fetchpriority high and
  90 KB or less, one headline font, 1 KB tier module, scene chunk on idle
  after load, then glb; canvas replaces poster only after a measured frame
  under 33 ms; below-fold content-visibility.
- bfcache: no unload, no no-store, pagehide and persisted pageshow
  handling, form reset. Speculation: prefetch only, at most two
  non-state-changing pages, no prerender, guards on document.prerendering.
- Field: labels page, language, device, navigation type, scene tier, LCP
  and INP attribution; p75 per tier and language; low-traffic read date.
- Contact: click-to-chat plus callback form only (owner rule: no business-
  started WhatsApp); separate unticked opt-in; stored wording, language,
  page, time; lead id and phone dedupe; queue on CRM failure.
- Gaps it named: website-order.md missing; default language undecided and
  DECISIONS uses / while the pack shows /en; no WhatsApp number, CRM or
  reply promise; no measured Arabic font weight; phone byte total unknown;
  cookie, redirect and speculation changes need client release.

## Did the pack carry the answer?

Yes. All three new files were used and cited by name, and the answer
matches the bar: the tier-by-capability rule, the prerender guard, the
separate opt-in and the plural forms came from the new files. The gaps are
client facts or other files, not missing knowledge. One pack tension found
and fixed: the pack said /en/ and /ar/ as the default while this order
uses the root for English; locale-routing-and-i18n.md now allows English at
the root with /ar/ if one rule is recorded.

## Run 2: with the order file and website-order.md

Same model and date. Loaded as run 1 plus skills/industry-playbooks/
website-order.md and an order file in the org/order-file.json format
(client-brief, business-read, assessments, research-dossier, competitor-
watch, site-captures, signed-steps), built from the site-v3 material;
the empty sections said "none".

Actual: the agent named its step (website-order step 4, planning part,
draft, nothing signed), listed what it read from each order-file section,
invented nothing for the empty ones, recorded "English at root, Arabic
under /ar/", x-default on the root English page, tiers and phone load
order, bfcache and speculation rules, contact fields with the separate
opt-in, and a hand-off list (seo-specialist for hreflang, cro-specialist,
marketing-analyst, performance-lead, crm-email-specialist consulted,
copywriter and arabic-editor for Arabic wording, generation-specialist for
the glb). It escalated the missing signed steps.

Did the pack carry the answer? Yes, with the process linked in.
