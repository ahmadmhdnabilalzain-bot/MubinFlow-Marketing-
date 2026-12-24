# Study WD2: getting a client's site live on the client's host

Read 2026-12-11. Round 29, unit WD2. Study only: no code, no pack
changed. Every fact carries a source tag, `[judgment]`, or
`[unverified]`. "Re-read" means only a search summary was seen.

Files: `hosts-shared.md` (cPanel, Plesk, WordPress, UAE hosts),
`platforms.md` (Vercel, Netlify, Cloudflare, site builders),
`common-steps.md` (backup, staging, DNS, SSL, email, rollback,
revoke), `uae-domains.md` (.ae rules), `build-needs.md` (top ten).

## Already covered (do not repeat)

- `skills/web-developer/playbooks/domains-dns-hosting.md`: DNS
  inventory, TTL, CAA, certificates, SPF/DKIM/DMARC, hosting regions.
- `skills/web-developer/frameworks/staging-and-rollback.md`: pipeline,
  restore point, noindex plus auth on staging, rollback rule.
- `skills/web-developer/playbooks/handover-notes.md`: hand-over page,
  no secrets in notes.
- `skills/web-developer/uae.md`: `.ae` basics (it now carries the
  free-zone fact checked in `uae-domains.md`).

## Missing before this study

Per-host access to ask for, how the client grants and revokes it,
per-host backup and rollback commands, the order that keeps mail alive
during a move, builder limits, and the secure-form hand-off.

## Sources

- S1 cPanel API tokens: docs.cpanel.net/cpanel/security/
  manage-api-tokens-in-cpanel/
- S2 cPanel FTP accounts: docs.cpanel.net/cpanel/files/ftp-accounts/
- S3 cPanel backups: docs.cpanel.net/cpanel/files/backup-wizard/
- S4 cPanel Git: docs.cpanel.net/cpanel/files/git-version-control/
- S5 Plesk XML API: docs.plesk.com/en-US/obsidian/api-rpc/
  about-xml-api.28709/
- S6 Plesk secret keys: docs.plesk.com/en-US/obsidian/cli-linux/
  using-command-line-utilities/secret_key-secret-keys-for-xml-api.71049/
- S7 WordPress REST auth: developer.wordpress.org/rest-api/
  using-the-rest-api/authentication/
- S8 Application passwords guide: make.wordpress.org/core/2020/11/05/
  application-passwords-integration-guide/
- S9 Vercel scoped tokens: vercel.com/kb/guide/
  how-do-i-use-a-vercel-api-access-token
- S10 Vercel instant rollback: vercel.com/docs/instant-rollback
- S11 Vercel domains: vercel.com/docs/domains/working-with-domains/
  add-a-domain
- S12 Vercel transfer: vercel.com/docs/projects/transferring-projects
- S13 Netlify API and tokens: docs.netlify.com/api-and-cli-guides/
  api-guides/get-started-with-api/
- S14 Netlify deploys: docs.netlify.com/site-deploys/manage-deploys/
- S15 Cloudflare tokens: developers.cloudflare.com/fundamentals/api/
  get-started/create-token/
- S16 Cloudflare Pages direct upload: developers.cloudflare.com/pages/
  get-started/direct-upload/
- S17 Cloudflare Pages custom domains: developers.cloudflare.com/pages/
  configuration/custom-domains/
- S18 Cloudflare Pages rollbacks: developers.cloudflare.com/pages/
  configuration/rollbacks/
- S19 Cloudflare static assets: developers.cloudflare.com/workers/
  static-assets/
- S20 Webflow site tokens: developers.webflow.com/data/reference/
  authentication/site-token
- S21 Webflow export (re-read): help.webflow.com/hc/en-us/articles/
  33961386739347
- S22 Shopify Theme Access: shopify.dev/docs/storefronts/themes/
  tools/theme-access
- S23 Shopify CLI tokens: shopify.dev/docs/storefronts/themes/tools/cli
- S24 Shopify collaborators (re-read): help.shopify.com/en/manual/
  your-account/users/security/collaborator-accounts
- S25 Wix API keys: dev.wix.com/docs/api-reference/articles/
  authentication/about-api-keys
- S26 Wix export (re-read): support.wix.com/en/article/
  exporting-or-embedding-your-wix-site-elsewhere
- S27 .ae policy v1.1: tdra.gov.ae/-/media/aeda/Policies/ae-policies/
  English/Domain_Name_Policy-EN.ashx
- S28 .ae FAQ: tdra.gov.ae/en/aeda/faq
- S29 UAE host listings (re-read, vendor claims): hostadvice.com/
  cpanel-hosting/dubai/, whtop.com listings.
