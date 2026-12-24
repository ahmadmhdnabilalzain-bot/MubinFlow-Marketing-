# Business continuity

Verified: 2026-12-06

Use to decide what is backed up, who can recover what and how fast.
Do not use to design client disaster recovery for their own
systems; hand that to the account manager. A bank or insurer client's
own continuity and outsourcing duties (policy review interval, steps
before a material system change) are in the compliance pack's
[bank and insurer clients](
../../compliance/central-bank-outsourcing-and-op-risk.md), sections
"Operational Risk Management Regulation" and "Outsourcing Regulation
for Banks". Exact clauses (review interval, change steps):
[exact clauses](../../compliance/central-bank-exact-clauses.md).

## Terms

- **Recovery time objective (RTO):** how long a component may stay in
  recovery before the business suffers [S57].
- **Recovery point objective (RPO):** the point in time to which data
  must be recovered after an outage [S58].
- Contingency planning links to incident response and recovery plans
  [S56]. Set RTO and RPO per asset class and write them down.

## Asset classes and targets [judgment]

- Client ad accounts, pages, analytics: not backed up by the agency
  (the client owns them); protect by the client's own second admin and exports.
  Weekly export of campaign structure and monthly of reports.
  RTO: day 1 to regain admin; RPO one week.
- Agency work files (briefs, assets, drafts): daily backup, RPO 24
  hours, RTO four working hours.
- Tool configurations and automations: export on every change; RPO
  zero by design (exports are in the change log), RTO one day.
- Credentials and recovery codes: the password manager plus an
  offline break-glass copy held by two people; test quarterly.
- Run logs and audit trail: append-only, copied daily to storage that
  the writing account cannot delete.

## Single points of failure

Find them by asking, for every asset: who can recover it if its owner
is unreachable for a week?

- Google Workspace: more than one super admin, each a different person
  [S27]. Add recovery phone and email, enrol a spare security key and
  store backup codes; self-recovery for super admin passwords is off
  by default for most current customers [S27].
- Meta business portfolio: more than one person with full control, so
  that duties continue if one leaves [S22].
- Google Ads: if the account has one administrator, tags and access
  can be lost when that user is unavailable [S25].
- Google Business Profile: a profile needs another owner or manager
  before primary ownership can move; the primary owner cannot remove
  themselves until it moves [S26].
- Domain registrar, DNS, payment profile: the client's own. No site is
  served by us and we never edit DNS; record where the client's contact sits.

## Quarterly continuity test

1. Pick one client at random. Done when the client is named.
2. From the access log, list each asset's owner and second admin. Done
   when no asset shows a single admin.
3. Simulate the owner being unreachable: can the second admin log in
   and perform one real action? Done when it was performed.
4. Restore one file from backup and time it. Done when the time is
   compared with the RTO.
5. Log failures with owners and dates.

## Failure modes

- Backups never restored: untested backups are a hope. Detect by the
  quarterly restore.
- Two admins, same phone for two-factor: one lost phone locks both.
  Detect by listing the second factor per admin.
- Client owns the asset but the only admin is a former employee:
  hand it to the account manager, who owns the client relationship and
  the contact with the client's owner (a peer, not a report; the
  Operations Manager never contacts a client), and use the platform's
  own recovery route; never guess passwords.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
