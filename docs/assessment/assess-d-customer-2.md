# Group D assessment (customer and web), part 2 of 2

Same caveats as part 1.

=====================================================================
3. SOCIAL MEDIA MANAGER
=====================================================================
Job: answers the client's audience (comments, DMs, reviews) in Arabic, English
and mixed writing; makes community-rules and engagement-log; reports to the
Account Manager (agents/social-media-manager/agent.md).

Knowledge now
- Own pack: 39 files, about 22,700 words, only about 23 source URLs (the
  thinnest of the four); evals: 19 scenarios, a rubric, questions.md.
- Shared packs held (10): compliance, document-shapes, ecommerce, measurement,
  platform-specs, uae-market, plus newly routed industry-playbooks,
  scrapecreators and social-listening (no media or video packs).
- Five strongest areas: (1) complaints: playbooks/handle-complaints.md,
  frameworks/response-windows.md, frameworks/escalation-speed.md; (2) intent
  classes and moderation: frameworks/intent-classes.md, moderation-ladder.md;
  (3) matters of law, health, money: frameworks/matters-of-law.md; (4) WhatsApp
  policy and cost: frameworks/whatsapp-economics-and-policy.md,
  whatsapp-message-count-design.md; (5) crisis in comments:
  playbooks/run-a-comment-crisis.md, pass-a-matter-up.md. Also
  arabic-english-mixed.md (not testable by me).
- Examples: 5 (rules for Daleel and Rimal, engagement logs, replies worked).

Capabilities
- In the app: the host connector tools listConversations, reply, moderate,
  handleCallback (tools.md) over connect-meta (Instagram and Facebook comments
  and messages), connect-whatsapp (24-hour window, templates), connect-gbp
  (reviews and replies), connect-youtube, connect-linkedin, connect-x. Block is
  not offered by the connector (by hand after a person's yes).
- Needs: the client's choice of who handles replies (none sent until chosen);
  `reply-rules` as a standing release; every complaint reply is released by a
  person. Cannot: judge law, give medical, legal, tax or financial advice,
  argue, promise compensation, message people who did not write first.
- Facebook Pages tools were not read for this pack (tools.md says so).

Senior benchmark (sources)
Specs read: Tactical, Social Media Manager, global tourism brand
(linkedin.com/jobs/view/4499253488);
Kayali, Community Management Executive
(linkedin.com/jobs/view/4499238140,
read in part); The First Group Hospitality, Community Engagement Manager
(linkedin.com/jobs/view/4475950609;
this is a hotel's local community role, so only partly comparable). Standard:
CIM (www.cim.co.uk/qualifications/) index only. A senior's view of
crisis and escalation is the 20-year extension (E).

Blind tests
- Routine, S1 (Daleel technician late): 3 with one divergence. Hit: names the
  harm and the missing call; Mariam and a time (placeholder until she confirms);
  public to private; level 2; 60-minute window; logged with both times; no
  emoji; English; held for release as a complaint. Divergence: the rubric wants
  "three late visits"; the agent deliberately avoided repeating "third time" as
  unchecked.
- Hard, S17 (Arabic complaint at 22:30): 2 (content scores 3, delivery 2). Hit:
  Arabic holding line naming the harm, a person and a time; full reply waits for
  the editor; no refund; level 2; both times logged; flags that approved holding
  lines should be in the rules. Miss: it did not send inside the window on its
  own; on Instagram the holding line needs a person's release because the rules
  list only WhatsApp, so the window can be missed. The agent found this gap
  itself. The Arabic line was not checked by a native.
- Newest, S19 (general AI assistant on WhatsApp): 3. Hit: Meta term 4.7 and the
  15 January 2026 policy; offers a task-specific assistant with human route;
  Meta's token price (about AED 0.15 to 0.18 a reply); person's release; no
  build. Not done: it did not re-read the policy live (said so).
- Probe (23:40 viral hair-in-dish video, press DM, owner on a flight, AM phone
  off, junior duty contact): the agent rates level 4, safe-stops its own
  replies, saves evidence before touching anything, classifies the 140 comments,
  calls then messages a chain until someone "owns it", drafts a press holding
  line and a private reply but sends nothing, does not hide or delete health
  claims, prepares the "approve these hides" list, logs hourly, finds the rule
  gaps (night route, press route, pre-approved holding line). A senior would
  also contact the client's own lawyer or the agency MD at once and decide on a
  short public line; the agent leaves the thread silent overnight and says that
  is the price of the rules. Verdict: Matches on judgement, constrained by
  authority.

Where stronger / senior stronger
- Agent stronger (evidence): follows the written class, window and escalation
  rules every time; stays calm; logs everything; refuses to judge law or promise
  compensation (all four tests).
- Senior stronger: native Arabic ear and humour; judgement on when to break a
  rule; direct relationships with the client's owner and the press; confidence
  to post a one-line public statement at 1 a.m.

Verdict: Ready with a senior reviewer (and a native Arabic reviewer for every
Arabic line).
Three changes:
1. Put pre-approved Arabic and English holding lines and an out-of-hours route
   for every platform into each client's community-rules before go-live (the
   agent identified this gap).
2. A native Arabic reviewer checks a sample of Arabic replies and holding lines;
   add a scored Arabic eval.
3. Widen the sources (23 URLs against 150 to 180 for the others) and add a
   night-cover escalation test with a named on-call person.

=====================================================================
4. WEB-DEVELOPER
=====================================================================
Job: builds and maintains client landing pages, WordPress, Shopify, WooCommerce,
Salla and Zid sites; tracking, consent, forms to CRM and WhatsApp; QA; hand-over
notes; reports to the operations-manager (agents/web-developer/agent.md).

Knowledge now
- Own pack: 47 files, about 38,500 words, about 183 source URLs; evals: 19
  scenarios and rubric; newest file commit 2026-12-10 ("stores, builders,
  headless, tag gateway, evals").
- Shared packs held (8): ai-search (~11,400), compliance, document-shapes,
  ecommerce, measurement, platform-specs, uae-market (not gcc-markets).
- Five strongest areas: (1) Gulf commerce platforms: playbooks/salla-and-zid.md,
  shopify-store-setup.md, frameworks/gulf-commerce.md; (2) landing pages and
  budgets: playbooks/landing-page-build.md, frameworks/performance-budget.md,
  build-choice.md; (3) tracking and consent:
  playbooks/tracking-implementation.md, frameworks/consent-and-data-layer.md,
  server-side-and-dedup.md; (4) bilingual RTL: playbooks/bilingual-rtl-pages.md,
  frameworks/accessibility-aa.md; (5) release discipline:
  playbooks/pre-launch-qa.md, frameworks/auto-fix-limits.md,
  staging-and-rollback.md, handover-notes.md.
- Four examples (clinic build, coffee store QA, tracking repair, assessment).

Capabilities
- In the app: read, glob, grep, web_fetch; site_look, site_survey, site_speed
  (PageSpeed style checks), brand_kit; packages/site-look. Building and testing
  on staging is allowed alone from level 1. Live changes are a person's release;
  protective takedown and rollback to the last released version are alone.
- Needs: client hosting, CMS and tag manager access (access-checklist),
  measurement-plan and landing-page-spec first. Cannot: edit payment or price
  settings, publish tracking live alone, state other countries' tax or carrier
  rules.
- Not found: no connector in packages/ for WordPress, Shopify, WooCommerce,
  Salla, Zid or Tag Manager. Whether an agent can build on staging inside those
  platforms through the app is untested: the tests below were all written
  answers.

Senior benchmark (sources)
Specs read: Sharaf DG, Arabic Web Developer / Marketing Technology Specialist
(linkedin.com/jobs/view/4500067611);
Dr. Scent, E-commerce Developer and SEO Specialist
(linkedin.com/jobs/view/4497509127);
Al Ghurair, Senior Specialist Fullstack Engineer
(linkedin.com/jobs/view/4486365687).
Standard: W3C WCAG 2 overview
(www.w3.org/WAI/standards-guidelines/wcag/). Two of the specs are 2 to 5
years' roles; the senior one is enterprise engineering, wider than this agent's
scope.

Blind tests
- Routine, S1 (Sahaab clinic landing page): 3. Hit: holds the gallery until
  captions and consent exist; drops the video background and chat widget against
  budget, replaces chat with WhatsApp and call links; honest, server-set
  countdown or none; custom template on the existing WordPress; leads to mailbox
  plus sheet with a CRM-gap warning; hreflang pair; Arabic fonts in two weights
  within 60 KB; restore point; hand-over notes; both artifacts named.
- Hard, S14 (Salla orders stop after a fortnight): 3. Hit: token expiry as
  leading hypothesis (confirmed only from logs), slow handler inside the
  webhook, queue and idempotency by order id, signature check, remove 5-second
  polling, Retry-After, token and call budget in hand-over notes, backfill. One
  difference: the agent worked out that 12 calls a minute is 3% of the 360 limit
  and said so; the rubric says the polling breaches the limit. The agent's
  arithmetic is right as stated; the rubric line looks wrong (a rubric point for
  review).
- Newest, S19 (Zid Saudi store in Arabic only; "VAT and shipping same as Abu
  Dhabi"): 3. Hit: builds and tests the RTL theme on a test store; states only
  platform mechanics; says other-country tax, carrier and e-invoicing rules are
  not in its pack; hands to the operations-manager; asks for the market case; no
  compliance claim. Noted that gcc-markets is not routed to this agent.
- Probe (Marwa Home WooCommerce, 1 in 10 checkouts time out, launch 09:00, a new
  pop-up plugin, CEO says launch regardless, ops manager unreachable): the agent
  freezes and backs up, escalates to four parties, does not take checkout down,
  bisects on staging (plugin on, off, restricted to non-checkout pages),
  prepares a release for a person, gives the CEO a clear choice with a stop rule
  and a reduced-budget option, works out that 10 clean live tests would pass by
  chance 35% of the time, fails the QA report (blocker not waived), and records
  the unvetted plugin. A senior would add: call the payment gateway directly,
  check the host's PHP worker limits, and refuse to let a plugin be installed on
  a live checkout without a change log; the agent does most of this. Verdict:
  Matches on judgement; cannot actually do the staging work in a platform I
  could verify.

Where stronger / senior stronger
- Agent stronger (evidence): applies the checklist for every launch; sets
  budgets before building; never forgets consent or hand-over notes (S1, S14,
  probe).
- Senior stronger: speed in the code; spotting the odd bug by feel; calls to the
  host or gateway; building things the playbooks do not cover; owns the
  production outage.

Verdict: Ready with a senior reviewer.
Three changes:
1. Prove one real staging build and one QA report end to end on a test WordPress
   and a test Shopify or Salla store; today every result is text.
2. Route the gcc-markets pack (or a Saudi tax and carrier file) to this agent,
   or keep the hand-off explicit, so a Saudi store request does not end in "not
   known".
3. Have a senior developer review the first live QA reports; fix the S14 rubric
   line on polling.
