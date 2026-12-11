# Steps common to every host

Read 2026-12-11. Builds on the three existing playbooks; only new
points are given. [judgment] unless tagged.

## The access flow (one flow, any host)

1. **Ask in the app's secure form**, never chat or email. The form
   names the exact permission wanted, why, and the end date.
2. **Store** the secret in the secret store, encrypted, tied to one
   client and one job; never in the repository, logs, the hand-over
   notes or a prompt.
3. **Use the narrowest form** in the order: scoped deploy token or
   folder-limited SFTP; application password; named team member;
   never the owner login.
4. **Record** what was granted, when, and the expiry in the access
   list (`access-checklist`).
5. **Expire.** Ask the client for an expiry on every token that
   allows one (cPanel, Cloudflare, Vercel do). [S1][S15][S9]
6. **Advise revocation** in the hand-over note with the exact screen
   for that host (see each host file), and verify the next day that
   the secret no longer works. Delete our copy of the secret.

## Before touching anything (all hosts)

- Record the live state: URL status, certificate expiry, a full DNS
  export, mail test result, and the current version or deployment id.
- Back up files and database; keep them off the host; restore once
  on staging and time it (existing rule).
- Do nothing live without the client's written approval of staging
  (product-policy approval point; see the service-routes study).

## DNS and SSL order that keeps mail alive

1. Export all records. List every record that is not the web (MX,
   SPF, DKIM, DMARC, verification TXT, autodiscover).
2. Change the web record only (A, AAAA or CNAME at `www`/apex); leave
   mail records as they are. Do not move nameservers and the web
   host on the same day (existing rule).
3. If nameservers must move (for example to Cloudflare for an apex
   domain [S17]), first recreate every record at the new DNS and
   compare the two zones line by line, then switch.
4. After the change, test: site from two networks, certificate chain,
   a message to a Gmail inbox showing SPF, DKIM and DMARC pass
   (existing rule).
5. Keep the old host for a week.

## Email records not broken

- A new web host does not change MX. A new DNS host drops records
  not copied: this is the usual cause of lost mail.
- SPF is one record; adding a sender merges into it (existing rule).
- Site contact forms: send through the client's mail service or a
  transactional service with its own DKIM, never from the host's
  default address, which fails DMARC alignment. [judgment]

## Rollback by host type

- Git or atomic hosts (Vercel, Netlify, Cloudflare): promote the
  previous deployment. [S10][S14][S18]
- cPanel, Plesk, WordPress: restore files from the pre-change copy;
  database only if changed.
- Shopify: publish the duplicate theme. Webflow: restore from the
  site backups in the Designer (client's hands) [unverified].
- A rollback is protective and needs no approval (existing rule).

## What needs the client's own hands (all hosts)

Creating the account, token or password; two-factor prompts;
payment and renewals; registrar and name-server changes unless the
client has delegated DNS; written approval to go live; revoking the
access afterwards.

## Hand-over

Add to `handover-notes.md`: the list of every secret created and
how to revoke it, renewal dates, and the restore steps tested.
