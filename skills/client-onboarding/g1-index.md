# G1 index: platform set-up and tracking audit

Verified: 2026-12-13.

Read for: the way in to everything G1 added to this pack (4gs, 4gt, 4gx):
click paths for the Google, Meta, TikTok, Snapchat, LinkedIn, app-store,
domain and email set-up, WhatsApp onboarding, and the tracking audit. The
bar: each step names the screen, what to press and what the person
should then see; each choice says which kind of client it fits and
which it does not. Campaign builds are not repeated: they sit in the
ppc-specialist playbooks (`meta-campaign-build`, `google-ads-build`,
`tiktok-campaign-build`, `snapchat-campaign-build`). Events, windows,
server data and alerts: the performance-lead `library/g1` files.

## Frameworks

- [Google set-up](frameworks/setup-google.md): read for Ads, GA4, Tag
  Manager, Search Console, Business Profile, Merchant Center, links, roles.
- [Meta set-up](frameworks/setup-meta.md): read for the portfolio, Page,
  Instagram, ad account, domain, pixel, verification, WhatsApp, system user.
- [Other platforms](frameworks/setup-other-platforms.md): read for
  TikTok, Snapchat, LinkedIn, Apple and Google Play set-up.
- [Domain and email](frameworks/setup-domain-email.md): read for domain
  ownership, DNS, SPF, DKIM, DMARC, Gmail and Yahoo rules, CMS roles.
- [Search Console set-up](frameworks/setup-search-console.md): read for
  property kinds, the `siteUrl` form, verification, `sites.list` check.
- [GA4 to BigQuery](frameworks/setup-ga4-bigquery.md): read for daily or
  streaming, cost, sandbox expiry, link rules and data gaps.

## Playbook and checklist

- [Set-up and audit playbook](playbooks/platform-setup-and-audit.md): read
  from the signed brief to the signed audit.
- [Tracking audit](checklists/tracking-audit.md): read before the first
  paid click and after any site or tag change.

## Worked examples (fictional clients)

- [Marsa Dental Studio](examples/g1-setup-marsa-dental.md): read for a
  regulated clinic with a third-party booking widget.
- [Zaitoon Home Bakery](examples/g1-setup-zaitoon-bakery.md): read for a
  shop on plugins, a double SPF record and a refused extra platform.

## Script and evals

- `scripts/dns-auth-check.mjs`: reads pasted SPF and DMARC strings and
  lists what fails; run with `--spf` and `--dmarc`.
- Questions with keys: `evals/client-onboarding/g1-questions.md`.
