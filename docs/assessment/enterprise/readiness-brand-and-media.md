# Readiness, part 1: brand, creative and media

Part of `readiness.md` (read its "How to read" first). Statuses:
**Ready** (built, and a test or file proves it, needing nothing from
outside), **Partly** (built or written, but not live, or short of what a
global brand asks), **Not yet** (absent). Cost bands are rough
(see `readiness.md`, "Cost bands").

## A. Brand and creative governance

#### A1. Brand book taken in and kept as the rule
**Partly**
- Evidence: `packages/intake-reader` reads PDFs (text and picture
  pages, right-to-left lines in order); `brand-guidelines` is a
  document shape (`org/artifacts.json`); `packages/brand-kit` builds
  a kit from a signed identity decision.
- Gap: no test on a 150-page global book; no store that checks every
  piece against the book's clauses automatically.
- Closes it: a worker builds a brand-rule check and tests it on a
  long fictional book (no cost beyond model use). Own effort.

#### A2. Approval chain across London and Dubai
**Not yet**
- Evidence: `org/product.json` has two kinds of person, `client` and
  `operator`; `apps/web/src/server/seat.ts` gives one seat per
  signed-in person; approval by silence is a window the client sets.
- Gap: no ordered chain (regional, then global guardian, then
  legal), no named approver per step, no clock per step, no
  "approved with changes" state.
- Closes it: a build unit (roles, chain, clocks, records).
  Own effort; no outside cost.

#### A3. Global platform adapted locally (transcreation)
**Partly**
- Evidence: `agents/arabic-editor`, `agents/copywriter`,
  `skills/copywriter/checklists/arabic-review.md`, packs name
  transcreation in 47 files; `skills/uae-market/languages.md`.
- Gap: no glossary or translation memory kept per brand; a native
  Gulf Arabic reader's pass over `arabic-editor` is still waiting
  (`HANDOVER.md`).
- Closes it: a person (native Gulf and Saudi Arabic reader), part
  time. US$1,000 to 3,000 a month as a freelance band; a build unit
  for a glossary store.

#### A4. Arabic and right-to-left craft in design and screens
**Partly**
- Evidence: `apps/web/src/messages/ar.json` (the screens in Arabic),
  `skills/uae-market/arabic-web-typography.md`,
  `packages/brand-kit` shapes Arabic text and outlines it.
- Gap: no native reviewer's sign-off; no test of long, mixed
  Arabic and English layouts on retail artwork.
- Closes it: the same native reader as A3; sample layout tests.

#### A5. Several sub-brands and lines under one client
**Not yet**
- Evidence: `LEDGER.md` 4o: "more than one brand per client" is out.
  Data is isolated per client, not per brand.
- Gap: a global group has many brands and a regional partner several
  outlets; each needs its own book, accounts, budget and approvers.
- Closes it: a data model change (client, brand, market) through
  contract, host, queue and screens. Own effort; a large unit.

#### A6. Markets beyond the UAE
**Partly**
- Evidence: `skills/gcc-markets` (Saudi Arabia, Qatar, Bahrain,
  Kuwait, Oman; Saudi calendar, language, licence checks);
  `skills/uae-market` is deep; the order and invoice code adds the
  UAE's 5% VAT only (`packages/signup/src/order.ts`).
- Gap: nothing outside the Gulf; a brand in 30 markets asks for
  Europe, Asia and the Americas; billing is in AED.
- Closes it: new market packs (a pack costs model use only), a
  tax and currency table in billing. For the first Gulf briefs this
  gap does not block.

#### A7. Rights: athletes, talent, music, fonts, stock
**Partly**
- Evidence: `skills/compliance/ip-and-likeness.md`,
  `people-consent-in-media.md`, `music-and-broadcast-rights.md`;
  `LEDGER.md` 4ch (licences are separate quote lines at cost).
- Gap: no rights register that ties each asset to its licence, term,
  territory and fee, and blocks use after expiry.
- Closes it: a build unit for a rights register. Licence fees are
  the client's, at cost; no extra tool cost.

#### A8. Generated pictures, film and voice cleared for paid work
**Partly**
- Evidence: the app uses the paid Higgsfield API account (the free
  plan was only the website workspace); `skills/higgsfield/
  terms-and-ownership.md` allows commercial use of outputs, so
  picture and film generation count as Ready. ElevenLabs is paid
  pay-as-you-go; written confirmation of commercial rights is
  awaited (`LEDGER.md` 4cj, email sent 2026-12-10), not expected to
  block. Lead's correction of the brief's inventory, 2026-12-10.
- Note: the same pack also lists commercial use by website plan;
  the lead should confirm it covers API outputs.
- Closes it: ElevenLabs' written answer; no spend unless it says no.

#### A9. Hero film adapted for each market
**Partly**
- Evidence: `packages/edit` (timeline, OTIO, EDL),
  `packages/edit-remote` (Blender on rented GPUs),
  `packages/finish`, `packages/delivery-profiles` (each
  placement's file rules), `packages/media-gen`,
  `skills/video-editing`, `skills/sound-designer` agent.
- Gap: no live render yet; the global master film must come from the
  brand; a new live-action shoot is a person's job.
- Closes it: a first live render on the GPU gateway (US$ tens);
  for shoots, a partner production house (client budget).

#### A10. Athlete and influencer programmes with contracts
**Not yet**
- Evidence: `LEDGER.md` 4o: paying influencers is out. Rival and
  public-figure reads exist (`packages/public-provider`), not
  creator discovery, briefing, contracting or payment.
- Closes it: a build unit and a creator-payments route; Saudi
  creator licence checks exist as knowledge
  (`skills/gcc-markets/saudi-creator-licence.md`). Own effort.

#### A11. Launch events, out of home and retail
**Partly**
- Evidence: `skills/out-of-home` (specs, approvals and permits,
  bilingual lockups); `skills/compliance/outdoor-and-site-permits.md`.
- Gap: the agent plans and specifies; people book, print, install
  and attend (`docs/assessment/breakdown/README.md`, "Route").
- Closes it: partner vendors per job, at cost on the quote line.

## B. Media, measurement and channels

#### B1. Paid media across Meta, Google, TikTok, Snap, YouTube
**Partly**
- Evidence: `packages/connect-meta` has the paid side (boost,
  campaigns, limits, spend), proved on stand-ins; connectors for
  TikTok, YouTube, Snapchat, LinkedIn, X publish and read.
- Gap: no Google Ads, TikTok Ads or Snap Ads writing connector;
  Meta app review and Google developer-token review are pending
  (`docs/owner/platform-applications.md`); no live call yet.
- Closes it: the reviews (no fee stated; weeks), then build units
  for Google, TikTok and Snap ads.

#### B2. Working beside the brand's own media agency
**Partly**
- Evidence: `paid-media-plan` and `campaign-build` documents;
  `skills/uae-media-buying`; `skills/ppc-specialist`.
- Gap: no importer for the media agency's buy files or plan
  sheets; no read-only access mode for another agency's accounts.
- Closes it: read-only access grants per platform plus a plan
  importer. Own effort.

#### B3. Programmatic, DSP, ad verification, viewability
**Not yet**
- Evidence: `skills/ppc-specialist/playbooks/programmatic.md` is
  knowledge only; no DSP connector; no verification vendor term
  anywhere in the code.
- Closes it: a DSP seat or the brand's own, plus a verification
  vendor; fees are the client's (verification is often 1 to 3% of
  media; confirm with vendors). Connector builds are own effort.

#### B4. Large-budget guardrails: limits, pacing, double entry
**Partly**
- Evidence: standing releases `budget-and-bid-limits` and
  `budget-move-limits` (`org/product.json`); every paid write goes
  through one `once` claim so it cannot run twice
  (`packages/connect-meta/README.md`); queue reserves a ceiling.
- Gap: proved on stand-ins and one ad account; no pacing test at
  seven-figure monthly spend; no four-eyes rule above a threshold.
- Closes it: a live proof on a small real account; a build unit
  for threshold approvals (links to A2).

#### B5. Web analytics, Search Console and Ads reporting
**Not yet**
- Evidence: `packages/connect-google` is read only and covers
  Places, YouTube and PageSpeed; GA4, Search Console and Google
  Ads are not on the account and have no adapter
  (`skills/google-data/adapter-today.md`).
- Closes it: the client grants GA4, Search Console and Ads access;
  build units for the three readers. API use has no fee stated;
  allow two to four weeks of access review.

#### B6. Own-channel figures (Instagram, Facebook, TikTok and more)
**Partly**
- Evidence: connectors `connect-meta`, `connect-tiktok`,
  `connect-youtube`, `connect-linkedin`, `connect-snapchat`,
  `connect-x`, `connect-gbp`; each lists the pages it was built
  from (read 2026-12-07) and says no live call was made.
- Closes it: one app review per platform and the client's sign-in;
  no fee stated; days to weeks.

#### B7. Publishing and scheduling at volume
**Partly**
- Evidence: publish operations in the same connectors; the delivery
  profile checker refuses a file off a placement's rules.
  Postiz is on the account but is research only
  (`docs/research/s4-sa-automation-tools.md`), not used by the app.
- Closes it: live proof per platform; decide whether Postiz stays
  out (`LEDGER.md` 4aq: no outside workflow tool inside the product).

#### B8. Attribution, incrementality, brand lift, mix models
**Partly**
- Evidence: `skills/measurement` (attribution, incrementality,
  benchmarks, event taxonomy, offline events to GA4); the
  `marketing-analyst` agent.
- Gap: method only. No tool runs a geo test, a lift study or a mix
  model; each needs the client's data and often a vendor.
- Closes it: a vendor or the client's data team for lift studies
  (US$10,000 and up per study); open-source mix models need a build
  unit and 2 to 3 years of the client's data.

#### B9. Listening and crisis watch in near real time
**Partly**
- Evidence: `skills/social-listening` (Arabic query variants,
  crisis thresholds, record sheet); `agents/trend-analyst`;
  `packages/watch` raises alerts on the machine's own health, not
  on social signals; ScrapeCreators is on free credits.
- Gap: no always-on feed of mentions; the worker runs in ticks.
- Closes it: a listening vendor or a paid scrape plan (from
  USD 47 for 25,000 credits, `docs/owner/keys-and-accounts.md`),
  a watch loop, and a person on call for a crisis (E1).

#### B10. Reporting to local and global leaders
**Partly**
- Evidence: `skills/measurement/reporting-cadence.md`; client
  `figures` screen and operator `health` and `costs` screens
  (`apps/web/src/app`); report documents in `org/artifacts.json`.
- Gap: no export to the client's BI tool, no scheduled PDF to a
  distribution list, no London-format report template.
- Closes it: a build unit for export and a scheduled send.

#### B11. Local search, maps and the website
**Partly**
- Evidence: `agents/seo-specialist`, `agents/web-developer`,
  `packages/connect-gbp` (posts, reviews, figures) and Places reads
  in `packages/connect-google`; `skills/google-data`.
- Gap: no Search Console (B5); no live proof; stores in bulk
  (hundreds of outlets) untested.
- Closes it: B5, plus a bulk-outlet test. Own effort.

#### B12. CRM journeys for app members (CRM, push, in app)
**Not yet**
- Evidence: `agents/crm-email-specialist` and the `lifecycle-map`
  document are written; sending is Mailgun for email
  (`packages/connect-email`) and WhatsApp templates
  (`packages/connect-whatsapp`), each only to people with consent
  on record. No CRM or app-messaging connector (HubSpot,
  Salesforce, Braze, or similar) exists.
- Closes it: connector builds for the client's CRM; a loyalty
  app's push and in-app need the client's engineering team.

#### B13. Retail and e-commerce links
**Not yet**
- Evidence: `skills/ecommerce` is knowledge only; no store
  connector, product feed or catalogue sync in `packages/`.
- Closes it: store and feed connector builds; client grants.
