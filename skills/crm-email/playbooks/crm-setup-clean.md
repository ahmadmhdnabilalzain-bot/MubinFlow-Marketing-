# Playbook: set up and clean a CRM

**Advice only: not a service we sell.**

Verified: 2026-12-13

Trigger: no CRM, a spreadsheet, a CRM nobody trusts, or a migration.
Choose the tool in [tools](../tools.md); model data per
[CRM data model](../frameworks/crm-data-model.md).

Inputs: current lists, sales process, forms, access, `access-checklist`
(accounts and assets granted).

## Steps

1. Interview sales and service for the real process; draw the pipeline
   with stages named by buyer evidence. Done when each stage has an
   entry test.
2. Create fields: consent per channel, source, language, lifecycle,
   value, lost reason. Done when picklists replace free text.
3. Import in order: companies, contacts, deals, with association by
   key. Test 50 rows first. HubSpot's contacts API supports batch
   create of 100 and upsert on email or a unique property [S57]; Zoho
   charges 1 credit per 10 records written [S32].
4. De-duplicate before and after import using the rules in the data
   model; hold fuzzy matches for the client's operator to confirm.
5. Normalise: mobiles to E.164 (a plus sign, country code and number,
   digits only, 15 at most [S4011]; for a UAE mobile 05x xxx xxxx
   becomes +9715xxxxxxxx, the leading 0 dropped [S4012]), keeping the
   country code a contact gave, never forcing +971 on a foreign
   number; emails lower-case, country and city picklists, company
   names trimmed. Done when a sample of 100 rows shows under 2 per
   cent errors.
6. Connect sources: web forms, WhatsApp, calls, store, ad lead forms.
   Each writes the lead-source fields; no source writes free text.
7. Automate hygiene: weekly task for stale deals, deals with no
   amount, contacts with no owner, bounced emails.
8. Train users: a one-page guide and a 30-minute session; owners log
   activity in the CRM, not in WhatsApp threads alone.
9. Plan data residency: Zoho has UAE data centres [S33], but no page
   read says CRM runs there; promise no residency until Zoho confirms in
   writing ([Zoho](../library/g6/zoho-reference.md)). The API domain must
   match the account's data centre [S53]. Done when the data map says it.

## Decision points

- Under 500 contacts and one salesperson: a simple pipeline is enough.
- HubSpot lifecycle stages move forward only unless cleared; plan
  re-qualification rules [S51].
- Import unknown-consent contacts as "no marketing" and run
  [consent](consent-and-preferences.md).

## Quality gate

Duplicate rate under 3 per cent; every deal has owner, amount, stage and
source; consent field populated for every contact.

## Output

CRM design note attached to the `lifecycle-map`.

## Failure modes

- Imports that overwrite newer data with older spreadsheet values:
  import to new fields or only fill blanks.
- Too many stages; reps skip them.

## Effort

Three to ten days by size.

## Choosing

- No CRM, under 200 contacts: a sheet and a form (see the data model).
- A CRM nobody trusts, same tool: clean in place; do not migrate dirt.
- Wrong tool: migrate with the
  [migration playbook](platform-migration.md).
- Sales will not log activity: cut fields to ten, auto-log email and
  calls, then train; not more mandatory fields.
- Dirty import: dedupe on normalised email and E.164 mobile first,
  then consent, then source.
