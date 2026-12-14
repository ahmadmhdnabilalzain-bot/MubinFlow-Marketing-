# Zoho CRM reference: modules, API credits, workflows

Verified: 2026-12-13; assignment and duplicate settings 2026-12-14

Zoho CRM is common with UAE firms that already use Zoho One. This file
holds what a builder checks inside it. Paid editions "need the managing-director
agent";
the free edition is limited to a few users and low API credits.

## When to use, and when not

Use to spec an integration or audit a Zoho account. Not for edition
prices or feature lists on the day: read Zoho's page then.

## Modules and names [S6113]

- Standard modules: Leads, Accounts, Contacts, Deals, Forecasts,
  Activities, plus custom modules. Every module, field and related
  list has an `api_name`; use it in integrations, never the label.
- An api name is letters, digits and underscores, starts with a
  letter, has no two underscores in a row and does not end with one.
- Leads convert to Contacts, Accounts and Deals; the convert call
  costs five credits [S6112].
- Scopes are per area (for example `ZohoCRM.settings.modules.READ`);
  give an integration the least it needs.

## Credits and concurrency [S6112]

- Credits per rolling 24 hours: free 5,000; standard 50,000 plus 250
  per user (cap 100,000); professional 50,000 plus 500 per user (cap
  3,000,000); enterprise 50,000 plus 1,000 per user (cap 5,000,000);
  ultimate unlimited cap. Add-on credits exist.
- One credit a call; the convert call five; a COQL query costs 1, 2
  or 3 by the limit set (up to 200, 1,000, 2,000 rows).
- No per-minute rule: concurrency limits (calls active at once) apply
  instead, and a few heavy calls have a sub-concurrency limit.
- Example: standard edition with 10 users gives 52,500 credits.

## Build rules: rule, start, depart, trap

1. **Fields: picklist over text.** Start: a lead source picklist that
   matches the [taxonomy](../../frameworks/lead-source-taxonomy.md).
   Trap: free text that breaks reports.
2. **Workflow rules for routing; Blueprint for process.** Start: a
   Blueprint when a stage needs mandatory fields (a quote before
   "proposal"). Depart: a small team with no process: workflow rules
   only. Trap: Blueprint on every stage, which stalls users.
3. **Lead assignment rules** by region, language and product; write the
   round-robin and the fallback owner. Start: users in one entry for
   round robin, availability on online status and shift, a named
   default user. They run for import, web form and API only, up to 25
   criteria an entry [S16204]. Trap: no fallback, or a hand-typed lead
   that no rule sees.
3a. **Duplicates.** Unique field on email first; De-duplicate scans
   take up to three fields and merge three records at a time
   [S16205]. Trap: scanning on one field.
4. **Use bulk and composite calls.** A composite request costs one
   credit [S6112]. Trap: one call per record on a 20,000 import.
5. **Zoho Campaigns and CRM sync** map consent and unsubscribes
   both ways. Trap: an unsubscribe in Campaigns that CRM overwrites.
6. **Data centre.** Zoho runs regional data centres; the account's
   domain is fixed at sign-up. Whether a UAE
   centre exists was not read today; check before promising residency.

## Choosing

- **Zoho CRM** fits a client already in Zoho One or wanting low
  per-user cost; not a client needing a deep ad-platform and ecommerce
  marketing suite, which HubSpot or Klaviyo cover better.
- **Blueprint** fits regulated or multi-step sales; not simple lead
  follow-up.

State in the brief why the choice fits and why the nearest does not.

## Quality gate

api names recorded; credits budgeted for each integration; assignment
fallback set; consent and unsubscribe sync tested; edition facts dated.
