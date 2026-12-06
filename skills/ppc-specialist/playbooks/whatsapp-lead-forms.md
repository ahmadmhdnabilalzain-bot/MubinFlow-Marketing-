# Playbook: click-to-WhatsApp and lead-form campaigns

## Trigger

The client's funnel runs through WhatsApp, phone or an instant form
(clinics, home services, property, most UAE small businesses).

## Inputs

`paid-media-plan`, `copy-deliverable`, `access-checklist` (consent
and data-use notes), the client's reply process
(who answers, hours, speed), CRM or sheet for outcomes.

## Steps

1. Test the reply process before buying: send a message at three
   different hours and time the reply. Done when you have the median.
   If over 5 minutes in working hours, escalate: the ad will pay for
   leads nobody answers [judgment].
2. Choose the entry: click-to-WhatsApp ad (opens a chat), instant
   form (collects details in the app), or website form. Defaults:
   WhatsApp for services where speed wins (home care, clinics);
   instant forms with a review step for B2B or high-value sales;
   website forms when you need richer tracking [judgment].
3. Click-to-WhatsApp requirements from Meta's own page: a business
   account on the WhatsApp Business app or the WhatsApp Business API;
   the number connected to the Facebook Page (with you as Page admin)
   or to the business portfolio. The Page chosen in the ad set decides
   which number the campaign uses. Under the Leads objective the
   performance goal defaults to maximising conversations; traffic,
   engagement, sales and awareness can also click to WhatsApp [S110].
   Every ad needs a message template: "Start conversation" with
   greeting and suggested prompts, or a form in WhatsApp (not available
   to every account). Add an away message outside hours yourself
   [judgment]. Ads and features differ in Europe, Japan and South Korea
   [S110].
4. Instant forms: keep fields to name, phone and one qualifying
   question; add a review screen; use a higher-intent form type;
   disclosures and consent text come from the client
   ([compliance](../../compliance/SKILL.md)).
5. LinkedIn Lead Gen Forms hold up to 12 fields, 3 custom questions
   and 5 consent checkboxes [S69].
6. Optimisation: the first month optimise to chats or leads; once
   30 or more booked outcomes exist, import them and optimise to
   booked ([signals](../frameworks/conversion-signals.md)).
7. Define the lead states in the client sheet: new, contacted,
   qualified, booked, attended, lost, junk. Import weekly.
8. Cost control: set a cost per lead ceiling at stage CPA divided by
   the booked rate. Done when the ceiling is written.

## Decision points

- Reply slower than 15 minutes: do not scale; fix the reply process
  first [judgment].
- Junk rate over 40%: switch to a form with a review step, or add a
  qualifying question ([invalid traffic](../frameworks/invalid-traffic.md)).
- Calls: use call extensions (Google) with call tracking and a
  duration threshold; schedule to answer hours.

## Quality gate

A test lead reaches the client's team within 1 minute; the outcome
sheet has the lead states; consent line present.

## Output

`campaign-build` blocks for chat and form campaigns.

## Failure modes

- Chats counted as results; no one tracks bookings.
- Calling or messaging outside the window. The 9am to 6pm window is
  the law for telemarketing calls; for SMS and WhatsApp it is the
  agency's working rule [judgment] (electronic marketing file of the
  [compliance pack](../../compliance/SKILL.md)). The DNCR applies
  [S98].
- Personal data uploaded without consent [S97].
Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.

## Spend guardrail

Daily cap from the plan; pause chat campaigns when the answer rate in
working hours falls below 90% for two days [judgment].

## Effort

Half a day plus a week of outcome-sheet set-up.
