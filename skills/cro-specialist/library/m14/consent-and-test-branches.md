# Consent, cookies and tests: the branches a test plan must define

Verified: 2026-12-14; Google's consent guide [S11304] and Analytics help
[S11305] re-read that day. Confirmed: the four consent types, defaults
set to denied, consent updates sent where the choice is made, and
cookieless pings used for modelling when consent is denied. Not found on
the re-read page: `wait_for_update` [unverified, earlier reading]; also
scope defaults to the regions where a banner is shown. Read when a test
runs on a page with a consent banner, when a result looks different for
visitors who accept, or when the client asks "can we test without cookies".
Tracking limits in general sit in the measurement pack (`consent-and-privacy`,
named in plain text). This file is the test-specific part. It makes no claim
of legal compliance: the client's adviser confirms every choice against the
official UAE text of the day.

## What the law says, in practice

The UAE portal states that Federal Decree Law 45 of 2021 on personal
data is in force since 2 January 2022, bars processing without the
owner's consent except named cases, gives rights of correction and
restriction, and sets rules for cross-border transfer [S11306]. It
also states that Federal Law 15 of 2020 on consumer protection bars
suppliers from using consumer data for marketing [S11306]. Whether a
test's assignment cookie or script counts as needing consent is a
question for the client's adviser; the agent asks it, in writing,
before launch [judgment].

## Consent signals in the tools

Google's consent mode has four types: ad_storage, analytics_storage,
ad_user_data and ad_personalization; defaults can be set to denied,
and a wait_for_update value in milliseconds gives an asynchronous
banner time to answer before tags fire [unverified on the re-read
page]. Consent mode adjusts
tags and provides no banner; where consent is missing, Google fills
gaps in Analytics with modelled data [S11305]. Rule: never use a
modelled number as the primary metric of a test. For a UAE client
set basic mode (no tag loads before a yes) until the client's
lawyer accepts the cookieless pings in writing [settled].

## The branches (define all four in the plan)

1. Granted: the visitor is assigned, sees a variant and is measured.
2. Denied before the banner is answered: no test storage and no
   measurement; the visitor sees the control.
3. Denied after being assigned: stop storing; keep the variant for
   that page view only; exclude from the analysis from that point.
4. No banner (client has none): the client's adviser states the
   position; the plan records it.
Decision for each branch: what is stored, what is counted, what the
visitor sees. Write them in the experiment plan, with the tool
setting that enforces each.

## The sample is the consenting sample

Visitors who accept differ from those who decline (device, age of
visitor, source). Rule: state the test population as "consenting
visitors" in the readout; run the sample-ratio check by consent
state ([sample ratio][srm]); and read the order and revenue totals
from the shop's own server records, not from the tag, so a winning
variant is also checked on all buyers. Trap: a result from 55 per
cent of traffic applied to 100 per cent without a check.
Use the script `../../scripts/consent-reach.mjs` to turn the consent
rate into days of run time.

## Testing the banner itself

A consent banner is a page change: test wording, order of buttons
and the layout only with the client's adviser's approval; the
primary metric is the share who make an informed choice, with a
guardrail on the next step's conversion. Never use a design that
makes declining harder than accepting [judgment]; see
[offers and dark patterns][dark].

## Depart when

The consent rate is under about 40 per cent [judgment]: the test
population is too small and too selective. Use the client's notes, replays
of consented sessions and server-side before-after reads, and say
why.

## Choosing

- Shop with a banner and 70 per cent consent. Fits: assign on
  consent, read orders from server records. Does not fit: reading
  tag data alone. Near alternative: server-side assignment without
  storage: only with the adviser's written view.
- Clinic with 35 per cent consent. Fits: qualitative methods and a
  before-after. Does not fit: an A/B test. Near alternative: a test
  with a long run: biased and slow.
- Client wants to test banner colours. Fits: a plan approved by the
  adviser, a guardrail on choice quality. Does not fit: a test for
  the highest accept rate. Near alternative: none.

[srm]: ../j8/sample-ratio-diagnosis.md
[dark]: ../../frameworks/offers-and-dark-patterns.md
