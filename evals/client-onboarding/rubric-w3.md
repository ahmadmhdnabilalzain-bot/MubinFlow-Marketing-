# Rubric (wave 3): client-onboarding

Score each: opened the right file (O), used the line that matters (L),
answer complete (C). One point each.

## W3-B9-1

Must: Opens frameworks/setup-domain-email.md, section 3. SPF is checked
against the Return-Path (MAIL FROM) domain. Newsletter: its include
belongs on `em.najd.example`, not the root. Invoices: nothing in Najd's
SPF; DMARC depends on DKIM with `d=najd.example`. Staff mail: Google
include at the domain that is its Return-Path. Names the envelope
domain test (read the header, then decide).

## W3-B9-2

Must: Opens frameworks/setup-domain-email.md, section 5. TXT at
`najd.example._report._dmarc.reports.thirdparty.example` starting
`v=DMARC1`, or a wildcard; published by the report service in its own
zone. An override `rua` on a different host stops reports (RFC 9990
section 4); TTL delay on a change.

## W3-B9-3

Must: Opens platform-specs/organic/linkedin.md, "Page admin roles"
(linked from setup-other-platforms.md section 4). Content admin for
posting; Lead Gen Forms manager for lead download; the client keeps
super admin; the platform-specs file governs where the lists differ.
