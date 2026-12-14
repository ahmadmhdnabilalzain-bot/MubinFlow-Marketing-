# Salesforce reference: objects, limits, flows, when it is too much

Verified: 2026-12-13; duplicate rule settings 2026-12-14

Salesforce suits large or complex firms. The agency usually works
inside a client's org with an admin; the paid licences "need the
owner". This file is a map, not a configuration guide.

## When to use, and when not

Use to read a client's Salesforce set-up, brief the admin, or decide
whether Salesforce is too heavy. Not for the licence price on the day.

## Objects (standard, from general knowledge; not re-read today)

- **Lead**, **Account**, **Contact**, **Opportunity**: the sales core.
  A lead converts to account, contact and opportunity.
- **Campaign** and **CampaignMember**: tie people to marketing
  activity and give campaign influence reports.
- **Task** and **Event**: activities. **Case**: service.
- Custom objects end in `__c`. Field names have API names; use those.

## Limits [S6114]

- API calls per 24 hours: 100,000 plus licences times 1,000 on
  Enterprise and Professional (with API), or times 5,000 on Unlimited
  and Performance. Example: Enterprise with 15 licences, 115,000.
  Developer edition 15,000.
- 25 long requests (over 20 seconds) at once in production, 5 in
  developer and trial orgs; a 10-minute timeout; a composite request
  has one timeout for the whole.
- Calls from installed managed packages count. Over the limit, some
  calls still pass, a hard cap follows; do not plan on it.
- Monitor with the `/limits` call, the `Sforce-Limit-Info` header and
  the API usage alert in Setup.

## Build rules: rule, start, depart, trap

1. **Work in a sandbox.** Start: a sandbox copy, change sets or a
   source-controlled deployment. Trap: building flows in production.
2. **Flows, not old workflow rules.** Start: record-triggered flows
   with a documented entry, exit and fault path. Trap: two flows on
   one object firing in an order nobody wrote down.
3. **Lead routing** by assignment rules or a flow with queues; write
   the fallback [unverified: the help page rendered empty on
   2026-12-14]. Trap: duplicates created by web forms; match on
   email before creating.
3a. **Duplicate rules.** Start: Allow with an alert and the report on
   for people, Block only for system loads. API loads of an Allow
   rule need `allowSave`. Trap: EnforceSharingRules hides duplicates
   the user cannot see [S16206].
4. **Marketing connection.** Salesforce Marketing Cloud and Account
   Engagement are separate products with separate prices: needs the
   owner. Not read today.
5. **Use Composite and Bulk APIs** for imports; they cut calls
   [S6114]. Trap: a single-record loop.

## Choosing

- **Salesforce** fits a firm with complex sales, many teams and an
  admin on staff; not a small agency client, where HubSpot or Zoho
  gives the same results for much less set-up.
- **Keep Salesforce, add an email tool** fits a client already in it;
  not a reason to move them.

State in the brief why the choice fits and why the nearest does not.

## Quality gate

Work in a sandbox; every flow documented; API budget against the
24-hour limit; fallback owner; licence facts dated and not guessed.
