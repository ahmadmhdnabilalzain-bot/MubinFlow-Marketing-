# Playbook: host and domain set-up at the client's own provider

Verified: 2026-12-11

**Trigger**: a site is approved on staging and must go live, or a move
is needed. The client buys and pays for the domain and hosting in the
client's own name, at any registrar or host (for example tasjeel.ae or
GoDaddy), and gives us access through the app's secure form. We charge
only for our work, never a mark-up on provider fees.
**Inputs**: `access-checklist` host rows, `site-build` on staging,
the DNS export, the approval of the client's owner.
**Output**: a live site with a `site-handover` record: DNS before and
after, approval reference, restore point.

Related: [domains, DNS and hosting](domains-dns-hosting.md) for the
technical rules, [staging and rollback](../frameworks/staging-and-rollback.md),
[hand-over notes](handover-notes.md).

## What we do and never do

We do, at the client's own accounts and with their approval: add or
change DNS records, set name servers where the plan needs it, set up
SSL, redirects and the web host, and keep email records working.
We never touch, at any registrar: domain ownership, registrant and
other contacts, transfer, or the authorisation code. We never buy,
renew or transfer a domain, and never keep the registrar login.
[judgment] For a `.ae` name, transfer is by the registrant giving the
authorisation code to the new registrar, so the client holds it; the
domain is a licence, and only accredited registrars act on it.
[S222][S223]

## Steps

1. **Ask for the narrowest access** in the secure form, never chat or
   email: a scoped token or a DNS-only user, with an end date. Done
   when the form names the permission, the reason and the expiry.
2. **Probe read-only.** List what the access shows. Done when the
   result is recorded as ok, limited or failed, with the reason.
3. **Copy every record first.** Export the full zone (every A, AAAA,
   CNAME, MX, TXT, SRV and CAA) to a file kept off the host, and name
   the registrar, DNS host, web host and mail host. Done when the
   export is saved and read through once for records that are not the
   web: MX, SPF, DKIM, DMARC, verification TXT, autodiscover.
4. **Write the change list** line by line: record, old value, new
   value, reason. Done when it is short and touches web records only.
5. **Client owner approves each change** in the app, before it is made,
   with the line in front of them. One approval covers one change set;
   a new change needs a new approval. [judgment]
6. **Lower the TTL** 72 hours ahead, to 300 seconds; read the old
   TTL first, and if it is over 24 hours, lower it earlier.
7. **Make the change** in this order: web record (A, AAAA or CNAME at
   the host name); then SSL; then redirects (http to https, with or
   without www, old URLs to new). Do not move name servers and the web
   host on the same day. If name servers must move, recreate every
   record at the new DNS and compare the two zones line by line first.
8. **Keep email alive.** Leave MX, SPF, DKIM and DMARC as they are.
   After the change send a message to a Gmail inbox and read the
   headers: SPF, DKIM and DMARC pass.
9. **Test**: the site from two networks, the certificate chain,
   redirects, forms and mail, Arabic and right-to-left, a phone.
   [pre-launch QA](pre-launch-qa.md) must all pass before go-live.
10. **Go live** only with the owner's written release. Watch 60
    minutes; roll back at once if a check fails (the old records are
    on file). A rollback is protective and needs no new approval.
11. **Hand over and revoke.** List every access created and the exact
    screen where the client removes it; verify next day that it no
    longer works; delete our copy of every secret. Keep the old host
    for a week.

## Decision points

- Registrar offers no scoped access: ask the client to add the records
  from our list while we watch, on a call or screen share; we never
  take the owner login. [judgment]
- A record we cannot explain: leave it and write it in the notes.
- Client is not ready at launch time: the site stays on staging;
  the job stays open (see [no dead ends](no-dead-ends.md)).

## Failure modes

- Moving name servers without copying all records: mail stops.
  Catch: step 3 and the zone comparison.
- Touching the registrant contact "to fix" a verification email.
  Catch: never touched; ask the client to do it.
- A change made before the owner approved it. Catch: step 5.

Guidance for builders, not legal advice; confirm domain rules with the
registrar.

## Choosing

- **Change DNS records only, or move name servers**: records only
  whenever the current DNS host can point to the new web host; move
  name servers only when the client wants one console for DNS and the
  full zone has been recreated and compared line by line. Never on the
  same day as the web host move.
- **Scoped token or a screen-share**: a scoped, expiring token if the
  registrar offers it; otherwise a call where the client enters the
  records while we watch. Never the owner login.
- **Apex or www as the canonical**: pick one, redirect the other with a
  301, and match it in the sitemap and canonical tags; apex needs a
  host that supports ALIAS or flattened CNAME.
- **Lower the TTL first, or accept the wait**: lower 72 hours ahead for
  any shop or booking site; a brochure site can accept a slow switch.
- **Does not fit**: registrar, ownership or transfer work. That stays
  with the client at an accredited registrar. [S222]
- **Trap**: forgetting SPF, DKIM and DMARC records when the zone is
  re-created; mail then lands in spam or bounces.
