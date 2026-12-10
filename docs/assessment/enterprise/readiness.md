# Can the app serve a global brand? The readiness audit (EA1)

Written 2026-12-10 for the owner (`LEDGER.md` 4ck). Fictional brands
stand in for the real ones; none is named anywhere. Nothing here
claims compliance, a certification or a regulator's acceptance.

## The answer, plainly

**Not yet, as the lead agency of a global brand's regional campaign.
Yes in part, as a Gulf content and production partner, once the first
live proofs are done.**

Of 61 requirements a global brand's teams set, 2 are Ready, 39 are
Partly and 20 are Not yet. The knowledge is deep: 26 agents, 51
packs, 53 hand-off documents, Arabic and Gulf craft. What is thin is
the proof and the corporate shell around it:

1. **Nothing has run live.** Every connector is proved on scripted
   stand-ins ("no live call was made"); the app's own Claude API key
   is deferred; no real client has been served. A global brand's
   procurement will ask for references we do not have (E4, D5).
2. **The approval model is too small.** Two kinds of person, one seat
   each. A chain of London, Dubai and legal approvers is not there
   (A2, C2, A5).
3. **The corporate shell is missing**: contracts, a DPA, insurance,
   certifications, a named on-call person (D1, D2, C9, C11, E1).
4. **Channels are missing**: Google Ads and analytics, TikTok and Snap
   ads, programmatic, CRM and app messaging, stores (B1, B3, B5,
   B12, B13).
5. **ElevenLabs commercial rights are not yet confirmed in writing**
   (A8, D6); Higgsfield output is cleared on the paid API account.

These do not all block a smaller Gulf client. The first four blockers
for a brief like the two rehearsed in this series are A2, B5, E1 and
E4 (a chain, measurement, a person on call, proof).

## How to read

- **Ready**: built, and a test or file proves it, needing nothing from
  outside. Only 2 items qualify (C1 tenant isolation, C4 audit trail).
- **Partly**: written or built, but not live, or short of what a
  global brand asks. Many "Partly" items are Partly only because no
  live call has been made.
- **Not yet**: absent, or blocked on a decision, a person or a key.
- **Evidence** names a file, a package or a test. A tool counts only
  as far as the product's own adapters use it (`packages/`,
  `skills/*/adapter*.md`). A tool only the lead's session holds
  (Postiz, Dropbox, Microsoft 365, Gmail, Supabase and Vercel
  connectors, Higgsfield's Meta and TikTok tools) is "on the account,
  not wired into the app".
- Facts about what the code does were read from the repository on
  2026-12-10, not from a run.

## The items by group and status

| Group | Items | Ready | Partly | Not yet |
|---|---|---|---|---|
| A Brand, creative | 11 | 0 | 8 | 3 |
| B Media, measure | 13 | 0 | 9 | 4 |
| C Security, data | 16 | 2 | 9 | 5 |
| D Commercial, legal | 8 | 0 | 5 | 3 |
| E Service, proof | 10 | 0 | 7 | 3 |
| F Integration | 3 | 0 | 1 | 2 |
| **All** | **61** | **2** | **39** | **20** |

Part files: `readiness-brand-and-media.md` (A, B),
`readiness-security-and-data.md` (C, F),
`readiness-commercial-and-service.md` (D, E).

## What closes the most, in order

1. Claude API key, then a live own-company run. Closes E4, E2, B6.
   Owner. Cost: model use.
2. Platform reviews (Meta, Google, TikTok). Closes B1, B5, B6, B7.
   Owner. No fee stated; weeks.
3. Approval chain and role model. Closes A2, A5, C2, B4.
   Build unit. No cost.
4. Contract, DPA, sub-processor list. Closes D1, C9, C8. A lawyer.
   US$6,000 to 25,000.
5. A named account director and crisis rota. Closes E1, E5, C12.
   A hire. US$4,000 to 10,000 a month.
6. Insurance certificate. Closes D2. A broker.
   US$2,000 to 15,000 a year.
7. Native Arabic reader. Closes A3, A4, E6. Freelance.
   US$1,000 to 3,000 a month.
8. Measurement readers (GA4, Search Console, Ads). Closes B5, B8,
   B11. Build unit. No cost.
9. ElevenLabs written answer; a plan only if it says no. Closes
   A8, D6. Owner. No spend unless needed.
10. Independent tests and certifications. Closes C11, C13. Vendors.
    US$5,000 to 60,000.

Items 1, 2, 4, 5, 6, 9 and 10 spend money or contact people: each is
the owner's decision (`CLAUDE.md`). Items 3 and 8 are build units the
lead can brief at once.

## Cost bands

Costs marked "no fee stated" come from the platform pages recorded in
`docs/owner/platform-applications.md` and `docs/owner/keys-and-
accounts.md` (read 2026-12-06 and 07). All other bands (lawyers,
insurance, tests, certificates, hires, vendors) are rough bands from
general market knowledge, not read from a page for this audit, and
may be out by a factor of two. Get quotes before any decision.

## Gaps found in packs, evals or code (for the lead, none edited)

- No pack covers a multi-party approval chain or a fast-lane holding
  statement for a crisis; `org/product.json` has no step for either.
- `skills/ppc-specialist/playbooks/programmatic.md` has no matching
  connector or adapter note; it reads as capability the app lacks.
- `skills/measurement` names GA4, offline events and mix models with
  no adapter note saying the app cannot run them (compare
  `skills/google-data/adapter-today.md`, which is honest about it).
- `skills/ecommerce` and `skills/crm-email-specialist` have no
  "adapter today" file saying which connectors exist; Mailgun and
  WhatsApp only.
- `skills/higgsfield/adapter.md` and `skills/elevenlabs/adapter-and-
  gaps.md` should state the commercial-use status from `LEDGER.md`
  4cj so an agent never promises cleared output.
- The handover says 18 agents at its top and 26 further down; the
  Costing Analyst (a 28th, `LEDGER.md` 4ch) is not yet built.
- `packages/signup/src/texts/` placeholders must be replaced before
  any client signs.

## Method and limits

Read: `CLAUDE.md`, `HANDOVER.md`, `LEDGER.md` (4o, 4bd to 4ck),
`org/product.json`, `docs/assessment/breakdown/README.md`, every
package README in `packages/`, `apps/web/src/server/` and the pages
under `apps/web/src/app`, the adapter notes in `skills/`, and the
compliance and client-assurance packs. No test suite was re-run; no
live call and no spend was made; no web page was fetched for this
audit. Where a thing was not found, the file says "not found" with
the place searched; absence in this tree is not proof it exists
elsewhere.
