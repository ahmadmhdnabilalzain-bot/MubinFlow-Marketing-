# Legacy data migration: lists, CRM and past results

Advice only for email and CRM sends: we run no email or CRM campaigns.
Use this for past results, and for cleaning a list the client loads into
its own tool or an ad audience.

Use when a client hands over a contact list, a CRM export or past
campaign results, or moves from one CRM or email tool to another.
Pairs with
[data protection at intake](../../frameworks/data-protection-at-intake.md).

Decision rule: nothing is imported until each row has a source, a
consent basis and a dedupe key; rows without all three stay out.

Map: gate from "Before the file"; cleaning from "Cleaning"; load from
"Loading"; choice from "Choosing".

## Before the file

1. Source: where each list came from (web form, shop checkout, event
   sign-in, bought, inherited from a former agency). A bought or
   scraped list is not imported.
2. Consent basis: UAE law prohibits processing personal data without
   the owner's consent except for stated cases [S9301]; ask the client
   what the person agreed to and when. Record the wording and date.
   The adviser confirms; the agent never decides legality.
3. Platform terms: Meta's customer-list terms put the warranty on the
   uploader that rights, permissions and a lawful basis exist, and
   that opt-outs are honoured [S9300]. Email tools say the same:
   an import skips the sign-up step, so you must have verified
   permission [S9303].
4. Purpose: a list collected for service messages is not for
   promotion. Tag each row with its purpose.

## Cleaning

Run [dedupe-import.mjs](../../scripts/dedupe-import.mjs). It:
- lowercases and trims email; strips spaces from phones;
- normalises UAE mobiles to +9715XXXXXXXX (accepts 05X, 5X,
  009715X, +9715X) and flags anything else;
- finds duplicates by email, then by phone, keeping the row with a
  consent date or the latest date;
- removes rows with no consent date or with `opt_out=yes`;
- prints a report: rows in, kept, duplicates, no-consent, bad email,
  bad phone.
Own run on 2026-12-14: see the worked example. Starting point: keep
unsubscribe and bounce flags from the old tool and re-apply them;
imports do not change an unsubscribed contact back to subscribed
[S9303]. Trap: a blank column in an update import erases existing
data [S9303].

## Loading

1. Map columns to fields before loading; names must match [S9303].
2. Use a unique identifier so updates do not duplicate: email for
   contacts, company domain for companies, or a custom unique
   property [S9304].
3. Load 20 rows first, check, then the rest.
4. Keep the original file, the cleaned file and the report together in
   the client folder, with access limited to the account team.
5. Past results (spend, leads, sales): import as a dated table with
   the source system named; flag any figure the client cannot trace.
   Never merge two sources into one total without saying so.

## Choosing

- Full clean and load: list over 500 rows, any CRM move, any list the
  client calls "old".
- Manual review: under 200 rows from a form the client can show; the
  script still runs, then the agent reads the report.
- Do not migrate: no consent record and no way to ask people again.
  Near alternative "send one opt-in email first": only when the
  original basis allowed contact for that purpose; else it is itself
  unsolicited.
- Do not migrate sensitive categories (health, finance) into an
  email tool without the adviser's written sign-off.
Trap: merging two lists to "grow" the audience; each keeps its own
basis, and the weaker consent governs the merged row.
