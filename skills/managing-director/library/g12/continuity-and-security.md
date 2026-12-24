# Continuity, security posture and insurance (managing director)

Verified: 2026-12-14

Read when deciding what the agency must survive, what it spends to
protect itself, and what it insures. The operations manager runs the
controls (see the operations pack's security files); the managing
director owns the decisions and the sign-off. Not legal or insurance
advice; the agency's counsel and broker confirm duties and cover.

## What the managing director decides

1. The survival list: the 5 to 10 services or assets whose loss in a
   week would break the agency (client work in flight, the billing
   ledger, the client approval trail, access to ad accounts, the
   prompt library, the pack itself). Rank them.
2. Targets per item: how much data it can lose (recovery point) and
   how long it can be down (recovery time). Start: ledger and approvals
   lose at most 24 hours and are back in 8; ad-account access is
   back in 4 [judgment]. Operations proves these in a drill; see
   the restore and recovery drill in the operations library.
3. The spend (a new paid service needs the owner): security and continuity
   at 1 to 3% of revenue for a small agency, raised after an incident or
   when handling sensitive client data [judgment].
4. Sign-off: a yearly continuity review and a note in the monthly
   review; any failed drill is a risk-register item.

## Security baseline the MD signs

A baseline short enough to be done: named owner for each system;
multi-factor sign-in on email, ad accounts, banking, code and
password manager; a password manager for our own accounts only (no client
passwords);
disk encryption on every device; patching within a set time; backups
tested; access removed on the day someone leaves; clients' data kept
only as long as the contract says. Personal data duties come from
the data protection law [S6714]; the compliance pack holds the
agency's own notice and record steps.

## Incident notification route

Write the route before the incident: who declares it (operations
manager agent), who decides to tell clients (managing director
agent), when (start: client told as soon as the facts are known
and no later than 24 hours after confirming a client's data was
touched [judgment]), what the first message says (what is known,
what is not, what the client should do), and who is told outside:
check with counsel whether the regulator, the bank or the police
must be told. [unverified] Use the
[holding statement](../../frameworks/holding-statement.md).

## Insurance

- Types: professional indemnity (errors in advice or work, including
  a missed claim or infringing content); cyber (breach response,
  restoration, extortion, client claims); public liability; employer
  and statutory medical cover; directors' cover; property and
  equipment. Which are legally required varies by emirate and
  licence; the broker and the licence authority confirm. [unverified]
- Starting point: professional indemnity and cyber are the two the agency
  needs first. Set the sum insured at the largest client fee in a year times
  2, or the contract's liability cap, whichever is higher [judgment]. Match
  client contract caps (see
  [liability](../../frameworks/liability-and-insurance.md)) to cover, so the
  agency never agrees a cap above its cover.
- Read: exclusions (AI-generated content, prior acts, war and
  terrorism), retroactive date, claims-made basis, excess, who
  controls the defence, territory.
- Trap: assuming the policy covers AI-output claims; ask in writing.
  Insurer names are not recommended here; ask a licensed broker for
  quotes from several insurers licensed in the UAE.

## Choosing

- Self-insure (reserve): fits low-severity costs and a strong cash
  buffer. Not for a claim larger than the buffer. Why not for
  cyber or liability: one claim can close the agency.
- Insure: fits any large, rare loss. Why not insure everything: low
  excess cover costs more than the risk.
- Warm standby (second tool ready): fits the survival list with
  4-hour targets. Why not for all: cost; restore from backup is
  enough for slower items, as long as it was tested [S6703].
