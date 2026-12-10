# Mastery audit, performance group: part 2, cro, web and performance lead

Read 2026-12-10. Index: `mastery-audit-performance.md`. For each
role: its job, the bar, what the pack holds, the gaps ranked, and
for each gap what to add, where, first sources, size.

Sizes: one unit is about 150 minutes. Source dates are the day read.

## 4. cro-specialist

**Job.** CRO audits, funnel analysis, research, landing page specs,
hypotheses, test design and readouts, forms and chat flows, store
conversion; signs `cro-audit`, `experiment-plan`, `landing-page-spec`,
`assessment-conversion`.

**The bar.** Senior CRO at the strongest agencies pairs statistics
(sequential tests, low-traffic methods) with research, and in 2026
adds personalisation, AI-agent and AI-referred visitors, privacy-
safe replay under local law, and Arabic and RTL evidence.

**Held today.** 14 frameworks (test statistics, sequential,
benchmarks and lead quality, form evidence, offers and dark
patterns, page speed), 10 playbooks (low-traffic, forms and lead
flows, store). Optimizely, Statsig, GrowthBook, Clarity, Hotjar and
VWO named. RTL appears in 12 files. Strong; the specific gaps are
small.

### Gap 4.1 (rank 15): AI-era CRO and Arabic evidence. Size 1

- Visitors arriving from AI answers and agents that fetch and act:
  landing pages written for both a person and an agent (see
  `ai-search/ai-agent-readiness.md`; reference it, do not repeat).
- Personalisation at small scale: when it beats a test, how to hold
  out a control, consent limits under the UAE data law.
- Session replay and heatmap use under `compliance/data-protection`
  and `cookies-and-tracking` (masking, retention).
- Arabic and RTL evidence: published studies of Arabic form,
  reading pattern and trust cues are thin; the pack should say which
  claims have a source and which are practice. Start from Baymard
  and Nielsen Norman on RTL, and the Arab-region studies they cite.
- Wallet and buy-now-pay-later testing (Tabby, Tamara, Apple Pay
  appear in `ecommerce`): add a test library keyed to them.

## 5. web-developer

**Job.** Landing pages, WordPress, Shopify and WooCommerce builds,
tracking and consent, forms to CRM and WhatsApp, QA, technical SEO
changes, Core Web Vitals, bilingual RTL, domains and hosting;
signs `landing-page-build`, `qa-report`, `assessment-website`.

**The bar.** A senior builds on whatever the client runs: the
platforms of the Gulf included, headless stacks, no-code builders,
and understands how rendering choices affect tracking, SEO and INP.

**Held today.** 14 frameworks (accessibility AA, consent and data
layer, server-side and de-duplication, performance budget, security
basics, auto-fix limits, staging and rollback), 15 playbooks
(WordPress, Shopify, WooCommerce, bilingual RTL, tracking). Strong
on the three platforms named.

### Gap 5.1 (rank 8): GCC store platforms and builders. Size 1

No hits for Salla or Zid (the two leading Saudi platforms, and
used by UAE sellers who sell into Saudi Arabia), none for Webflow,
Framer, Wix, Squarespace, Adobe Commerce or BigCommerce.
Add playbooks `salla-and-zid.md` and `site-builders.md`, plus a
choice table in `build-choice.md` and `ecommerce/store-platforms.md`
(that file belongs to unit 4's pack; coordinate the table there).
Start from: Salla and Zid developer docs, Webflow and Shopify docs
(read in the unit); Saudi e-commerce law pointers in `compliance`.

### Gap 5.2 (rank 13): headless stacks, SSR, INP. Size 1

Add `headless-and-spa.md`: Next.js, Astro and similar; server and
client rendering and what each does to crawling, tags and consent;
INP causes in framework apps; hydration errors that break pixels;
edge hosting and caching; preview environments; Arabic fonts and
RTL in component libraries. The `core-web-vitals.md` playbook is the
anchor; do not duplicate it.

### Gap 5.3: Google tag gateway. Fold into 5.2, small

A trade page names the Google tag gateway (measured recovery of
signals). Read the Google page; add to `server-side-and-dedup.md`.

## 6. performance-lead

**Job.** Judges and decides: budget allocation and pacing, KPIs and
stop-losses, launch gates, the weekly review, diagnosis, scaling,
measurement and automation governance; signs `optimisation-plan`,
`budget-allocation`, `plan-signoff`.

**The bar.** At the best agencies the lead owns blended return
across every paid channel including those that are not search or
social: marketplaces, quick commerce, out-of-home, connected TV,
audio and creators; reads an MMM or geo test; and has a view of
what to say to a platform rep.

**Held today.** 12 frameworks (marginal returns, blended against
platform, unit economics, forecasting ranges, seasonality and
auction, creative lever, automation governance, platform-rep
advice) and 13 playbooks; strong judgement content, worked examples.

### Gap 6.1 (rank 11): allocation across the new channels. Size 1

No hits for retail media, connected TV or digital out-of-home in
the pack. After units 4 and 10 exist, add `frameworks/channel-
roles.md` (what each channel is for: capture, creation, closing),
update `budget-allocation` and `marginal-returns` with the new
channels' response curves and the evidence each gives, and add an
MMM-readiness test (data length, spend variation) pointing at
`measurement/incrementality.md` (Meridian and Robyn are there).

### Gap 6.2: agent governance in 2026. Small, inside 6.1

Meta states a goal of end-to-end automated campaign creation by the
end of 2026 (trade report of a business-press story; verify).
Extend `automation-governance.md` with spend caps, change logs and
a rollback rule for fully automated campaign types on any platform.

### Gap 6.3: platform rep and pitch intelligence

`platform-rep-advice.md` exists. Add a dated note per platform of the
programmes agencies are offered (beta access, credits) and how to
weigh them; refreshed each quarter. Fold into unit 11.
