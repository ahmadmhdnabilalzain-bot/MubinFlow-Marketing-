# Accounting and ERP: ERPNext and Odoo Community

Verified: 2026-12-14

Read when the agency asks whether it can run its own invoicing and
books for nothing licence-wise. Nothing is adopted. Not tax or legal
advice: the agency's accountant confirms every setting, and no claim is
made that either product meets a UAE requirement.

## ERPNext

- Licence: GPL v3 [S10301]. Runs on the Frappe framework [S10309].
- Self-host needs: the README gives a Docker route for "quick
  evaluation" that you throw away and that cannot take custom apps; a
  production route through the separate `frappe_docker` project; and a
  manual route with the bench tool, whose install script installs
  MariaDB and writes new Administrator, database-root and Frappe
  passwords to `~/frappe_passwords.txt` [S10309]. Move those into the
  password vault and delete the file.
- UAE: the code holds a "UAE VAT Settings" record per company with a
  table of UAE VAT accounts, and UAE helpers that compute item-wise tax
  rate and amount [S10303]. Read the settings screen on the day and have
  the accountant confirm the tax setup, the invoice fields and the
  e-invoicing position against the Federal Tax Authority's source of
  the day.
- Arabic: an Arabic translation file exists, maintained by the Frappe
  team [S10314]; the framework loads a separate right-to-left asset
  bundle (`assets-rtl.json`) [S10315]. Documented in code, not tested
  in a browser here. Test an Arabic invoice print before use.
- Hosted option: Frappe Cloud is paid; needs the owner [S10309].

## Odoo Community

- Licence: LGPL v3 [S10300]. The README lists apps (CRM, project,
  invoicing and accounting, HR and others) [S10312]. Which apps are in
  the free Community edition and which are paid Enterprise is a product
  line that changes: the edition comparison page was not read here, so
  read it on the day [unverified]. Do not plan on a feature until you
  saw it in the Community install.
- UAE: a module "United Arab Emirates - Accounting" under LGPL-3
  activates a chart of accounts, taxes, a tax report and fiscal
  positions, and depends on a shared invoice-layout module [S10302].
  That is a starting chart, not an advisor's set-up.
- Arabic: a base Arabic translation file exists [S10313]. RTL layout not
  read; test.
- Self-host needs: read 2026-12-14 from the source-install page of
  the `master` documentation: Python 3.12 or later and PostgreSQL 16
  or later; the page marks both minimums as raised in version 20
  (Python from 3.10, PostgreSQL from 13) [S13600]. Odoo needs a
  current host, so an older server image fails the install. Read the
  version of the page that matches the release you pick.
- Upgrade path: Enterprise is added over a Community database by
  installing the `web_enterprise` module and entering a subscription
  code; back the database up first [S13601]. Moving up is therefore a
  paid step, not a migration, and needs the owner.

## Settings that matter in either

- Company: legal name, trade licence number, currency AED, financial
  year start, VAT registration number if registered.
- Chart of accounts: start from the localisation, then let the
  accountant add revenue and cost lines per service line.
- Taxes: 5 percent standard rate and the zero-rated and exempt codes
  the accountant names [S10303]; one tax template per client type.
- Invoice print format: Arabic and English text, TRN, line detail.
- Users: one login per person; finance role apart from sales role.
- Backups: database and file store, tested by restore
  (the operations manager's restore drill).

## Trap

Importing a year of invoices before the tax setup is signed off. A
wrong tax template posts to the books; reversing needs credit notes.
Run ten test invoices in a scratch company and let the accountant read
the tax report first.

## Choosing

- ERPNext fits an agency that wants invoicing, projects and time in
  one system and has someone to run a Python stack. It does not fit an
  agency with no one to patch a server.
- Odoo Community fits an agency that wants a large app catalogue and may
  later pay for Enterprise. It does not fit if the accounting feature
  you need is Enterprise-only [unverified]; then compare with a paid
  accounting product, which needs the owner.
- Neither: a spreadsheet plus the current paid tool until volume
  justifies a system. Why not: a tool nobody maintains is a risk.
- Near alternative inside the pack: keep the books in the agency's
  existing tool and use `scripts/agency-sums.mjs` for margin checks.
