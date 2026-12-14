# Playbook: from the build sheet to the client's platform

Verified: 2026-12-10

Trigger: a signed `lifecycle-map` or `email-campaign` must be built in
the client's Klaviyo, Mailchimp, HubSpot, Zoho, Braze, MoEngage or
WhatsApp provider, or a DM tool.

Inputs: the signed artifact, `access-checklist` (who holds which
seat), the platform page for each setting, the pre-send and flow
go-live checklists.

## What the agent can and cannot reach

- It can read artifacts, search and read public pages, look at the
  client's own site with `site_look`, and send a signed campaign to
  named customers with `message_send` (consent read per customer, one
  send per key; a one-off send waits for the client's release).
- It has no connector to a CRM or email platform and no DM tool. It
  does not log in. "Build in draft inside the client's platform" in
  the pack's rules means: where the app gives a seat or a connector at
  the client's switch level, otherwise a measured check does it from the spec.
- So the build sheet reaches the platform by the operator's hands. Three
  routes, in order of preference:
  1. The client's own operator, working from the spec, with the agent
     answering questions and reading evidence.
  2. An agency-side operator (the account manager's team or a
     contractor) in a seat the client grants, named on the
     `access-checklist`.
  3. A platform partner, for Braze and MoEngage, under the client's
     contract.
- Credentials never pass through the agent or a chat. Seats are named,
  have multi-factor sign-in, and are removed the day the work ends.

## Steps

1. Pick the route and name the operator and their seat. Done when the
   `access-checklist` row exists.
2. Write the spec: one line per setting, in the order the operator
   works (account and identity, data and consent, content, journeys,
   caps and exits, test, go-live). Each line: object, setting name,
   value, why, evidence to return, done-when. Name settings, not menu
   clicks, since screens move. Platform detail:
   [Klaviyo and Mailchimp](../frameworks/platform-klaviyo-mailchimp.md),
   [Braze and MoEngage](../frameworks/platform-braze-moengage.md),
   [CRM platforms](../frameworks/crm-platforms-uae.md),
   [DM funnels](dm-funnels.md).
3. Version it: spec id, date, signed artifact version. A change after
   hand-over is a new version and a new line on the change log.
4. Brief the operator in ten minutes: what is live and what is not,
   the first-10 check, the pause owner, who to call. Done when the
   operator repeats the stop rule.
5. Receive evidence: screenshots or exports for each line, with the
   account name visible and the date. Never accept "done" alone.
6. Read back. Compare each line to its evidence; mark match, mismatch
   or not shown. A flow is not live until every consent, exit, cap and
   suppression line shows match. Done when the read-back table has no
   open row.
7. Seed test: send the live build to the seed list (Gmail, Outlook,
   Yahoo, one Apple Mail, one Arabic-language phone) and read the
   headers and render. Pass: all three authentications pass; links and
   UTMs correct; Arabic reads right to left; tokens render with empty
   values; unsubscribe works in one step; the one-click header is
   present on marketing mail. Done when each seed shows pass.
8. Go-live is the client's release (LEDGER 4a) unless a standing release covers
   it ([flow go-live](../checklists/flow-go-live.md)). First 10
   enrolments and the first hour are watched; the pause owner is named.
9. After a week, a second read: counts in the platform against the
   CRM and the store; the numbers must agree within 2 per cent
   [judgment].

## Decision points

- The operator cannot match a spec line: stop, ask for the platform's
  own wording, change the spec; never accept a near match on consent,
  exit or cap.
- No operator exists: say so plainly and propose the smaller build
  that fits the person who does exist (a Mailchimp welcome flow rather
  than a six-flow Klaviyo build).
- Evidence shows a setting the spec did not mention that sends (a
  default welcome email, an auto-subscribe on import): treat it as a
  fault and fix it before go-live.

## Quality gate

Read-back table closed; seed test passed; pause owner named; change log
started; first-10 check scheduled.

## Failure modes

- Signing off from a description instead of evidence.
- A spec built from memory of a screen that moved.
- Two people editing a live flow; one operator owns edits.
- Operator seats left active after the work.

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.

## Choosing

- Seat held by the client: the agent prepares the build sheet; the
  client's user builds or releases.
- Flow with many branches: build and test in draft with synthetic
  contacts first; go live only after the go-live checklist.
- Client wants it live this week without the test: decline once with
  the reason and offer the earliest tested date.
- Platform setting unreadable (page behind a login): mark "to confirm
  on screen" with the person who can see it.
