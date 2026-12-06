# Business continuity

Verified: 2026-12-06

Use to decide what is backed up, who can recover what and how fast.
Do not use to design client disaster recovery for their own
systems; escalate that to the account manager.

## Terms

- **Recovery time objective (RTO):** how long a component may stay in
  recovery before the business suffers [S47].
- **Recovery point objective (RPO):** the point in time to which data
  must be recovered after an outage [S48].
- Contingency planning links to incident response and recovery plans
  [S46]. Set RTO and RPO per asset class and write them down.

## Asset classes and targets [judgment]

- Client ad accounts, pages, analytics: not backed up by the agency
  (the client owns them); protect by second admins and exports.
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
  [S45]. Add recovery phone and email, enrol a spare security key and
  store backup codes; self-recovery for super admin passwords is off
  by default for most current customers [S45].
- Meta business portfolio: more than one person with full control, so
  that duties continue if one leaves [S37].
- Google Ads: if the account has one administrator, tags and access
  can be lost when that user is unavailable [S42].
- Google Business Profile: a profile needs another owner or manager
  before primary ownership can move; the primary owner cannot remove
  themselves until it moves [S44].
- Domain registrar, DNS, payment profile: owned by the client, with
  the agency as delegate; record where the primary contact sits.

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
  escalate to the account manager and use the platform's own recovery
  route; never guess passwords.

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.
