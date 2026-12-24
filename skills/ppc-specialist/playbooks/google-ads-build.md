# Playbook: Google Ads Search build, setting by setting

Verified: 2026-12-13

## Trigger

Any Google Ads Search build, with its conversion set-up, for a UAE client in
the campaigns package (LEDGER 4gr). Read this first, then [Google
Search](google-search.md) for the steps around it and [Performance Max, Demand
Gen and YouTube build](google-ads-pmax-demand-gen-build.md) for the other
types. Each setting has a Decision rule, the Default for a small UAE budget,
when to Depart, and the Trap. The client's own account and card carry the
spend (4gr).

## Inputs

Intake answers, break-even cost per lead or sale, monthly cap, the
`keyword-map`, copy in the languages the client chose (5bf), live
pages, tracking status,
verified legal name ([verification](google-policy-and-verification-uae.md)).
Sectors: cafes, salons, clinics, retail, fitness, education, home
services, B2B, property. A specific-property campaign is held until its
permit number, and the QR code where issued, are on file
([permits](../../compliance/property-advertising-permits.md)).

## 1. Goal, campaign type and network

- Decision rule: Search buys a stated need; use it first for any
  business people search for by name or need. Performance Max suits
  retail with a feed; Demand Gen builds demand
  ([PMax, Demand Gen](google-ads-pmax-demand-gen-build.md)).
- Networks: Search only at first. Search partners are a separate
  choice; read their placement report monthly [S809]. Under AED 3,000 a
  month turn partners off [judgment].
- Default: Search, Search network only, Display expansion off.
- Depart when: a brand with no search demand; then Demand Gen first.
- Trap: leaving Display expansion on; clicks arrive from pages nobody
  chose.

## 2. Structure, budget level and learning

- Decision rule: campaigns by language, location and intent, brand
  apart from non-brand ([structure](../frameworks/structure.md)).
- Budget: a day can spend up to 2 times the daily budget while the month
  stays under the monthly limit [S4255]. Plan the month cap, not the day.
- Learning: a structural change shows "Learning" for up to 7 days; ads
  keep serving; edits to budget, targets and creative never trigger it
  [S4276].
- Default: daily budget at least 10 times the expected cost per lead
  [judgment]; one campaign per language until it earns 30 conversions a
  month.
- Depart when: under AED 60 a day; one campaign, two ad groups
  ([Google Search](google-search.md)).
- Notice: from 17 August 2026 Google changed how budget-limited Target
  CPA and Target ROAS campaigns bid; expect a swing and read after 14
  days [S4255].
- Trap: three campaigns at AED 30; each starves on its own.

## 3. Conversion set-up, goals and attribution

- Decision rule: count the outcome, not the click. Primary actions drive
  bidding and reporting; secondary are only observed [S4273]. Group them
  by goal ([lead signals](../frameworks/google-lead-signals.md)).
- Default: one primary action one stage deeper than the form (a booked
  appointment or a qualified lead); a form fill is secondary until the
  client's answer is imported.
- Attribution: data-driven credit spreads value across interactions;
  last click gives all to the final one [S4274]. Use data-driven where
  offered; write the model and judge with it all campaign.
- Values: give a lead a value from break-even, then refine with
  conversion value rules (multiply by place, audience or device)
  [S4268]. Target ROAS needs a value on every conversion [S4256].
- Calls: count calls over a set length
  ([lead signals](../frameworks/google-lead-signals.md)).
- Bid status: conversion-based strategies need the right actions or they
  limit themselves [S4277].
- Trap: two primary actions for the same sale; double counting.

## 4. Enhanced conversions, consent and offline import

- Enhanced conversions send SHA-256 hashed first-party data (email,
  phone) with the conversion [S4259]. Since April 2026 the web and leads
  versions are one setting that takes data from tags, Data Manager and
  API at once [S4261].
- Method: Google tag, Tag Manager or API. Data sent by a method other
  than the one chosen may not be processed [S4260]. Conversions imported
  from Analytics goals are not supported; create a Google Ads action
  [S4260].
- Offline leads: send the GCLID with every upload; the tag collects it
  when enhanced conversions for leads is on [S4261]. A GCLID is kept 90
  days; hashed data older than 63 days is not used [S4106].
- API change: from 15 June 2026 offline import and leads uploads move to
  the Data Manager API and are blocked in the Google Ads API for
  tokens not allowlisted [S4261]. Use Data Manager for new builds.
- Consent mode: three types, `ad_storage`, `ad_user_data` and
  `ad_personalization` [S4275]. Set it when the client's site has a
  consent banner, so Google tags follow each visitor's choice; the
  banner and wording are the client's and the
  [measurement pack](../../measurement/SKILL.md).
  Use basic mode (no tag loads before a yes) until the client's lawyer
  accepts cookieless pings in writing.
- Hash on the client's side where the tag can; never send health data
  from a clinic form.
- Trap: a lead export with no GCLID; nothing can be matched.

## 5. Keywords, match types and negatives

- Match types: broad reaches related searches, phrase includes the
  meaning, exact keeps the same meaning or intent; broader match types
  capture the narrower ones [S4253]. Broad needs Smart Bidding, since
  every query is different [S4253].
- Decision rule: exact and phrase on the intent list; broad only with a
  conversion bid and negatives, after a test
  ([match types](../frameworks/match-negatives.md)).
- Priority: an identical exact keyword beats other keywords and
  Performance Max; phrase and broad share priority with search themes
  [S4253].
- Negatives do not match close variants; add plurals, synonyms and
  misspellings, in broad, phrase or exact form [S4254]. Use an
  account-level list for jobs, free, DIY and competitors you will not
  bid on [S4254].
- Default: 10 to 20 exact and phrase terms per ad group; a shared
  negative list; search-term report weekly
  ([waste review](search-term-waste-review.md)).
- Trap: broad match with a manual CPC bid; the system cannot steer it.

## 6. Location, language and audiences

- Decision rule: presence or interest by default; presence only for a
  strict service area ([Google Search](google-search.md)).
- Language: ads and pages in the same language decide matching; keep
  Arabic and English apart [S120].
- Audiences: observe first, target later. Customer Match lists lapse
  after 540 days unless 100 members are added or updated in that window
  [S4272]; consented lists only.
- Default: UAE or the emirate; observation audiences on.
- Trap: audience targeting set to "targeting" on day one; reach collapses.

## 7. Bidding strategy

- Strategies: Maximise conversions, Target CPA, Maximise conversion
  value, Target ROAS. In 2026 Google renamed the targeted forms "Target
  CPA" and "Target ROAS"; behaviour is unchanged [S4256][S4257].
- Decision rule: climb one rung at a time ([bidding](../frameworks/bidding.md)).
  Judge a Target CPA over 30 days with at least 30 conversions [S4255].
  Target ROAS for Search needs at least 15 conversions in 30 days
  [S4256].
- Default: Maximise conversions with no target for the first 30
  conversions; then Target CPA at or above the observed CPA; a Target
  ROAS only with trusted values.
- Depart when: under 15 conversions in 30 days; stay on Maximise
  conversions or manual CPC with exact terms [judgment].
- Seasonality: a seasonality adjustment is for events of 1 to 7 days
  and weak past 14 [S4105].
- Trap: a Target CPA under what the market costs; spend stops.

## 8. Ads, assets and Ad Strength

- Responsive search ads: 3 to 15 headlines of 30 characters, up to 4
  descriptions of 90, two paths of 15; double-width characters count 2
  [S4258]. Pin only legal lines; text that must show in every ad pins to
  headline 1 or description 1 [S4258].
- Two or more ads per ad group with different angles; Ad Strength
  "Good" or better [S4258]. Native Arabic, not translated
  ([Arabic copy](../frameworks/arabic-ad-copy.md)).
- Assets: sitelinks, callouts, call, location, price, lead form, business
  name and logo ([Google Search](google-search.md)).
- Claim words and clinics: [claim words](../frameworks/claim-words.md),
  [regulated ads](../frameworks/regulated-ads-routing.md).
- Trap: 15 near-identical headlines; Ad Strength lies.

## 9. Google Ads Editor, upload and change control

- Editor is a free app: download the account, change offline, upload
  [S4263]. Use it for any build over 20 rows: a CSV import loads changes
  as proposals; review, then post [S4264].
- Default: build in Editor paused, review the proposed changes list,
  post, then check in the web account.
- Change control: one class of change a week; log date and reason in the
  build; budget moves of at most 20% [judgment].
- Trap: posting a CSV with the wrong ad group names; duplicates appear.

## 10. Naming, launch checks and the first 72 hours

- Name = `utm_campaign` ([naming](../../measurement/naming-conventions.md)).
- Write the build as JSON ([template](../templates/campaign-build.md))
  and the gate runs `skills/ppc-specialist/scripts/check-platform-build.mjs
  build.json`. Fix every ERROR; justify each WARN. The performance lead
  reviews, then [pre-launch](../checklists/pre-launch.md).
- First 72 hours ([launch](launch-72h.md)): hours 4, 24 and 72; approval,
  impressions, conversion tag firing, spend pace. No edits for 7 days.

## Advanced methods

- Value rules for lead quality: multiply value by emirate or by form type
  once the client's sales answers show the difference [S4268].
- Deeper-stage import: bid on the booked job, not the form [S4261].
- Exact-first with broad as a controlled test, negatives shared
  ([AI Max](ai-max-and-search-automation.md)).
- Failure modes: no negatives on broad; GA-imported goals with enhanced
  conversions [S4260]; a Target ROAS on equal values; a stale offline
  import path after June 2026 [S4261].

## Which approach fits (none is a default)

State why the chosen one fits this brief and why the near ones do not.

- Exact and phrase: fits a small budget and clear intent. Does not fit
  an account with 30 or more conversions a month and good negatives.
- Broad with Smart Bidding: fits that richer account. Does not fit a
  manual bid or no negative list.
- Maximise conversions: fits under 30 conversions. Target CPA fits 30 or
  more in 30 days; it does not fit a target under market cost.
- Target ROAS: fits trusted values and 15 or more conversions. Does not
  fit equal-value leads.
- Editor CSV: fits bulk builds. Does not fit a 5-row change.

## Quality gate

One primary action per outcome; enhanced conversions on and one method;
GCLID in every upload; negatives attached; 2 RSAs per ad group; checker
has no ERROR.

## Output

A `campaign-build` block with each setting, its reason and the checker's
output attached. Worked cases:
[clinic](../library/examples/google-build-clinic.md),
[home services](../library/examples/google-build-home-services.md).
