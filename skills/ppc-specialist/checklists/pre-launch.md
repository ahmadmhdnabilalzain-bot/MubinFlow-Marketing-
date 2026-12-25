# Checklist: pre-launch

Run before asking for go-live. Each line passes or fails on evidence;
attach the evidence to the `campaign-build`. One fail means no launch.

## Commercial

- [ ] The [brief's facts at the edge](brief-edge-checks.md) are done:
      limit sum, client's figure, marginal cost, match-type ban.

- [ ] Break-even cost and return are written on contribution, with
      the source of the client's costs.
- [ ] Target CPA is at or under break-even CPA.
- [ ] Daily and monthly caps are in the build and match the plan.
- [ ] Billing is active, with a payment method that will not fail
      mid-month (screenshot of status, no card number).

## Account (Meta)

- [ ] The client's business portfolio owns the ad account, Page and
      pixel. The client pressed Connect and said yes; no partner add,
      admin invite or shared login was asked of the client.
- [ ] Ad spend is on the client's own ad account and card.
- [ ] The campaigns package only: the profile and its settings were
      checked and set, and the client's aim, post or reel, and
      destination (booking link or WhatsApp from intake) are written.
- [ ] Two-factor sign-in is on for every account we hold; for the client's
      own it is advised, never a blocker.
- [ ] Domain verified, or a reason for skipping is written.
- [ ] Account spending limit set to the agreed cap itself, no margin
      added; reset date diarised.
- [ ] Bid strategy and budget type chosen and reasoned in the build.
- [ ] Meta builds: `skills/ppc-specialist/scripts/check-meta-build.mjs
      build.json` was run; no ERROR remains and each WARN is justified in
      the build (output attached).
- [ ] TikTok, Snapchat and Google builds: `node skills/ppc-specialist/scripts/
      check-platform-build.mjs build.json` was run; no ERROR remains and
      each WARN is justified in the build (output attached).
- [ ] The performance lead has reviewed the build after that run and
      the review is on record, before any release is asked for.

## Tracking

- [ ] Primary conversion fires once per real outcome in a test, with
      the event seen in the platform's diagnostic view.
- [ ] Server and browser events de-duplicate (test result attached).
- [ ] Phone, WhatsApp and form results all reach a counted action.
- [ ] Attribution settings recorded and equal to the plan.
- [ ] Landing page main content paints in 2.5 s or less on mobile data
      ([message match](../frameworks/message-match.md)).
- [ ] Message match: each ad's offer, price and wording repeats on its
      page.
- [ ] Meta ads uploaded a working day early for review.

## Build

- [ ] Names follow the naming convention.
- [ ] Locations, languages and schedule match the plan.
- [ ] Every ad has a final URL with UTM and a working destination.
- [ ] Copy matches the signed-off `copy-deliverable`; creative matches
      the signed-off `design-deliverable`.
- [ ] Negative keyword lists are attached where search is bought.
- [ ] Brand and competitor terms are in their own campaigns.

## Policy

- [ ] Sector rules checked (clinic, property, finance, alcohol, tax).
- [ ] Required licence or permit numbers, and the client's approval
      where the sector needs it, are on record and in the ad or page.
- [ ] No personal-attribute targeting or wording.
- [ ] Consent basis is recorded for any customer-list audience.

## Control

- [ ] Campaigns are uploaded paused; the client's release on the
      campaign screen (at level 2, the released paid plan that names
      the campaign) and the unpause time are recorded.
- [ ] Alert or daily check is scheduled for hours 4, 24 and 72.
- [ ] Rollback is written: what to pause first, and who is told.
