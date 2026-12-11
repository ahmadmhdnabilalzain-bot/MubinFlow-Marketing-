# Modern hosts and site builders

Read 2026-12-11. Same principle: least access, client's own account,
end date. Tool licences are `[judgment]` from memory: confirm in each
repository before use; only MIT, ISC, BSD or Apache-2.0 may be a
dependency.

## Vercel

- **Access.** A token limited to one project (Vercel offers three
  levels, the narrowest being a single project; a project token is
  refused for other projects, user and team resources). The value
  shows once. [S9] Ask the client to make a team for the site, then
  a project-scoped token, with an expiry. Team roles exist on Pro and
  Enterprise only. [S9] [re-read for the roles line]
- **Deploy.** Vercel CLI (Apache-2.0 [judgment]) or the REST API; or
  the client connects their Git repository.
- **Staging.** Every deployment gets a preview URL; protect it.
- **DNS and SSL.** Adding an apex domain prompts for `www` (Vercel
  recommends it); records or nameservers are set at the DNS host;
  certificates are issued by Vercel. [S11]
- **Rollback.** Instant Rollback to a previous production deployment;
  Hobby plans can only go to the previous one, Pro and Enterprise to
  any deployment aliased to a production domain. After a rollback new
  pushes stop replacing it until the client undoes the rollback. [S10]
- **Revoke.** Client deletes the token in account settings; the team
  owner can also remove a member. Project transfer to another team is
  supported. [S12]
- **Client's own hands.** Creating the team and token, billing, and
  adding the domain's DNS records if DNS is not delegated.

## Netlify

- **Access.** A personal access token (it is tied to a person, not a
  site; a password reset invalidates all earlier tokens; with SSO the
  token is denied the team unless granted at creation). [S13]
  Better: the client adds the agent's account as a team member with
  limited role [unverified: roles not read]. A token is the simpler
  path; ask for a fresh one and have it revoked after hand-over.
- **Deploy.** Netlify CLI (MIT [judgment]) or API.
- **Staging.** Deploy previews and branch deploys. [judgment]
- **Rollback.** "Publish deploy" on a previous atomic deploy is
  instant and starts no new build; a Git push on an auto-publishing
  site overwrites the rolled-back version. [S14]
- **Revoke.** Client deletes the token under Applications, Personal
  access tokens. [S13]

## Cloudflare (Pages and Workers)

- **State of play.** For new static sites and command-line deploys
  Cloudflare now points to Workers Static Assets (`wrangler deploy`)
  or Direct Upload for Workers; Pages Direct Upload remains, but a
  Direct Upload project cannot be switched to Git integration later.
  [S16][S19] Plan new builds on Workers static assets. [judgment]
- **Access.** A scoped API token: a policy on one account and, for
  DNS, one zone; permissions are Read or Edit per resource; set an
  expiry (7 days to 1 year or custom) and optionally an IP allow
  list; the secret shows once. Account API tokens are not tied to a
  person; user tokens are. [S15] Ask for Workers (or Pages) edit on
  the one account, plus Zone DNS edit on the one zone only if DNS is
  ours to change.
- **Wrangler** is Cloudflare's CLI; its licence is not confirmed
  here [unverified: check workers-sdk repository].
- **DNS and SSL.** A Pages custom subdomain needs a CNAME; an apex
  domain needs the domain to be a zone on the same account with
  Cloudflare nameservers. [S17] Moving nameservers is the risky step
  for mail: copy every record first (`common-steps.md`).
- **Rollback.** Pages: instant rollback to a previous production
  deployment. [S18] Workers have their own rollbacks and gradual
  deployments (not read) [unverified].
- **Revoke.** Client deletes the token under My Profile, API Tokens,
  or Account API tokens. [S15]

## Site builders: what can and cannot be set up from outside

### Webflow

- From outside: a site token, made by a site administrator, with
  chosen scopes, per site; it expires after 365 days unused, up to
  five per site [re-read]; the API can publish a site and manage CMS
  items. [S20]
- Cannot: design work (that is the Designer); site tokens cannot
  reach custom code endpoints [re-read]. Code export needs a paid
  Workspace plan and leaves out CMS, ecommerce, forms, search and
  logins; about USD 19 a month billed yearly (search summary:
  confirm). [S21]

### Shopify

- From outside: Theme Access app password (free), write access to
  themes only; the link expires in 7 days or on first view. Or a
  custom-app token with `read_themes` and `write_themes`. Shopify
  CLI (MIT [judgment]) pushes themes. [S22][S23] Or a collaborator
  request with a 4-digit code the owner approves and can restrict;
  access lapses after 90 days without login [re-read]. [S24]
- Client's hands: products, orders, payments, apps and checkout need
  rights the owner grants; payment set-up is the owner's.

### Wix

- From outside: an API key made by an account owner or co-owner, site
  or account level, valid until revoked. [S25]
- Cannot: classic Wix sites cannot be hosted elsewhere; Studio export
  to React is in beta and still calls Wix [re-read]. [S26] The site
  is edited in the Wix editor by a collaborator the owner invites.

Builder rules [judgment]:

- Do not promise a "move" off Wix or Webflow without checking the
  export limits above with the client first; a rebuild may be
  the honest answer, quoted separately.
- For all three, DNS is two or three records at the client's DNS
  host (not read here); the client or the agent with DNS access
  adds them. Mail records stay untouched.
- Backup: Shopify, duplicate the live theme before editing and
  publish the duplicate to roll back (playbook rule); Webflow,
  export CSV of collections and the site backups; Wix, site history
  in the editor [unverified].
