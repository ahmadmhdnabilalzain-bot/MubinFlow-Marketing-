# Questions: managing-director, unit M4 (open-source tool depth)

A grader scores each answer against the file named. Tags: [core],
[expert] (a third of the set), [selection] (given a brief, which
approach and why not the others). Technical questions only.

### QM41 [core]
Q: Which four answers does the pack write down before running an
open-source tool for clients?
Key: May the agency use it for clients, may it change it, must it
publish what it changes, and which parts are paid. File:
library/m4/licence-and-hosting.md.

### QM42 [core]
Q: Under which licence is n8n, and is it open source?
Key: The Sustainable Use License, which is not open source: use only for
internal business or non-commercial purposes. File:
library/m4/licence-and-hosting.md.

### QM43 [core]
Q: What does section 13 of the AGPL add to the GPL?
Key: If you change the program and users reach it over a network, you
offer those users the source of your version. File:
library/m4/licence-and-hosting.md.

### QM44 [core]
Q: Which licence does Odoo Community carry, and what kind is it?
Key: LGPL v3, weak copyleft; Enterprise is a separate product. File:
library/m4/accounting-erp.md.

### QM45 [core]
Q: What does the Odoo UAE accounting module activate?
Key: A chart of accounts, taxes, a tax report and fiscal positions; a
starting chart, not an advisor's set-up. File:
library/m4/accounting-erp.md.

### QM46 [expert]
Q: Why must the DocuSeal free build keep its attribution, and what is
paid?
Key: The AGPL section 7(b) additional term requires the original
attribution in interactive interfaces; white-label is a Pro feature that
needs the owner. File: library/m4/e-signature-open-source.md.

### QM47 [expert]
Q: Name two licences where the README says open source but a folder is
paid, and the trap.
Key: Activepieces (`ee` folders) and Documenso (`packages/ee`); also
Twenty's enterprise-marked files. The feature you promise may sit in
the paid part. File: library/m4/licence-and-hosting.md.

### QM48 [expert]
Q: How should a changed, network-served AGPL tool run for a client be
treated by `tool-fit.mjs`?
Key: As "check": the changed code must be offered to users as source;
unchanged use is ok. File: library/m4/licence-and-hosting.md.

### QM49 [expert]
Q: What was the SuiteCRM caution in the README read, and what do you do?
Key: Version 8 was in a levelling-up phase and not yet as feature
complete as 7; read release notes and pick the line on the day. File:
library/m4/crm-open-source.md.

### QM410 [expert]
Q: Why not import a client's whole contact list into a new CRM at once?
Key: Consent, source, deletion on request and backup deletion are not
set; add those first. File: library/m4/crm-open-source.md.

### QM411 [selection]
Q: A nine-person agency wants to sell clients a hosted automation
service. n8n or Activepieces, and why not the other?
Key: Activepieces community (MIT) after checking its `ee` folders; n8n's
licence limits use to internal business. File:
library/m4/stack-choice.md.

### QM412 [selection]
Q: The agency wants its own logo on a signature tool and has no budget.
Which option and why not the others?
Key: Keep DocuSeal's attribution (free) or ask the owner for a paid plan;
white-label is paid and removing attribution breaks the licence. File:
library/m4/e-signature-open-source.md.

### QM413 [selection]
Q: One need: invoices and CRM in one database, with a developer on
staff. Which of ERPNext, Odoo Community, EspoCRM, and why not the rest?
Key: Odoo Community if its CRM and invoicing apps are in the Community
list on the day; ERPNext if Python is held; EspoCRM is CRM only. File:
library/m4/accounting-erp.md.

### QM414 [selection]
Q: A six-person agency has no one who patches servers and asks for six
free tools. What do you recommend?
Key: Not the bundle: paid hosted tools approved by the owner, or start
with backup and status only; count upkeep hours. File:
library/m4/stack-choice.md.
