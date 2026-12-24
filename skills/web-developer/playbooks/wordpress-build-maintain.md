# Playbook: build and maintain on WordPress

Verified: 2026-12-14

**Trigger**: a new WordPress build, or a new order to change an
existing site (Sahaab Skin Clinic, Daleel Home Care). No care plan is
sold and no delivered site is kept (4qt, 4rz): update steps below are
for the client's own people, or our own site.
**Inputs**: no staff role, password or host login is taken (4rz);
work from the client's export, the spec or change request, a
list of installed plugins.
**Output**: working site or change, change log entry, `qa-report`.

## Versions to know

WordPress stable is 7.2 on the day of this read (2026-12-14), its
version-check feed offering PHP 7.4 as the floor; the earlier read was
7.1.5 (2026-11-18), and majors came in May and August 2026 with point
releases every one to five weeks. [S14801][S75] PHP 8.3 is supported
until 2027-12-31, 8.4 until 2028-12-31 and 8.5 until 2029-12-31, so a new
build starts on 8.4 or 8.5 if the host offers it. [S14802] The
requirements page recommends PHP 8.3 or newer and MariaDB 10.11 or
MySQL 8.4 or newer, over HTTPS; the old minimums are end of life. [S22]
Recheck on the day you work.

## New build steps

We build on our own staging and hand over a zip and a guide; the host
steps are done by the client's people (4qt, 4rz).


1. **Host.** Managed hosting with staging, daily backups and PHP 8.3+.
   Done when staging and a restore test exist.
2. **Install lean.** Core, one light theme (block theme or a
   minimal classic), no demo content, no preinstalled plugins.
   Done when a blank page loads little HTML and CSS (aim 100 KB)
   combined. [judgment]
3. **Plugins by need** (see [vet a plugin](vet-app-or-plugin.md)): SEO
   fields, forms, caching, security, backup, consent. One plugin
   per job. Done when each plugin has an owner and a reason.
4. **Harden.** Set `DISALLOW_FILE_EDIT`, files 644 and directories 755,
   only `wp-content` writable by the web server, delete unused
   plugins and themes. [S76] Two-factor on all admins; named users, not
   a shared login.
5. **Configure marketing basics.** Permalinks to post name (the REST
   API needs pretty permalinks for some integrations [S33]),
   site language, timezone Asia/Dubai, `noindex` off only at
   launch, analytics through the tag manager.
6. **Build pages** per the spec; keep custom code in a child theme
   or a small plugin in version control, never edited in the dashboard.
7. **Test and prepare for release**:
   [staging](../frameworks/staging-and-rollback.md),
   [QA](pre-launch-qa.md).

## Updates and maintenance

- Core: minor and security releases install automatically by default.
  Turn on all core auto-updates with `define( 'WP_AUTO_UPDATE_CORE',
  true );` or limit to `'minor'`. [S23]
- Plugins and themes do not auto-update by default; enable per item
  or through the `auto_update_plugin` filter in a must-use plugin; use
  it only for plugins that passed staging before. [S23]
- Weekly: check updates; apply security and minor ones on staging, test
  forms and tracking, then live (our own site only, Tier 1, see
  [auto-fix limits](../frameworks/auto-fix-limits.md) if staged).
- Monthly and quarterly upkeep is the client's own; we prepare none
  (4qt).

Command line, where the host allows it:

```sh
wp core update --minor          # minor core only
wp plugin update --all --dry-run  # preview plugin updates
wp db export backup.sql         # database dump before changes
wp search-replace old.example new.example --dry-run
```

Checked: option names match the WP-CLI handbook pages. [S24][S25][S26][S27]
Run `--dry-run` before every search-replace; it handles serialised data.
[S25] Never run search-replace on live without a fresh export. [S26]

## Program access

- The REST API accepts Application Passwords over HTTPS: 24 characters,
  one per app, revocable, via HTTP Basic Auth; not for interactive
  login. [S77] We take none from a client (4rz); our own site only.
- WP-CLI covers updates, database and content tasks. [S24][S27]
- Choose the narrowest user role for an integration.

## Decision points

- **Auto-update plugins?** Yes for small, well-kept plugins on
  low-risk sites; no for the shop, forms, caching and builder plugins.
  [judgment]
- **Page builder content in a database**: search-replace and migration
  can break it; use the builder's own tool.
- **XML-RPC**: disable if unused; the official page for it could not
  be opened, so confirm the method for the host. [unverified]

## Failure modes

- A "tested up to" label several versions behind: the plugin may
  be abandoned. [S78]
- Cache plugin and optimisation plugin both minifying: breaks scripts.
- Staging pushed to live with `noindex` still on.
- Admin email goes to a former employee: updates and alerts lost.

## Effort

Lean marketing site of five to ten pages: two to four days. The
client's own monthly care takes two to four hours per site; we sell no
care plan (4qt). [judgment]

## Choosing

- **Managed host with staging, or a bare server**: managed for any
  client without a sysadmin; a bare server only when the client's own
  team patches it monthly. Does not fit: a host with no staging copy
  or no daily backup.
- **Block theme, or a classic child theme**: a block theme for a
  brochure site edited by staff; a classic parent with a child theme
  for a site with heavy custom templates already built that way.
- **Page builder, or blocks**: blocks first (lighter, in core);
  a builder only when the client's team already knows it, with its
  weight in the budget.
- **Auto-updates**: on for minor and security core releases; plugins
  updated on staging first, one batch a week; majors scheduled.
- **PHP version**: the newest the plugins support; check each plugin's
  tested-with before moving up.
- **Trap**: a security plugin that blocks the form webhook or REST
  routes; test after hardening.
