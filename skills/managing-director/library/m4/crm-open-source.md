# Open-source CRM: EspoCRM, SuiteCRM, Twenty

Verified: 2026-12-14

Read when the agency needs a client and pipeline record it owns, or a
client asks which CRM to use. Nothing is adopted; paid CRMs and hosted
plans need the owner. Client contact data is personal data: the
agency's counsel confirms where it may sit (see the pack's `uae.md`).

## EspoCRM

- Licence: AGPL v3 [S10304]. A single-page web app with a REST API on a
  PHP back end [S10304].
- Needs: PHP 8.4 to 8.5; MySQL 8.0 or later, MariaDB 10.6 or later, or
  PostgreSQL 15 or later. Installs: manual, by script, by Docker, or
  behind Traefik [S10304]. Versions move: read the requirements of the
  release you install.
- Settings that matter: outbound email account (SMTP) and an inbound
  mailbox for case capture; teams and roles so each account manager
  sees only their clients; custom entities and fields for service lines;
  one cron entry that runs `cron.php` every minute, the string copied from
  Administration > Scheduled Jobs [S13611], without which scheduled
  jobs and workflows never fire; the REST API
  user with a key per integration.
- Arabic: `ar_AR` is in the language list of the app metadata [S10320];
  translations are kept on POEditor [S10304]. RTL layout not read; test.

## SuiteCRM

- Licence: AGPL v3 [S10305]. Two lines exist. SuiteCRM 7 is mature and
  stable; SuiteCRM 8 was in a "levelling up" phase and not yet as
  feature complete when the README was read [S10305]. Pick the line by
  reading its release notes on the day.
- Needs (v7): PHP 8.1 to 8.4; MySQL or MariaDB (recommended) or MSSQL;
  Linux with a LAMP stack recommended [S10305]. An online demo exists.
- Settings that matter: as for EspoCRM, plus the choice of ESR release
  for security fixes; upgrade within the supported line.
- Arabic: the language-file path read was not found; not verified.
  Check the language packs in the install before choosing.

## Twenty

- Licence: AGPL v3 for most files; files marked `@license Enterprise`
  are under a commercial licence; some packages (SDK, CLI, UI library,
  sample apps) are MIT; an added permission covers applications built on
  its published interfaces [S10306]. Read the file header of any feature
  you rely on.
- Needs: NestJS back end with BullMQ, PostgreSQL and Redis; self-hosting
  by Docker Compose [S10310].
- Arabic: an Arabic (`ar`) translation file exists in the front-end
  locales [S10321]; kept on Crowdin [S10310].
- Fit: a modern, API-first CRM that a developer extends. A newer
  project: expect change between versions.

## Trap

Importing a client's whole contact list into a tool whose email, consent
and deletion rules nobody set. Before import: a field for the source and
consent date, a way to delete one person on request, and a backup that
the deletion also reaches within a stated time [judgment].

## Choosing

- EspoCRM fits a small team that wants a stable, configurable CRM with
  roles, workflows and an API, run by someone who can keep PHP and a
  database patched. It does not fit a team with no server skills.
- SuiteCRM 7 fits an agency that wants the broad feature list of a
  classic CRM and accepts older architecture. Why not 8 yet: read the
  feature gap list first.
- Twenty fits an agency with a developer who will build on the API and
  wants a modern interface. It does not fit if a needed feature is in a
  commercial-licence file and nobody will pay (needs the owner).
- Odoo Community's CRM app ([accounting and ERP](accounting-erp.md))
  fits when invoicing and CRM should share one database.
- Near alternative: a free hosted tier of a paid CRM. Why not by
  default: client data sits with a vendor, and limits change. It fits
  when nobody can run a server; it needs the owner.
