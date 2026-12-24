# Playbook: domains, DNS, email authentication, certificates, hosting

Verified: 2026-12-14 (Let's Encrypt, HSTS preload, Cloudflare CNAME
flattening, AWS regions and IANA .ae pages read again; S18917 to
S18921). Sender rules: read by the crm-email-specialist pack.

**Trigger**: new site or move, new sending service, mail going to spam,
certificate trouble, or domain renewal.
**Inputs**: the client's own registrar and DNS export, list of services
that send mail, the hosting plan. We guide; the client makes each
change (4rz).
**Output**: a DNS record sheet and change list for the client to apply.

## Steps

1. **Inventory first.** Export every DNS record before touching any.
   Done when the export is saved and the registrar, DNS host, web
   host and mail host are named.
2. **Domain ownership.** The client owns the registration, in their
   own registrar account, with two named contacts and a shared role
   mailbox. Never hold a client's domain in an agency account without
   a written agreement. [judgment] For `.ae`, see
   [UAE specifics](../uae.md): registration is through an accredited
   registrar. [S99]
3. **Lower the TTL** 72 hours before a move (to 300 seconds; earlier if
   the old TTL is over 24 hours);
   TTL is the number of seconds a resolver may cache a record. [S118]
   Cloud DNS guidance also says to wait before name server
   changes take effect. [S118] Done when the new TTL has been live for
   one old TTL.
4. **Make the change** (A, AAAA, CNAME, MX, TXT). A CNAME cannot sit at
   the zone apex under DNS standards; use the DNS provider's CNAME
   flattening or an A record. Cloudflare's page (updated 24 June
   2026) says flattening resolves the target to its final IP and
   returns that instead of a CNAME. [S117][S18919]
5. **CAA.** Add a CAA record naming the authorities allowed to
   issue, e.g. `0 issue "letsencrypt.org"`. [S117]
6. **Certificates.** Automate issuance and renewal; Let's Encrypt
   certificates last 90 days; subscribers may opt in to six-day
   certificates; the FAQ says these lifetimes cannot be adjusted and
   recommends renewing 90-day certificates every 60 days and six-day
   ones every three (read 2026-12-14). [S115][S18917] Lifetimes
   across the industry are shrinking. [S114] Done when renewal has
   run once without help.
7. **HTTPS and HSTS.** Redirect HTTP to HTTPS, fix mixed content, set
   HSTS. Preload only if every subdomain serves HTTPS, with
   `max-age` of at least 31536000, `includeSubDomains` and `preload`;
   removal is slow. [S116] The preload site (read 2026-12-14) tells
   you to ramp `max-age` in stages: 300 seconds, then 604800 (one
   week), then 2592000 (one month), waiting each full `max-age`
   and watching traffic and revenue between stages. It says HSTS is
   recommended but preloading is not: the gain is small next to
   plain HSTS, it covers every subdomain including internal ones,
   and a new entry takes months to reach stable Chrome. A redirect
   from the HTTPS site must carry the header itself. [S18918]
8. **Email authentication.**
   - SPF: one TXT record listing every sender; one record only. SPF
     is checked, and aligned, on the Return-Path domain, not the
     visible From (client-onboarding `frameworks/setup-domain-email.md`
     section 3, S40303).
   - DKIM: 2048-bit key per sending service (1024 minimum). [S111]
   - DMARC: TXT at `_dmarc.<domain>`; start with `p=none` and an
     `rua` mailbox, read reports for two to four weeks, then
     `quarantine`, then `reject` when all legitimate senders align. [S113]
     DMARC is specified by RFC 9989, which obsoletes RFC 7489. [S113]
   - Bulk senders to Gmail need SPF, DKIM and DMARC and one-click
     unsubscribe on marketing mail. [S111] The spam-rate target is the
     one in the crm-email-specialist pack's deliverability playbook:
     aim under 0.10 per cent and never reach 0.30. Yahoo adds
     the same expectations and processing unsubscribes within two
     days, which is the mailbox provider's limit [S112]; the UAE
     working rule is stricter: act at once, at most 24 hours (see the
     electronic-marketing file of the
     [compliance](../../compliance/SKILL.md) pack). We sell no email
     campaigns; the client's mail provider handles that set-up.
   Done when the client's test message to a Gmail inbox shows SPF,
   DKIM and DMARC as pass.
9. **Hosting location.** Choose near visitors: UAE regions exist at AWS
   (me-central-1, opt-in) and Azure (UAE North Dubai, UAE Central Abu Dhabi
   restricted); Google Cloud lists no UAE region (the nearest is outside the
   UAE). [S119][S120][S121] A CDN with a Dubai city location covers static
   assets. [S122] AWS's regions table, read 2026-12-14, lists Middle East (UAE)
   `me-central-1`. [S18920] Judge from field data
   for UAE visitors; no UAE phone is here.
10. **Verify.** Check the live site from here and ask the client to
    check from their own network; check the certificate chain,
    the redirect from `www` to apex (or the reverse),
    email tests, and the old host kept for a week as fallback.
11. **Document** the record sheet and renewal dates in the hand-over
    notes.

## Decision points

- **Move DNS to a new provider?** Only with a reason (speed, features,
  access); otherwise change records where they are.
- **Domain transfer**: needs the client's authorisation code and
  mailbox access; never during a campaign.
- **Log export**: how the host exports access logs and what an SEO read
  of them needs are in seo-specialist playbooks/log-file-analysis.md.
- **DNSSEC**: IANA's record for `.ae` (updated 2021) showed no secure
  delegation; current status is unconfirmed, so do not enable DNSSEC
  on a `.ae` zone without checking the registrar. IANA's page, read
  2026-12-14, still shows "Insecure Delegation: this delegation is
  not secured using DNSSEC" and a last-updated date of 2021-10-19,
  so the earlier reading stands. [S102][S18921]

## Choosing

- Staged HSTS without preload: fits nearly every client site; the
  stages cost days, not money.
- HSTS preload: fits a brand that controls every subdomain and can
  wait months. Misfit: an agency site with forgotten subdomains or
  a client who may change host; removal is slow.
- Apex CNAME flattening: fits Cloudflare or a DNS host that offers
  it. Misfit: a host that does not; use an A record there.
- Hosting region: the UAE region when data rules or latency matter
  and the stack runs there; otherwise a CDN edge in Dubai.
  [judgment]

## Failure modes

- Two SPF records (invalid).
- A forgotten MX or TXT record deleted during migration: mail stops.
- Certificate bought by a former agency, expiring unseen.
- Apex CNAME rejected by the DNS panel.
- Moving DNS and web host the same day; separate them.

## Effort

Site move: half a day plus waiting for propagation. Email records
for one sender: one hour. [judgment]
