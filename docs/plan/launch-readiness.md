# Launch readiness: the five services (4ri, 5di)

Audit of the coded path a real client takes, on branch
`claude/w-w-readiness`, 20 December 2026. Marks: **built** (code and a
passing check), **partial** (code exists, a rule or part is missing),
**missing** (nothing in code). Evidence is a file path. Dry-run output
is filed under `docs/verification/w-w/`; no paid call was made.

The check in code is `tools/launch-services.test.mjs`: it fails while
any of the five has no chat entry in the service map or no intake
path. Today it fails 11 of 18 checks (see "What the test says").

## Summary

- **Website**: partial, closest | Only service with an order flow; pays after
  the pick, not before concepts
- **Logo, cards, signatures, stamps**: missing path | Intake set and kit code
  exist; no chat entry, no order flow
- **Social content creation**: missing path | Intake set and make code exist;
  no chat entry, no order flow
- **SEO, GEO and related**: missing path | Intake set, audit and AI-visibility
  code exist; "coming" at sign-up
- **Paid ads management**: missing | No service id, no intake set,
  no chat; parts exist as libraries

Nothing launches together today: sign-up offers one service
(`MARKETING_SIGNUP_SERVICES = ["website"]`,
`packages/contract/src/marketing-intake-chat.ts:17`).

## What was run (free, nothing sent)

- **`tools/approvals-scenario.mjs`**: 9 decisions filed, 0 by a person |
  `approvals-scenario.txt`
- **`tools/scheduler-scenario.mjs`**: exit 0, no person actor filed |
  `scheduler-scenario.txt`
- **`tools/w-e2-scenario.mjs` (31 days)**: daily reminders, close on day 30 |
  `w-e2-scenario.txt`
- **`tools/website-tick.mjs` (own order)**: waits at `owner-go`; Arabic text
  is English | `website-tick.txt`
- **9 service test files**: 61 of 62 pass; 1 fails (zip guide) |
  `service-tests.txt`
- **`tools/launch-services.test.mjs`**: 7 pass, 11 fail |
  `launch-services-test.txt`

Findings from the runs:
- The only failing existing test is `tools/delivery-cli.test.mjs:59`
  ("hosting: none yet"): it expects the registrar steps; the delivery
  now says only "zip, tell us when you have a host" (4rx not met).
- `website-tick` queues an Arabic message identical to the English one
  (4rh/4rs): a gap in `packages/worker-service/src/order-texts.ts` or
  the message store.
- The tick stops at `owner-go`, a step that waits on the owner
  (`tools/lib/website-state.mjs:14`), against 4qp.

## Shared platform (applies to every service)

- **Sign-up, email OTP only**: built | `apps/web/src/app/sign-up`,
  `packages/signup`, map 4qw enforced
- **Stripe only**: partial | `packages/pay-stripe` is real;
  `packages/pay-telr` and `packages/host-prod/src/vendors.ts:29,61` still wire
  Telr (4rj)
- **Paid only by verified Stripe event**: built |
  `apps/web/src/app/api/pay/callback/route.ts`, map 4qx enforced
- **Revision rounds (two)**: built |
  `packages/marketing/src/marketing/services/rounds-meter.ts`, map 4qr
  enforced
- **Senior approvals by matter**: built | `org/approvals.json` (10 matters),
  `tools/lib/approval-run.mjs`, approvals scenario
- **Reminders every 24 hours, close at 30 days**: partial | Built in the
  scheduler (`w-e2-scenario.txt`); the website order job uses 3, 7, 14 days
  then parks (`packages/worker-service/src/website-order.ts:23`)
- **Silence rule**: built | `packages/worker-service/src/silence.ts` (pieces
  only)
- **Support page, FAQ and form (4rm, 4rt)**: missing | Only a client-side help
  widget: `apps/web/src/server/help.ts`, `components/client/help-widget.tsx`;
  no public route under `apps/web/src/app`; map 4rm missing
- **Owner dashboard, reports**: built | `apps/web/src/app/owner/*`, pdf, xlsx,
  csv in `owner/reports/page.tsx:77`
- **Cost metering**: built for orders it knows |
  `packages/marketing/src/marketing/services/meter*.ts`,
  `tools/cost-report.mjs`, `owner/costs`
- **Zip with guides for every host (4rx)**: partial | `zip-deliver.ts` and
  `zip-delivery-text.ts` carry a README only; guides exist for four providers
  in `packages/domain-connect/src/guide-*.ts` and are not in the zip
- **Formal Arabic (4rh)**: partial | Map 4rh missing; tick output above shows
  an English fallback
- **`operator` screens**: removed | no operator screen exists (4qp); the
  owner's read-only view is `apps/web/src/app/owner/*`

## 1. Website

- **Sign-up**: built | Offers `website` only.
- **Own chat and intake**: built | `app/client/chat/page.tsx`,
  `intake-chat*.ts`, `org/intake/website.json`
- **Brief read-back**: built | `tools/read-back-default.test.mjs` passes
- **Payment before concepts**: **missing** | Order is `concept`, `pick`, ...,
  `payment`, `build` (`tools/lib/website-state.mjs:14-15,37`); map 4re missing
- **Concepts within minutes**: partial | Concept and preview steps built; the
  client is told 2 days (`packages/worker-service/src/order-steps.ts`
  AUTO_STEPS), 4rp wants minutes
- **Picks and rounds**: partial | Pick step and two rounds built; 5-minute
  change window (4rn), second set of five (4rf), no third set (4rq): map
  missing
- **Production, senior approvals**: built | `org/approvals.json` creative,
  copy, build-qa; approvals scenario
- **Quality gates**: built | `tools/site-bar-check.mjs`,
  `tools/copy-gate.test.mjs`, `tools/council-gate.test.mjs`, arabic gate
- **Delivery zip with guides**: partial | `zip-deliver.ts`; no registrar or
  host guides (4rx)
- **Reminders and silence**: partial | Two systems (3/7/14 days vs daily);
  unify
- **Support page**: missing | shared
- **Dashboard, metering**: built | shared

Gaps: G-W1 payment before concepts (L); G-W2 concept timing (M);
G-W3 pick window, second set, third-set refusal (M); G-W4 `owner-go`
wait (S); G-W5 zip guides (M); G-W6 Arabic message fallback (S).

## 2. Logo, with business cards, email signatures and stamps

- **Sign-up**: missing | Listed "coming" (`MARKETING_SIGNUP_COMING`, same file
  line 23)
- **Own chat and intake**: partial | `org/intake/logo-identity.json` and a
  field set exist; no chat entry, the chat starts as `"website"`
  (`apps/web/src/server/chat-run.ts:41`)
- **Brief read-back**: partial | Generic `intake-chat-apply.ts`; not proved
  for this service
- **Payment before concepts**: missing | No order flow:
  `packages/worker-service/src/jobs-table.ts:28` has `website-order` only
- **Concepts within minutes**: partial | `packages/logo-library` marks;
  `logo-routes` artifact; no run that makes routes from a brief
- **Picks and rounds**: missing | The website flow has a `logo-job` step that
  only points at a logo; no logo pick
- **Production**: partial | `packages/business-kit` (cards `card-*.ts`,
  `signature.ts`, stamps in `types.ts`, `docx-out.ts`, `pdf-out.ts`, `idml`);
  `org/logo-package.json`; seat: creative
- **Quality gates**: partial | `gate-logo.ts` stranger test,
  `business-kit/src/gate.ts`, `card-check.ts`; `tools/logo-beat.mjs` is a paid
  judge
- **Delivery**: missing | No logo zip (files plus guide) built from an order
- **Reminders**: missing | Order job is website only
- **Support, dashboard, metering**: shared | Dashboard has no logo order to
  show

Gaps: G-L1 chat entry (S, in U1); G-L2 logo order flow, pay first,
routes, pick, rounds (L); G-L3 kit production wired to the flow (M);
G-L4 logo delivery zip and guide (M); G-L5 reminders (S, in U3).

## 3. Social media content creation

- **Sign-up**: missing | Not in the signup list nor in "coming"
- **Own chat and intake**: partial | `org/intake/organic-social.json`; no chat
  entry
- **Brief read-back**: partial | Generic only
- **Payment before work**: missing | No order flow; `org/packages.json` has
  the packages
- **First output within minutes**: partial | `packages/social-chain`,
  `social-templates`, `piece-make`, `tools/floor-social.mjs`; no order-driven
  run
- **Picks and rounds**: missing | Concept rules are website only
- **Production, approvals**: partial | `content-calendar` in the client-comms
  matter; `publishing-log`, `social-report`, `engagement-log` are in no matter
  of `org/approvals.json`
- **Quality gates**: built | `prepublish*.ts`, `copy-gate`,
  `org/social-matrix.json`, arabic gate
- **Delivery**: partial | `apps/web/src/server/content-zip.ts` (zip organised
  for any tool, 4gl); no set-up guide
- **Reminders**: missing | Website only
- **Support, dashboard, metering**: shared

Gaps: G-S1 chat entry (S, U1); G-S2 order flow (L); G-S3 approvals
for three social artifacts (S, `org/approvals.json`); G-S4 delivery
guide (S).

## 4. SEO, GEO and related services

- **Sign-up**: missing | "coming"; `org/services.json` marks it `available:
  false`
- **Own chat and intake**: partial | `org/intake/search-optimisation.json`,
  `search-keywords.json`; no chat entry
- **Brief read-back**: partial | Generic only
- **Payment before work**: missing | No order flow
- **First output within minutes**: partial | `packages/site-audit` (crawl,
  rules), `ai-visibility`, `schema-ld`, `topics`; no order-driven run
- **Picks and rounds**: missing | Audit and change set need a client approval
  step
- **Production, approvals**: built | Artifacts in the `performance` matter:
  `seo-audit`, `seo-change-set`, `ranking-report`, `keyword-map`
- **Quality gates**: partial | `org/seo-matrix.json`,
  `tools/seo-evidence.test.mjs` pass; no gate on the order
- **Delivery**: missing | Handover is a report plus a change set the client
  applies; no zip or guide, since we never host (4qt)
- **Reminders**: missing | Website only
- **Support, dashboard, metering**: shared

Gaps: G-E1 availability and chat entry (S, U1); G-E2 order flow (L);
G-E3 handover pack (M).

## 5. Paid ads management

Audited before the owner narrowed this service to paid ads; the
scheduling notes below now belong to social content.

- **Sign-up**: missing | No service id in `org/services.json` or the contract
- **Own chat and intake**: missing | No `org/intake` set, no id in
  `MARKETING_INTAKE_SERVICES`
- **Brief read-back**: missing
- **Payment before work**: missing | `service-costs.md` prices "scheduling"
  but no order
- **First output within minutes**: partial | `packages/connect-zernio`,
  `queue`, `piece-post`, `prepublish.ts`, `engine/schedule-back.ts`; account
  linking `app/client/connect`
- **Picks and rounds**: missing
- **Production, approvals**: partial | Publishing log in no approval matter
- **Quality gates**: built | `prepublish*.ts` (alt text, sizing, labels)
- **Delivery**: partial | `content-zip.ts` says the agency does not post
  (4gl); the service needs posting on the client's behalf, so 4gl and 5di
  disagree
- **Reminders**: missing
- **Support, dashboard, metering**: shared

Gaps: G-C1 define the service (id, artifacts, intake set, chat) (L);
G-C2 decide post-for-client vs hand over (lead decision, then M);
G-C3 order flow and handover (L).

## Work units (file sets do not overlap)

Order: U1 first (it adds every service id); U2 to U5 in parallel after
it; U6 to U9 in parallel after U1 and U2. Shared message file
`apps/web/src/messages/*.json` belongs to U1 only; later units add new
files under `apps/web/src/messages/arabic-records/` or ask U1.

- **U1 service map and chat entry**: M | Five ids in sign-up and intake lists,
  chat starts per order service, links between services (4rk), sign-up offers
  all five | `packages/contract/src/marketing-intake-chat.ts`,
  `marketing-intake-stages.ts`, `org/services.json`, `org/intake/*.json` (new
  scheduling set), `apps/web/src/server/chat-run.ts`, `app/client/chat/*`,
  `app/sign-up/*`, `lib/change-rules.ts`, `src/messages/*.json`
- **U2 pay first, Stripe only**: L | Payment after confirmed brief, before
  concepts, for all flows; remove Telr | `tools/lib/website-state.mjs`,
  `website-steps.mjs`, `flow-map-spec.mjs`, `flow-graph-spec.mjs`,
  `packages/signup/src/*`, `packages/host-prod/src/vendors.ts`, `config.ts`,
  `packages/pay-telr/**`, `lab/w-pay-hold-monthly/*`
- **U3 reminders and close**: M | One reminder system: every 24 hours, close
  at 30 days after payment, for every order |
  `packages/worker-service/src/website-order.ts`, `silence.ts`,
  `order-texts.ts`, `client-messages.ts`,
  `packages/marketing/src/marketing/services/client-followup.ts`
- **U4 support page**: M | Public FAQ and form, entry filed to the senior seat
  and emailed (4rm, 4rt) | `apps/web/src/app/support/*` (new),
  `server/help.ts`, `components/client/help-widget.tsx`,
  `services/help-ticket.ts`, `flagger*.ts`
- **U5 zip guides**: M | Every common registrar and host guide in the zip
  (4rx); fix `delivery-cli.test.mjs` | `services/zip-deliver.ts`,
  `zip-delivery-text.ts`, `zip-write.ts`,
  `packages/domain-connect/src/guide-*.ts`, `tools/delivery-cli.test.mjs`,
  `tools/lib/delivery-cli.mjs`
- **U6 logo order flow**: L | Pay, routes, pick, rounds, kit, zip, reminders |
  `packages/worker-service/src/logo-order.ts` (new), `tools/lib/logo-*.mjs`,
  `packages/business-kit/src/flow.ts`, `gate.ts`,
  `packages/logo-library/src/kit.ts`, `org/logo-package.json`
- **U7 social content order flow**: L | Pay, first set, rounds, approvals,
  delivery with guide | `packages/worker-service/src/social-order.ts` (new),
  `packages/social-chain/src/*`, `server/content-zip.ts`,
  `org/social-matrix.json`
- **U8 SEO and GEO order flow**: L | Audit, change set, approval, handover
  pack | `packages/worker-service/src/search-order.ts` (new),
  `packages/site-audit/src/*`, `ai-visibility/src/*`, `org/seo-matrix.json`
- **U9 scheduling and campaigns**: L | Service definition, linking, queue,
  posting, report | `packages/worker-service/src/schedule-order.ts` (new),
  `packages/connect-zernio/src/*`, `packages/queue/src/*`,
  `services/prepublish*.ts`, `org/packages.json`
- **U10 concept rules**: M | 5-minute pick window, second set of five, no
  third set, concept timing in minutes | `tools/lib/concept-*.mjs`,
  `packages/marketing/src/marketing/services/council-*.ts`, `order-steps.ts`
- **U11 approvals and the map**: S | Social and publishing artifacts in
  `org/approvals.json`; enforce 4re to 4rn in `org/ledger-map` |
  `org/approvals.json`, `org/ledger-map/4lc-4mx.json`, new tests
- **U12 owner view per service**: M | Orders, costs and quality per service in
  the dashboard | `apps/web/src/app/owner/*`, `src/owner/*`, `server/owner/*`,
  `meter*.ts`

Overlap rules: U10 and U3 both touch `order-steps.ts` / worker order
text: U10 owns `order-steps.ts`; U3 owns `order-texts.ts` only. U6 to U9
must not edit the contract; U1 owns it.

## Decisions for the lead

1. The service id for scheduling and campaigns (the test accepts
   `social-scheduling`, `scheduling` or `campaign-management`).
2. 4gl says the agency does not post; 5di sells scheduling and
   campaign management. Which holds for the service?
3. `owner-go` and `apps/web/src/app/operator`: remove or keep as the
   owner's own site only (4qp).

## What the test says

`node --test tools/launch-services.test.mjs`: website passes the chat
entry and intake checks. Logo, social content, SEO and scheduling fail
the chat entry; scheduling also fails the intake path. The chat code
starts every chat as "website" and the chat page looks for a website
order only. The test turns green when U1 lands.

## Rival gate (LEDGER 4sl)

A service launches when it takes real money. A live Stripe key is
refused while any launch service has an open or building rival row
(`packages/pay-stripe/src/launch-gate.ts`); test keys are unaffected.
`node tools/rival-gaps-index.mjs` rewrites the list of what is open.
