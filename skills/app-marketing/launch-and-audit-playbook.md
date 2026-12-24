# App marketing: launch plan and audit playbook

Verified: 2026-12-14.

Use at the start of an app engagement, a relaunch, or a quarterly audit.
Effort: a launch plan about 2 days; an audit about 1 day. [judgment]

## Inputs

The public store listings; store console, attribution, ad account and
analytics figures the client sends in the chat (no login is taken, 4rz),
the client's goal and margin per user, and the privacy declarations.

## Launch plan (steps)

1. **Define success.** One goal event and a target cost per goal event
   from unit economics ([ecommerce](../ecommerce/SKILL.md) unit
   economics file). Done when cost per goal event has a number.
2. **Listing ready.** Advise the client, who owns the store work (4vi):
   a listing in each language the client chose (5bf), screenshots,
   preview, privacy forms ([store-listing](store-listing.md),
   [store-review-privacy](store-review-privacy.md)).
3. **Measurement ready.** Partner SDK, event plan, iOS value map,
   test installs in Developer Mode
   ([skan-adattributionkit](skan-adattributionkit.md)).
   Done when a test install appears in the partner and in the
   console within the documented delay. [S15]
4. **Links ready.** Deep links tested in five contexts
   ([deep-links](deep-links.md)).
5. **Pre-launch.** Pre-registration campaign on Google if a date is
   set [S25]; custom product pages built for each channel.
6. **Soft launch** in the UAE only, at a small budget, for 2 weeks;
   read day-1 and day-7 retention by source
   ([retention-uninstalls](retention-uninstalls.md)).
7. **Scale**: add channels one at a time (Apple Ads brand and
   category, Google, Meta), each with its own custom page or
   listing. [judgment]
8. **Messaging is the client's own task**: we sell no push or message
   service; note in the plan that any welcome push needs consent
   ([push-and-in-app-messages](push-and-in-app-messages.md)).

All spend and publishing wait for the client's release (release level,
LEDGER 4a; a standing release counts); the agent drafts and checks.
Arabic text passes the Arabic gate (`packages/arabic-check`, with its
second model check).

## Audit checklist (pass or fail on evidence)

- Name, subtitle and keyword field have no repeated words. [S9]
- Each chosen language has its localisation and own keywords.
- At least one CPP or custom listing per paid channel. [S2][S28]
- A product page test ran in the last 6 months. [S3][S29]
- Crash and ANR rates are under the Play thresholds. [S31]
- Labels and Data safety match the SDK list. [S12][S30]
- Partner installs reconcile to the store within the agreed gap
  ([attribution-partners](attribution-partners.md)).
- Deep links tested; push consent recorded.

## Worked example (fictional): Rimal Roastery

Goal: first subscription within 7 days of install. The ceiling for
cost per subscription is set from the contribution of AED 53.59 an
order and the subscriber's expected orders, agreed with Layla and
measured in the first job.
Plan: Apple Ads brand and "coffee subscription" campaigns to a
subscription CPP; Google installs campaign with a custom store
listing; Meta Advantage+ with six concepts; Eid gifting in-app event.
Everything to measure in the first real job.

## Quality gate (hand-in)
A launch plan is ready to hand in when: the goal event has a cost
ceiling with its source; both listings pass the field limits in
[store-listing](store-listing.md) and were re-read within 14 days;
a Developer Mode install reached the partner; five link contexts
pass; the Play Data safety and Apple label match the SDK list; the
soft-launch budget and stop rule are written. An audit is ready when
every checklist line is marked pass or fail with an evidence note.

## Choosing
- Brand-new app, date set: full launch plan with pre-registration.
  Not for an app already live; run the audit instead.
- Live app, falling retention: audit first, no new spend.
- Live app, new market sector: soft launch in one emirate, then
  expand.

## Failure modes

- Scaling before day-7 retention is read.
- Launch with a chosen language missing from the listing.
- Goal set as installs.

## Traps
- Starting the launch plan before the store forms are done.
- Skipping the Developer Mode install; first real data arrives 24 to
  48 hours later and hides errors.
- Hard-coding the Rimal Roastery numbers into a real client plan.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S15] [S25]
[S9] [S2] [S28] [S3] [S29] [S31] [S12] [S30].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
