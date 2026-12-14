# Identity resolution and customer data platforms

Verified: 2026-12-13

A customer data platform (CDP) collects events and attributes from
many sources and sends them on. Identity resolution decides that a
web visitor, a WhatsApp number and an email belong to one person.

## When to use, and when not

Use when a client has three or more systems that hold the same
people (shop, CRM, WhatsApp, app) and reports disagree. Do not use for
one platform with one list: a CDP is cost and care for nothing. Paid
CDPs (Segment, mParticle, Braze data tools) "need the managing-director agent";
Segment's
identity page was not readable here.

## Method

1. **List the identifiers** each system holds: email, phone in E.164
   form, shop customer id, app user id, anonymous browser id.
2. **Choose the person key.** Start: a CRM contact id as the master,
   with email and phone as match keys. Trap: using email only, so a
   shared family email merges two people.
3. **Deterministic first.** Merge on an exact match of a verified key.
   Probabilistic matching (name and address likeness) is a risk to
   privacy and accuracy: not used here without the client's adviser.
4. **Merge rules and a log.** Write which record wins per field
   (latest, source-priority) and keep a merge log that can undo.
5. **Consent follows the person.** An unsubscribe on one email
   address suppresses all channels it covers; a merge never restores
   consent ([privacy duties](../../frameworks/privacy-duties.md)).
6. **Sync out** to the email tool, ad platforms and reports by
   documented fields only ([ad
   feedback](../../frameworks/conversions-to-ad-platforms.md)).

## Open-source and licence check

RudderStack's server code is under the Elastic License 2.0: free to
use and modify but not to offer as a hosted service to others, so an
agency may run it for a client's own data and may not resell it as a
service without a deal [S6122]. Read the licence on the day; the
client's adviser confirms. It was not installed or run here.

## Rules: rule, start, depart, trap

1. **Keep the CRM as the master** unless the client has a CDP already.
2. **Never merge on name alone.** Trap: two people called Mohammed
   Ali in one city.
3. **Phone numbers are normalised** to E.164 before matching; recycled
   numbers need a check ([recycled
   numbers](../../frameworks/health-reminders-recycled-numbers.md)).
4. **Test the merge on 100 records** and read the odd ones by eye.

## Choosing

- **CRM as master with scheduled sync** fits most UAE SMEs; not
  an app business with millions of events.
- **Warehouse plus reverse sync** fits an analyst-led client with a
  data team; not one with no engineer.
- **Commercial CDP** fits enterprise with many channels and apps; not
  a client who needs only email and WhatsApp.

State in the brief why the choice fits and why the nearest does not.

## Quality gate

Identifiers listed; key and match rules written; merge log exists;
consent unaffected by merges; sample of 100 read by a person.
