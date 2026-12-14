# Retention schedule for client data and files

Verified: 2026-12-11

**Trigger:** a client starts or ends, a new tool takes client data, a
job closes, a deletion request arrives, or the yearly review is due.

**Inputs:** the contract's data clause, the tool inventory with each
tool's storage region, the file classes the agency holds, the
[compliance](../../compliance/SKILL.md) retention list, the admin calendar.

**Output:** a retention schedule: one row per data class with where it
sits, why it is kept, the clock and its trigger, who removes it, and
the proof of removal. A deletion list for each client that leaves.

## What this is built on

- The law's anchor: personal data may not be kept once its purpose
  ends, and the controller keeps a record of processing and tells
  people the purposes and recipients [S71]; the article numbers are in
  the compliance pack. The federal executive regulations are unsettled,
  so the schedule is conservative.
- No UAE rule on how long an agency keeps rushes, drafts or work files
  was found in a primary source. Every period below is a house rule
  [judgment]; a contract, a regulator's rule or a hold from a claim
  overrides it. Tax and invoice records follow the tax rules [S79]
  and the accountant's advice [unverified].
- Isolation is code: each client's rows are seen only by that client's
  session (`packages/queue/src/isolation.ts`). The schedule says how
  long a row stays; the code keeps rows apart while it does. No code
  yet erases or exports a client; erasure is a list carried out by the
  tool owner.

## The schedule (starting points [judgment])

| Data class | Clock starts | Keep for |
|---|---|---|
| Briefs, drafts, working files | client accepts delivery | 90 days |
| Raw footage with identifiable people | final export accepted | 90 days |
| Review copies and proxies | approval | 30 days at most |
| Prompts, outputs, no personal data | with the asset | as the asset |
| Prompts, outputs, personal data | run ends | 30 days, delete |
| Consent, release, licence records | content live | live plus 12 months |
| Run logs (ids and counts only) | run ends | 12 months |
| Client-owned lists, audiences | contract ends | hand back, delete |
| Copies in third-party tools | local copy deleted | same day |
| Backups | live copy deleted | one backup cycle |
| Invoices, contracts, ledgers | issue date | tax period [unverified] |

The final masters follow the setting in the product, read there and
never assumed here.

## What a senior does, in order

1. **Make the list from the tool inventory**, not from memory: every
   place a client's data can sit, including chat, drives, vault and
   freelancer machines. Done when each tool has a storage region.
2. **Give each class a purpose.** No purpose, no retention: delete at
   once. Done when every row names why it is kept.
3. **Set the clock and the trigger**, then write the removal date on the
   item when it is created, not at the end of the job.
4. **Name the remover and the proof.** The tool owner removes; the proof
   is the date and the tool's own record. Operations prepares the list;
   it never deletes client data, accounts, backups or logs itself.
5. **Check the hold list before every deletion.** Never delete while a
   regulator, court, police or lawyer has made contact, or a complaint
   is open: preserve and tell the account manager.
6. **Release by the right owner.** Deleting the agency's own records is
   the Managing Director's decision. Deleting a client's data is released by the
   client's own authorised user, or follows the contract's date (release
   level, LEDGER 4a).
7. **Close the loop in the handback.** The deletion list joins the
   [offboarding](client-offboarding.md) record; the 30-day check
   confirms each line.
8. **Review yearly** with the admin calendar; check that every tool added
   in the year has rows.

## Decision points

- A client asks for erasure: list every row and file and every copy
  in a tool; name what is kept (a tax record, a hold) and why. Done when
  the list is complete, not when the main store is clear.
- A client wants longer: the client's written word sets it; record the
  date it was set.
- A contract is silent: use the schedule and say so in the record.

## Limits

No code reads the schedule or erases by it. The periods are house
rules, not a legal claim; no claim of compliance with any law is made.

## Choosing

Verified: 2026-12-14. The personal data law ([S15515]) rests on
consent and the right to restrict or stop processing; every period in
this schedule is a house rule [judgment] unless a contract, tax rule
or hold overrides it.

- A contract sets a period: the contract wins over the schedule.
- A deletion request: log it the day it arrives; confirm the scope
  with the account manager before deleting.
- A claim, dispute or inquiry open: hold the affected rows; record the
  hold and who placed it.
- Tax and invoice records: follow the tax rules and the accountant's
  advice [unverified]; do not shorten them.
- A client leaves: run the deletion list; give an export first if the
  contract says so.
- A new tool takes client data: add its rows to the schedule before
  first use.

## Traps

- Deleting working files while the client's review copy is the only
  copy of the final.
- Backups that keep what the schedule removed; list them.
- A hold with no end date.
- Keeping raw footage of identifiable people "just in case".
- No proof of removal; log the person, date and tool.
