# Playbook: host and domain guidance for the client

Verified: 2026-12-20

**Trigger**: a site is approved and the client asks how to go live, or a
move is needed. The client buys and pays for the domain and hosting in
the client's own name, at any registrar or host (for example tasjeel.ae
or GoDaddy). We charge only for our work (4dy).
**Inputs**: `site-build` on staging, the zip, the client's registrar and
host names, the client's own DNS export if they have one.
**Output**: a zip with a set-up guide, and answers in the chat until the
client is live; a `site-handover` record: what we gave, the restore
point, the checks.

Related: [domains, DNS and hosting](domains-dns-hosting.md) for the
technical rules, [staging and rollback](../frameworks/staging-and-rollback.md),
[hand-over notes](handover-notes.md).

## What we do and never do

We guide. We never host, never sell, register, renew or transfer a
domain, and never edit DNS ourselves (4qt, 4rz). We never ask for, take,
store or use a client password, token or login, and we do not sign in
to a client's registrar or host. The client makes every change in their
own account, following our guide. [judgment] For a `.ae` name, transfer
is by the registrant giving the authorisation code to the new registrar,
so the client holds it; the domain is a licence, and only accredited
registrars act on it. [S222][S223]

## Steps

1. **Ask which registrar and host the client uses** and whether they
   have a host yet. No host yet: the order is delivered and closed on
   our side with the zip; the client record raises a follow-up and we
   help when they have one (4qt).
2. **Write the guide for that provider** inside the delivery zip: one action
   per step, short plain sentences, the exact button or field named as the
   screen shows it, a picture of that screen where we have one, in the
   client's chosen languages (4rx, 4nf, 5bf). Screens carry none of our own
   details (4ne). It covers every common registrar and host.
3. **Tell the client to copy every record first**: export the full zone
   (every A, AAAA, CNAME, MX, TXT, SRV and CAA) and name the registrar,
   DNS host, web host and mail host. Done when the client has saved the
   export and read it for records that are not the web: MX, SPF, DKIM,
   DMARC, verification TXT, autodiscover.
4. **Give the change list** line by line: record, old value, new value,
   reason. Done when it is short and touches web records only.
5. **Advise lowering the TTL** 72 hours ahead, to 300 seconds.
6. **Advise the order of change**: web record (A, AAAA or CNAME at the
   host name); then SSL; then redirects (http to https, with or without
   www, old URLs to new). Do not move name servers and the web host on
   the same day.
7. **Keep email alive**: leave MX, SPF, DKIM and DMARC as they are; after
   the change the client sends a message to a Gmail inbox and shares
   the headers.
8. **Test with the client**: the site from two networks, the
   certificate chain, redirects, forms and mail, Arabic and
   right-to-left, a phone. [pre-launch QA](pre-launch-qa.md) must all
   pass on the build before the zip is released.
9. **Answer in the chat** whenever the client is stuck. A stuck client
   gets the guide again with a picture, never our hands on the account.
   The live check then runs by itself (4qz).

## Decision points

- Client says they are lost: simplify the guide and add pictures; open a
  help ticket on the order (4np); never ask for the login.
- A record we cannot explain: leave it and write it in the notes.
- Client is not ready: the zip stays delivered; the order is closed on
  our side and a follow-up is raised (see [no dead ends](no-dead-ends.md)).

## Failure modes

- Advising name servers to move without copying all records: mail
  stops. Catch: step 3 and the zone comparison.
- Telling a client to change the registrant contact to fix a
  verification email. Catch: never advised; the client asks the
  registrar.
- Taking a password "just to help". Catch: never taken.

Guidance for builders, not legal advice; confirm domain rules with the
registrar.

## Choosing

- **Change DNS records only, or move name servers**: advise records only
  whenever the current DNS host can point to the new web host; name
  servers only when the client wants one console for DNS and the full
  zone has been recreated and compared line by line.
- **Apex or www as the canonical**: pick one, redirect the other with a
  301, and match it in the sitemap and canonical tags; apex needs a
  host that supports ALIAS or flattened CNAME.
- **Lower the TTL first, or accept the wait**: lower 72 hours ahead for
  any shop or booking site; a brochure site can accept a slow switch.
- **Does not fit**: registrar, ownership or transfer work. That stays
  with the client at an accredited registrar. [S222]
- **Trap**: forgetting SPF, DKIM and DMARC records when the zone is
  re-created; mail then lands in spam or bounces.
