# Playbook: Google Ads verification and restricted sectors (UAE)

Verified: 2026-12-10

## Trigger

A new Google Ads account for a UAE client; an account asked to verify; a
client in finance, crypto, health or another restricted sector; or a
disapproval that names a policy, not a spelling.

This file covers Google's side only. UAE law and the National Media
Authority rules are in the [compliance pack](../../compliance/SKILL.md);
ad disapproval handling is in [disapproval](disapproval.md).

## Steps

1. Run advertiser verification before the first spend. In Google Ads open
   Admin, Policy, Account and start the task [S816]. Done when the
   account shows the task complete, or the date Google gave for it.
2. Match names exactly. The names on the submitted documents must match
   the payments profile, organisation name included; if not, change the
   payments profile name inside the task [S816]. UAE accounts are
   usually an organisation: expect registration documents (a trade
   licence) and a government photo ID of an authorised representative
   [S816]. Check the current list for the country on Google's page.
3. Upload each client's documents in that client's own account. Documents
   go through the Ads interface, never by email, and an agency never
   puts several advertisers' documents in one file [S816]. Done when no
   client document sits in an agency mailbox.
4. Business name and logo: Performance Max requires a business name that
   matches the domain or the legally verified name, with no promotional
   text [S821]; a Search logo is marked required in the asset spec
   [S824]. Verification is what makes the legal name available.
5. Sector gate. Before building, name the sector in the plan and check the
   policy page for it. The agent never "tests" a restricted claim to see
   whether it passes. Sectors that need Google certification or a
   licence proof include crypto and complex speculative products
   [S814]; see below.
6. Log the policy check in the change log: sector, policy page, date read,
   result.

## Crypto, CFDs and forex aimed at the UAE

From 21 October 2026, Google allows ads for crypto exchanges and
software wallets aimed at the UAE only when the advertiser holds a licence
from one of CMA, DFSA, FSRA or VARA and is certified by Google (Google's
own process, not a claim by us). For CFDs
and rolling spot forex the list is CMA, DFSA and FSRA, with Google
certification [S814]. Local law must also be met. Google says breaches
will not lead to immediate suspension without a warning of at least 7
days [S814].

- No licence on file: do not build; tell the account manager and the
  compliance owner. Never route around it with a different country
  setting or a sister account.
- Licence held: the advertiser applies for the Google certification; keep
  the licence number and issuing authority in the client file.

The new financial services verification through an outside partner that
began in June 2026 covers European markets, not the UAE [S827]. Do not
quote it to a UAE client as a UAE rule.

## Decision points

- Health, medicines, alcohol, gambling, political and similar sectors:
  read the live policy page and the country section; do not rely on this
  file's silence. Google changes these pages monthly (late 2026 saw
  updates to healthcare, YouTube ad requirements and crypto) [S814].
- A claim that is legal in the UAE but refused by Google: the platform
  rule wins for that platform; offer another channel
  ([regulated ads](../frameworks/regulated-ads-routing.md)).
- Account suspended for "circumventing systems" after a rebuild: stop;
  do not open a replacement account. Escalate to the performance lead.

## Quality gate

Verification complete; legal name matches the payments profile; sector
policy read and logged; certification and licence proof on file for any
restricted product.

## Failure modes

- Spend started before verification and ads stopped mid-flight.
- Licence number on file belongs to a parent company, not the advertiser.
- A creator or affiliate promoting a restricted product from the client's
  account.

## Spend guardrail

No spend in a restricted sector before the licence and certification
checks are logged.

## Effort

Two hours for a standard account; two to five working days of waiting for
a certification.
