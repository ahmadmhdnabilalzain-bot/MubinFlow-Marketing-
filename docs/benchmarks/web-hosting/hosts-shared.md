# Shared hosting, WordPress and UAE hosts

Read 2026-12-11. Principle: ask for the least access that does the
job, in the client's own account, with an end date. [judgment]

## cPanel (the common UAE shared host)

- **Access to ask for, best first.**
  1. A scoped FTP/SFTP account limited to the site folder. The panel
     sets a top-level directory and the account cannot reach outside
     it, and symlinks cannot be used to escape it. [S2]
  2. A cPanel API token for the account owner's UAPI calls, with an
     expiry date. The interface notes it is experimental, can be
     switched off by the host, and only the account owner can make,
     list, rename or revoke tokens. Token names: letters, digits,
     dash, underscore, up to 50 characters. Default expiry is one
     year and the date cannot be edited later. [S1]
  3. Git version control in the panel, for deploy-by-push. [S4]
- **Do not ask for** the cPanel login, the reseller or WHM access,
  or the registrar login. [judgment]
- **Grant.** Client creates the FTP account or token in their panel
  and enters it in the app's secure form (never chat or email).
  The token is shown once; if lost, revoke and make another. [S1]
- **Revoke.** Client deletes the FTP account or revokes the token in
  the same screen; a token can also be revoked by UAPI
  `Tokens::revoke`. Expired tokens are not removed by themselves, so
  the hand-over note says to delete them. [S1]
- **Backup first.** The panel's Backup Wizard offers a full backup
  and partial backups (home directory, databases, email forwarders
  and filters); a full backup is for moving, not for restoring a
  live account. [S3] Also copy the site files over SFTP and export
  the database; keep both off the host. [judgment]
- **Staging.** A subdomain or subfolder with noindex plus HTTP
  authentication, same PHP version as live. Many cPanel plans have
  no one-click staging; use a subdomain. [judgment]
- **DNS and SSL.** If the client's DNS is at the host, the zone
  editor holds the records; export them first. Certificates: the
  panel's AutoSSL where offered, else issue per the playbook. [judgment]
- **Email.** Mail usually lives on the same host: never delete MX,
  SPF, DKIM or DMARC records during a move; compare the zone before
  and after. [judgment]
- **Rollback.** Files from the pre-change copy; the database only if
  it changed (see `skills/web-developer/frameworks/staging-and-rollback.md`).
- **Client's own hands.** Creating the account or token; any 2FA
  prompt; renewing hosting; paying the host. The agent cannot do
  these.

## Plesk

- **Access.** Plesk XML API is open to administrators, resellers and
  customers; customer access is on by default and cannot be turned
  off, and access can be limited by IP address. [S5] Keys are made
  with the `secret_key` utility, which is admin-side. [S6]
  For a small business, ask for a Plesk subscription user limited to
  the one site plus an SFTP/FTP account, not the admin login.
  [judgment]
- **Backup, staging, DNS, revoke.** As cPanel: backup manager in the
  panel plus own off-host copy; staging subdomain; client removes the
  user or key. Plesk's own backup guide is long (S in the docs
  index: backing-up-and-restoring); the study did not read it in
  full. [unverified]

## WordPress (any host)

- **Access.** An application password for one named user with only
  the role needed (Editor for content, Administrator only if themes
  or plugins must change). It is 24 characters, shown once, can be
  used with or without spaces, and works over HTTPS only; if the
  REST index shows no authentication entry, application passwords
  are off (not HTTPS, or turned off on purpose). [S7][S8]
- **Revoke.** The client opens Users, Edit User and revokes the
  password; the list shows "last used", accurate to 24 hours, which
  helps spot dead ones. [S8]
- **What it cannot do.** The REST API with an application password
  edits content, media and users. It does not update core or install
  themes/plugins by itself on most setups; deploying a theme still
  needs SFTP or the host panel. [judgment]
- **Backup.** A plugin or host backup plus a database export and a
  copy of `wp-content`. Restore once on staging and time it
  (playbook rule). Shops: prefer reverting code and fixing data
  forward (playbook rule).
- **Staging, DNS, SSL, email, rollback.** As above and in
  `common-steps.md`.
- **Tool.** WP-CLI is MIT licensed [judgment; confirm in its
  repository]; it needs shell access, which many shared plans lack.

## UAE hosts seen (vendor claims; re-read)

- Local cPanel hosts named in listings: AEserver (from AED 19 a
  month), UAE Hosting (a standard plan at AED 45 a month, plus 5%
  VAT), Tasjeel and Buzinessware (Dubai). [S29] Prices and uptime are
  vendor or review-site claims; do not quote them to clients.
- Whether any of them holds the site inside the UAE, and what that
  means for data law, is not confirmed; make no data-residency claim
  (playbook rule).
- Most local hosts resell cPanel or Plesk, so the cPanel and Plesk
  steps above apply; check the plan allows SFTP, Git and API tokens
  before promising a deploy path. [judgment]
