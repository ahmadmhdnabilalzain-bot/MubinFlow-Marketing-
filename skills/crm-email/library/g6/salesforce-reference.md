# Salesforce reference: objects, limits, flows, when it is too much

Verified: 2026-12-13; duplicate rules, limits, lead object and
assignment rules re-read 2026-12-14 [S17919][S17920][S17921][S17922];
object pages re-read 2026-12-14 [S20106] to [S20112]

Salesforce suits large or complex firms. The agency usually works
inside a client's org with an admin; the paid licences are settled
by the managing-director agent under the standing rules. This file
is a map, not a configuration guide.

## When to use, and when not

Use to read a client's Salesforce set-up, brief the admin, or decide
whether Salesforce is too heavy. Not for the licence price on the day.

## Objects (each object page read 2026-12-14)

- **Lead**, **Account**, **Contact**, **Opportunity**: the sales core.
  A lead converts to account, contact and opportunity and keeps
  `ConvertedAccount`, `ConvertedContact` and `ConvertedOpportunity`.
  Company and last name (80 characters) are required to create a
  lead, so a consumer form with no company needs a placeholder value
  the admin agrees; with person accounts a null Company converts to a
  person account. `IsUnreadByOwner` marks a lead its owner has not
  touched: a free first-response signal [S17920].
- **Account** [S20106]: Name is required, 255 characters; a person
  account needs a last name (80) instead. **Contact** [S20107]: sits
  under an account; changing the account on portal contacts, update
  50 at a time and after hours. **Opportunity** [S20108]: made by lead
  conversion or direct create; a trigger that sets Stage but not
  Forecast Category gets the category tied to the stage, so set both.
- **Campaign** [S20109]: Name 80 characters; responses after the end
  date still count. **CampaignMember** [S20110]: links a campaign to a
  lead or contact, one ID only (both keeps the contact alone); its
  Status drives the read-only `HasResponded`; a repeat insert of the
  same person errors, so update by the member's own ID. The object
  exists only with the marketing feature.
- **Task** [S20111]: recurring or not is fixed at creation. **Case**
  [S20112]: Subject 255; with an auto-response rule, API-created cases
  need `SuppliedEmail`. **Event**: not re-read.
- Custom objects end in `__c`. Field names have API names; use those.

## Limits [S6114][S17919]

- API calls per 24 hours: 100,000 plus licences times 1,000 on
  Enterprise and Professional (with API), or times 5,000 on Unlimited
  and Performance, plus any purchased add-on. Example: Enterprise
  with 15 Salesforce licences, 115,000. Developer edition 15,000;
  a Full Sandbox not made from a template 5,000,000. Counted on the
  whole org, not per user. Lower licence types give less: Platform
  Starter 200 a member, Customer Community none.
- 25 long requests (over 20 seconds) at once in production and
  sandboxes, 5 in developer and trial orgs; over it the API returns
  REQUEST_LIMIT_EXCEEDED. A 10-minute timeout; a composite request
  has one timeout for the whole. Calls with a DebuggingHeader have a
  separate 1,000 a day.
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
3. **Lead routing.** An assignment rule is a list of entries run in
   order; each entry names a user or a queue, and uses a formula or
   criteria, not both [S17922]. Start: narrowest entry first, a
   queue as the last entry so no lead sits unowned. The rules page
   in Salesforce Help rendered empty on 2026-12-14, so screen
   settings are [unverified]; the metadata and API pages were read.
   Nothing on them rotates owners: build rotation in a flow
   [judgment]. Trap: a lead created through the API is not routed
   unless the call sends the assignment-rule header with a rule ID or
   `useDefaultRule` true (not both) [S17921]. Trap: duplicates
   created by web forms; match on email before creating.
3a. **Duplicate rules.** Start: Allow with an alert and the report on
   for people, Block only for system loads. API loads of an Allow
   rule need `allowSave`. Trap: EnforceSharingRules hides duplicates
   the user cannot see [S16206].
4. **Marketing connection.** Salesforce Marketing Cloud and Account
   Engagement are separate products with separate prices: the
   managing-director agent settles which, on a quote. Not read.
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
24-hour limit; fallback owner; licence facts dated and not guessed;
an API-created lead tested through the routing rule.
