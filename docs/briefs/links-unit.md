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
