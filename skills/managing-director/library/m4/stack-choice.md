# Choosing the open-source stack by agency need

Verified: 2026-12-14

Read when the owner asks "which free tools should we run". The answer
is per need, never a bundle. Nothing is adopted until the owner has
seen the hosting cost.

## Playbook

Trigger: a new tool request, a renewal of a paid tool, a client asking
what the agency uses, or a yearly review.

1. Write the need as a sentence and the volume (people, clients,
   documents a month).
2. Pick one or two candidates from the table. Read each licence file
   and apply by reading `scripts/tool-fit.mjs`
   ([licence and hosting](licence-and-hosting.md)).
3. Ask the owning role for the technical reading: task tools and time
   (project manager), backup, status and workflow (operations manager).
4. Install a scratch copy; load ten invented records; test Arabic
   and English text; restore a backup.
5. Write the memo: choice, rejected options and why, cost, owner of
   upkeep, exit plan (how to export the data).
6. The owner approves. Any server, domain, plan or support cost needs
   the owner.

Quality gate: licence read and dated; a restore tested; Arabic text
tested; an export tested; the person who patches it is named.

## Need to candidates

| Need | Candidates | First question |
|---|---|---|
| Tasks and projects | OpenProject, Plane, Taiga | Gantt or board? |
| Time and rates | Kimai; OpenProject time | Who bills by hour? |
| Books and invoices | ERPNext, Odoo Community | Who is the accountant? |
| Clients and pipeline | EspoCRM, SuiteCRM, Twenty | Who maintains it? |
| Internal automation | Activepieces, n8n (own use) | For clients? |
| Signature | DocuSeal, Documenso | Own brand needed? |
| Backup | restic, BorgBackup | Which storage? |
| Status and uptime | Uptime Kuma, Gatus | UI or config file? |

Detail: [accounting and ERP](accounting-erp.md),
[CRM](crm-open-source.md), [signature](e-signature-open-source.md); the
project manager's and the operations manager's `library/m4/` files
hold the rest.

## Trap

Collecting six tools because each is free. Each is a server to patch,
back up and explain to a client's security questionnaire. Count the
upkeep hours; stop at the tools someone will actually maintain
[judgment].

## Choosing

- Fits: the agency has a named person for upkeep and the need is one
  the table names. Start with backup and status (cheap, high value),
  then one task tool, then the rest.
- Does not fit: an agency with no one for servers: use paid hosted
  tools the owner approves, and put the time saved against the fee.
- Near alternative: everything in one ERP. Why not first: one large
  system is a long project; adopt the single need that hurts.
- Near alternative: a lower-cost paid suite. It fits small volume and no
  upkeep; it needs the owner.
