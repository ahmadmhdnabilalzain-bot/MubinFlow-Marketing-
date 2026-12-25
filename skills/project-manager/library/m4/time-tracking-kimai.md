# Time tracking with Kimai, and timesheet reconciliation

Verified: 2026-12-14

Read when estimates need real hours, when a supplier bills by
time, or when a subcontractor's hours must be checked against an
invoice. The pack's rule stands: hours per task feed estimates and
price checks; they never rank agents ([tools](../../tools.md)). Nothing
is adopted; any hosting cost needs the owner.

## Kimai

- Licence: AGPL v3 [S10349]. Free and open source; a paid cloud version
  and a plugin store with free and paid plugins exist [S10350]. Paid
  items need the owner.
- What it holds, as listed: JSON API, invoicing, data exports,
  multi-timer and punch-in mode, tags, multiple users, time zones and
  languages (over 30 translations), sign-in by SAML, LDAP or database,
  two-factor sign-in (TOTP), role and team permissions, user, customer
  and project rates, search and filters, money and time budgets,
  reporting [S10350].
- Needs: PHP 8.2 or later (8.3 to 8.5 supported); MariaDB 10.6 or later
  or MySQL 8.4 or later; a web server on its own domain or subdomain (a
  subdirectory is not supported); PHP extensions `gd`, `intl`, `json`,
  `mbstring`, `pdo`, `tokenizer`, `xml`, `xsl`, `zip` [S10350]. Install
  by Docker images, Docker Compose with Caddy, or Git and Composer
  [S10350]. Versions move: read the requirements of the release.
- Arabic and right to left: an Arabic translation file exists [S10351],
  and the base template loads a separate right-to-left stylesheet bundle
  when the interface is right to left [S10352]. Documented in code, not
  tested in a browser here: log one entry with an Arabic project name
  and check it in the timesheet, the invoice and the export.
- Data location: in the database you run, plus the invoice and upload
  files on that server. Back up both; the operations manager holds
  the restore drill.

## Settings that matter

- Customer, project and activity tree: one customer per client, one
  project per engagement, activities per service line (matching the
  [work breakdown](../../frameworks/work-breakdown.md)).
- Rates, read on 2026-12-14 from Kimai's rates page [S13630]: prices
  are set in four places (user preference, customer, project,
  activity). The user-level rate is the last place Kimai looks, so
  always fill it. A customer, project or activity may hold one global
  rate and, beside it, a rate for a named user, which wins for that
  user. A fixed price always beats an hourly price; a zero turns the
  record price to zero. The internal price (what staff cost the
  agency) is separate from the price that goes on the invoice. The
  rate is stored on each timesheet record and a rate change applies
  to future records only, so to fix past records use the batch change
  under "All times" and then check the invoice.
- Budgets: money and time budget per project, with an alert threshold
  at 80 percent [judgment], so a change request is raised before the
  overrun.
- Rounding and minimum: set the rounding rule the contract states, not
  the tool's default. Lock a week once it is reconciled so entries
  cannot change after an invoice.
- Teams and roles: each project lead sees their projects; finance sees
  all; nobody edits another user's closed week.
- Sign-in: two-factor on, local sign-up off, API token per integration.

## Reconciling a timesheet

Rule: compare three numbers per project each week: hours logged,
hours planned, hours invoiced. Utilisation is billable hours over
available hours for the period; for agents, available hours are the
scheduled run hours.

1. Export the week as CSV from the tool (do not retype).
2. Sum by project and activity; compare to the plan's estimate.
3. Flag a project when logged is over plan by 15 percent or more
   [judgment], or under by 40 percent (work not logged).
4. Flag entries over 12 hours in a day, overlapping entries, and
   entries on closed days.
5. Lock the week; copy the totals to the status report.

Example: Al Wasl Creative (invented) planned 40 hours for a landing
page and logged 47 (17.5 percent over). The client paid a fixed price
up front, so the 7 hours go to the lessons log and the next estimate.

## Trap

Treating logged hours as truth. Agents and subcontractors forget to log, and
timers run overnight. Cross-check against task state changes in the
tracker: a task closed with no hours is a gap, and 14 hours on a task
open for one day is an error.

## Choosing

- Kimai fits an agency that must check the time bills of a supplier or
  its hours, with someone to host PHP and MariaDB. It does not fit a
  fixed-fee agency that only wants estimates: log hours in the task
  tool instead.
- OpenProject's own time and cost reporting
  ([task tools](task-tools-open-source.md)) fits when hours should sit
  next to the work package and no second tool is wanted. Why not it
  for invoicing by customer rate: Kimai's rate and invoice features are
  the point of the tool.
- Near alternative: a paid timer. Fits no one here by default;
  it needs the owner.
