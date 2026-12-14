# Zoho CRM reference: modules, API credits, workflows

Verified: 2026-12-13; assignment, duplicate settings, credits and data
centres re-read 2026-12-14 [S17923][S17924][S17925]

Zoho CRM is common with UAE firms that already use Zoho One. This file
holds what a builder checks inside it. Paid editions need the managing-director
agent, who settles under the standing rules; the free edition has
5,000 API credits a day.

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

## Credits and concurrency [S17923]

- Credits per rolling 24 hours, counted from the start of the call:
  free 5,000; standard 50,000 plus 250 per user (cap 100,000);
  professional 50,000 plus 500 per user (cap 3,000,000); enterprise
  or Zoho One 50,000 plus 1,000 per user (cap 5,000,000); ultimate or
  CRM Plus 50,000 plus 2,000 per user, no cap. Add-on credits are
  billed monthly on what is used. Trials follow their paid edition.
- One credit a call, except: convert lead 5; insert, update or
  upsert 1 per 10 records (100 records a call, so 10 at most); tags
  1 per 50 records; send mail 20; merge records and mass owner
  change 50; mass convert 200; bulk write start 500; create a custom
  field 10; a COQL query 1, 2 or 3 by the limit set (up to 200,
  1,000, 2,000 rows).
- Deluge functions that call `zoho.crm.*` spend credits like any call;
  read the API dashboard's credits-by-application list.
- No per-minute rule: concurrency applies instead, calls active at
  once per org and app: free 5, standard 10, professional 15,
  enterprise 20, ultimate 25. Heavy calls (convert, big upserts,
  send mail, query, composite) share a limit of 10; over it the call
  fails with TOO_MANY_REQUESTS.
- The response header `X-API-CREDITS-REMAINING` appears once half
  the daily credits are used: alert on it.
- Example: standard edition with 10 users gives 52,500 credits; a
  20,000-row import in batches of 100 costs 200 calls, 2,000 credits.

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
6. **Data centre.** Zoho opened two UAE data centres, in Abu Dhabi
   and Dubai, announced 20 January 2026 [S17925]. The post names
   "a range of" products, not CRM, and the CRM developer page lists
   account domains for US, AU, EU, IN, CN, JP and Canada only
   [S17924]. Until Zoho confirms in writing that the client's CRM
   runs in the UAE, promise no residency. The account's data
   centre is fixed at sign-up and every API call must use its
   domain.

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
