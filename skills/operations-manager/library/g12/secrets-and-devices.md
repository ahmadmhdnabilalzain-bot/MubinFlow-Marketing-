# Secrets, devices and network basics

Verified: 2026-12-14

Read when setting up a password manager, storing keys for agents and
tools, issuing laptops or phones, or after a leaver or a lost device.
Not legal advice; the agency's counsel confirms duties under the data
protection law [S6714].

## Rule

A secret has an owner, a vault, a rotation date and a place it is
used. If any is unknown, treat it as exposed. A person never holds
a client's login in their own memory or in chat.

## Password manager

- Choice by licence and fit. Vaultwarden is a Bitwarden-compatible
  server for self-hosting under AGPL-3.0 [S6707]: fits a team that
  can run and patch a small server; the network-copyleft licence
  matters only if you modify and offer it to others. KeePassXC is an
  offline vault under GPL [S6710]: fits one person or a shared file
  with strict rules. Paid managed services (Bitwarden cloud, 1Password)
  need the owner. Why not a spreadsheet: no access control, no audit.
- Settings to set on a self-hosted server (verify names against the
  version's docs on the day): admin page behind a token stored hashed,
  public sign-up off, invitations only, mandatory two-step sign-in,
  HTTPS only, daily encrypted backup tested as in the
  [restore drill](restore-and-recovery-drill.md). [unverified]
- Vaults for the agency's own secrets only, no client password; access by role
  (see
  [access management](../../frameworks/access-management.md)).

## Secrets for tools and agents

- Never in code, prompts, chat or documents. Use environment
  variables injected at run time, or an encrypted file. SOPS
  (Mozilla Public License 2.0) encrypts the values in a file while
  leaving keys readable, so a diff shows what changed [S6709]. age
  is a small file-encryption tool that SOPS can use as its key
  provider. [unverified]
- One key per tool and per environment; scope it to the least
  permission; set a spend cap on every AI or ad API key.
- Rotation: every 90 days for high-value keys, at once on a leaver,
  a leak or a vendor breach [judgment]. Keep a register: key, owner,
  scope, created, last rotated, where used.
- Scan repositories and logs for leaked keys before every push.
- Trap: a key pasted in a ticket. Revoke it; do not just delete the
  message.

## Devices

Disk encryption on; screen lock under 5 minutes; operating system
and browser updates within 14 days (critical within 3) [judgment];
no local admin for daily work; a managed list of apps; remote wipe
for phones that hold client apps; personal devices only through a
browser session with two-step sign-in and no downloads. Lost device:
report in the hour, revoke sessions, rotate what it held, log it.

## Network

Home and co-working networks are untrusted: use a trusted DNS, keep
the device firewall on, turn off file sharing, and use a VPN or
zero-trust tunnel for internal services. Never expose an admin page
to the internet; put it behind sign-in and an allow-list.

## Leaver steps (same day)

Disable email and single sign-on, revoke vault access, rotate every
shared secret the person knew, transfer ad-account roles, recover
devices, record all in the access review.

## Choosing

- Self-hosted vault: fits a team with an operator and backups. Not
  for a team of three with no one to patch. Why not: an unpatched
  vault server is the biggest single risk.
- Offline vault file: fits a tiny team. Why not for growth:
  conflicts and no per-person access.
- Cloud-managed vault: fits most agencies; needs the owner to pay.
