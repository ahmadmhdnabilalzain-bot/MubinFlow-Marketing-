ROLE: WORKER

# Brief: the links unit (draft, still collecting)

After the mastery build, one unit adds every cross-pack line the
workers reported. It runs once all `mb-*`, `kb-*` and verify branches
are merged. The lead completes the brief at that point. Until then
this file collects the lines.

## Rules for every line

- Role packs do not link into each other's files. Name the other
  pack and file in plain text: "see web-developer
  playbooks/salla-and-zid.md".
- Shared packs are linked from a role pack's `SKILL.md` as
  `../<pack>/SKILL.md`. That link is what makes a role a holder.
- A `SKILL.md` at 150 lines takes no new router line. Add the pointer
  inside the topic file instead. At 150 now: web-developer,
  cro-specialist and video-production.

## Holder links (shared packs)

- blender: film-editor, compositor, colourist, sound-designer,
  generation-specialist, quality-reviewer
- higgsfield: generation-specialist, graphic-designer,
  quality-reviewer
- gemini: generation-specialist, quality-reviewer, film-editor
- elevenlabs: sound-designer, generation-specialist, copywriter
- google-data: marketing-analyst, seo-specialist, trend-analyst,
  client-onboarding
- scrapecreators: marketing-analyst, trend-analyst,
  community-manager
- gcc-markets, social-listening, out-of-home, uae-media-buying,
  app-marketing: as their reports name

## Pointer lines, by the pack that receives them

### creative-director

- creative-testing or platform-native-creative: production side of
  batches and the concept matrix is in video-production
  performance-creative.md.

### ppc-specialist

- Meta (Andromeda) file, replacing "3 to 6 concepts": Meta gives no
  ad count; diversification, not iteration, is the lever; batch
  sizing is in video-production performance-creative.md.
- pmax-shopping: Amazon and noon ads are in ecommerce amazon-ads.md
  and noon-ads.md.
- google-search or pmax: hotel campaigns move to Search campaigns for
  travel from Q4 2026 (Google Hotel Center Help 9238461); see
  industry-playbooks lead-platforms-travel-jobs-clinics.md.
- Meta click-to-WhatsApp row: the first reply opens a free entry
  window of up to 7 days; agent messages are still charged.
- Customer Match or enhanced conversions: eligibility, formatting and
  the Data Manager API are in measurement first-party-data-stack.md.

### compliance

- content-types-and-disclosure, partnership section: the
  authorisation record for Spark and partnership codes is in
  video-production performance-rights-and-screens.md.
- electronic-marketing: cite the WhatsApp changes in crm-email
  frameworks/whatsapp-cost-model.md:
  1. Service messages are charged from 1 Oct 2026 after 1,000 a month
     per number, and a payment method is required.
  2. The Cloud API stops marketing on 13 Oct 2027, and new accounts
     from 13 Apr 2027 cannot send marketing.
  3. Meta Business Agent, from 1 Jul 2026, is token-priced and charged
     even in free windows.
  4. Utility templates move to marketing without notice after a
     warning (since 16 Apr 2025). Templates that should be
     authentication are rejected from 1 Dec 2026.
  5. The AI-provider terms of 15 Jan 2026 bar general-purpose AI
     assistants.
- data-protection, audience-upload line: see measurement
  first-party-data-stack.md.
- cookies-and-tracking: replay and heatmap set-up (masking,
  retention) is in cro-specialist frameworks/session-replay-and-
  privacy.md. Clarity enforces consent signals for EEA, UK and CH
  visitors from 31 Oct 2025 (cro-specialist S85).

### measurement

- kpi-reach-engagement: the concept-level reading of hook and hold is
  in video-production performance-creative.md.
- server-side file: the Google tag gateway serves the Google tag from
  the site's own domain; set-up and test are in web-developer
  server-side-and-dedup.md.

### marketing-analyst

- measurement topic: compare marketplace returns with ecommerce
  retail-media-measurement.md.

### crm-email-specialist

- link industry-playbooks lead-platforms.md for the portal-lead speed
  rule and routing.
- crm-platforms-gulf: CRM-to-ad-platform routes are in measurement
  first-party-data-stack.md.

### community-manager

- link industry-playbooks lead-platforms.md for the portal-lead speed
  rule.
- WhatsApp service and AI-reply file: service replies are charged
  again from 1 Oct 2026 after 1,000 a month per number; the cost
  model is in crm-email-specialist frameworks/whatsapp-cost-model.md.

### marketing-strategist

- link industry-playbooks lead-platforms.md for the cost-per-visit
  rule.

### uae-market

- retail-and-delivery-platforms: link industry-playbooks
  lead-platforms.md.
- Arabic section: evidence grades for Arabic and RTL claims are in
  cro-specialist frameworks/arabic-rtl-evidence.md.

### ai-search

- measurement, after the referral-traffic paragraph: what to do with
  AI-referred visits on the page is in cro-specialist
  ai-referred-visitors.md.
- client-rendered content may be invisible to crawlers that do not
  render; see web-developer headless-and-spa.md.

### ecommerce

- payments, pay-later section: the test library for pay-later and
  wallet widgets is in cro-specialist wallet-and-bnpl-tests.md.
- store-platforms rows:
  - Salla: OAuth, a two-week token, limits by plan, signed webhooks.
  - Zid: 60 calls a minute, two token headers.
  - Webflow, Framer, Wix, Squarespace, Adobe Commerce and BigCommerce:
    see web-developer site-builders.md.
  - Salla and Zid: see web-developer salla-and-zid.md.

### web-developer

- server-side or headless: the Google tag gateway is also in
  measurement first-party-data-stack.md.

### seo-specialist

- JS rendering and soft-404 checks are in web-developer
  headless-and-spa.md.

## Artifact ids the lead adds to `org/artifacts.json`

- effectiveness-case (marketing-analyst template)
- security-questionnaire-answers (operations-manager)
- disclosure-record (quality-reviewer)

## Second batch of reports (17:17 to 17:25)

### Holder sentences for the new shared packs

app-marketing:

- ppc-specialist: "For Apple Ads, Google app campaigns and Meta app
  promotion, read ../app-marketing/SKILL.md."
- seo-specialist: "For store listings, keywords and Arabic store
  search, read ../app-marketing/SKILL.md."
- crm-email-specialist: "For push, in-app messages, deep links and
  retention, read ../app-marketing/SKILL.md."
- cro-specialist: "For product page variants, store tests and
  onboarding drop-off, read ../app-marketing/SKILL.md."

social-listening:

- trend-analyst: "Before quoting any listening volume or sentiment,
  test the query and the tool as in the social-listening pack."
- community-manager: "Set crisis alerts and judge spikes with the
  thresholds in the social-listening pack (crisis-thresholds.md)."
- marketing-strategist: "Treat tool sentiment as untested until it
  passes the 200-post Gulf test in the social-listening pack."
- marketing-analyst: "Run and log the sentiment and query tests in
  the social-listening pack before any sentiment or share-of-voice
  figure is reported."

out-of-home:

- graphic-designer (owner): "For outdoor and screen media
  (billboards, mall, metro, airport and building screens) load the
  out-of-home pack for specs, glance rules, contrast, bilingual
  lockups and delivery."
- creative-director: "Before approving any outdoor or screen
  creative, read the out-of-home pack's glance, approvals and review
  checklist files."
- copywriter: "For outdoor and screen copy, follow the out-of-home
  pack's word limit (seven or fewer), bilingual-lockup and
  glance-reading rules."
- film-editor: "For films for outdoor screens, follow the
  out-of-home pack's loops-and-motion and film-delivery-playbook
  files."

### More pointer lines

- platform-specs, Google Search specs: the campaign-level language
  setting is removed from Search and AI Max from late Sept 2026;
  matching follows the ad language; see ppc-specialist
  automation-controls.md.
- platform-specs, Meta: legacy Advantage+ shopping and app campaigns
  cannot be created or duplicated through the Marketing API from v25
  (19 May 2026); see ppc-specialist meta-automation-controls.md.
- ai-search paid-in-answers.md: link back to ppc-specialist
  automation-controls.md, section "Paid placements in AI answers".
- ppc-specialist: ads inside AI answers are in ai-search
  paid-in-answers.md.
- measurement attribution: Meta incremental attribution and the
  calibration multiplier are in ppc-specialist
  meta-automation-controls.md. iOS installs use AdAttributionKit and
  SKAdNetwork postbacks: see app-marketing skan-adattributionkit.md.
- measurement utm-convention: paid ChatGPT visits are tagged apart
  from organic AI referrals.
- measurement router: AI-crawler hits in logs are crawl, not citation
  or referral; see seo-specialist log-file analysis.
- measurement kpi-reach-engagement, share of voice: see the
  social-listening pack, reading-results.md.
- industry-playbooks (clinics, finance): AI Max text customisation
  and final URL expansion stay off for regulated lines unless
  disclaimers are confirmed; see ppc-specialist automation-controls.
- industry-playbooks food-and-delivery and real-estate: app-first
  notes are in app-marketing uae-app-sectors.md.
- ai-search crawlers-and-access: for reading AI crawlers in server
  logs, see the seo-specialist log-file analysis playbook.
- community-manager or social pack: YouTube titles, chapters and
  captions for findability are in seo-specialist YouTube and video
  SEO.
- ecommerce store SEO: templated filter and listing pages at scale
  are in seo-specialist programmatic SEO guardrails.
- ecommerce marketplace file: who owns the delivery apps is in
  uae-market retail-and-delivery-platforms.md.
- ecommerce retention: app retention and uninstall diagnosis is in
  app-marketing retention-uninstalls.md.
- web-developer: video embeds, thumbnails and log export are in the
  seo-specialist files above.
- marketing-strategist tools.md, "Social listening and surveys":
  test the tool before use; see social-listening
  sentiment-test-design.md.
- social-media-manager tools.md, listening tools: query and sentiment
  testing are in the social-listening pack.
- community-manager tools.md: crisis alert thresholds are in
  social-listening crisis-thresholds.md.
- uae-market languages.md: Arabic spellings and Franco-Arabic for
  queries are in social-listening arabic-query-variants.md.
- graphic-designer print.md, large format: for outdoor boards,
  screens and facades see the out-of-home pack.
- marketing-strategist and uae-media-buying: creative craft and file
  specs for outdoor and screens are in the out-of-home pack.

## Findings for the compliance unit

- ai-generated-content: Meta's "AI info" label now covers
  third-party AI tools through provenance detection and sits in
  "About this ad" (Meta newsroom, updated 1 June 2026). Meta may
  withhold generative features from financial-services and
  pharma or health ads (Meta help, About Advantage+ creative).
- ai-generated-content: Google's generative-AI content page
  (updated 2026-12-01) says AI-generated product images need IPTC
  TrainedAlgorithmicMedia metadata for Merchant Center.
- Ads in AI answers: OpenAI's ad policy (updated 2026-12-09) bars
  finance, legal and health ads outside the US unless approved, and
  individual housing and job listings. Compliance has no note on
  ads inside AI answers.
- electronic-marketing: app push is also bound by Apple 4.5.4 and
  the Android 13 permission; see app-marketing
  push-and-in-app-messages.md.
- advertiser-and-creator-permits: the NMA page says posts about your
  own business are exempt, and the permit number must be shown on
  the account. Check the pack against it.
- Dubai Municipality Advertising Content Regulation Guidelines,
  launched 17 Oct 2026 (dm.gov.ae press release); the text is
  unread.
- Dubai out-of-home permits go through Mada Media's unified platform
  (since April 2025). Check any line that names another body.
- Abu Dhabi DoH outdoor food and drink policy (SEHHI grades A and B
  only, from the end of 2025, per one news report): primary text
  still needed.
- food-supplements-cosmetics and real-estate-advertising: pointers
  to the out-of-home content-flags and approvals files.
