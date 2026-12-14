# Open-source tools: licence, hosting and the owner's line

Verified: 2026-12-14

Read before the agency runs any tool it did not buy. Nothing here is
adopted: the choice is made per agency need, and any hosting cost
needs the owner. Not legal advice; the agency's counsel confirms a
licence reading before a tool carries client work.

## Rule

Read the licence file of the exact version you will run, on the day,
and write down four answers: may the agency use it for clients, may it
change it, must it publish what it changes, which parts are paid. A
product page saying "open source" is not the licence.
`scripts/tool-fit.mjs` turns the four answers into ok, check or stop.

## What the licence files said on 14 December 2026

| Tool | Licence read | Kind |
|---|---|---|
| OpenProject | GPL v3 [S10340] | copyleft |
| Plane | AGPL v3 [S10343] | network copyleft |
| Taiga | MPL 2.0 [S10346] | weak copyleft |
| ERPNext | GPL v3 [S10301] | copyleft |
| Odoo Community | LGPL v3 [S10300] | weak copyleft |
| EspoCRM | AGPL v3 [S10304] | network copyleft |
| SuiteCRM | AGPL v3 [S10305] | network copyleft |
| Twenty | AGPL v3, some files commercial, some MIT [S10306] | mixed |
| Activepieces | MIT, except `ee` folders [S10369] | permissive + paid |
| n8n | Sustainable Use License, `.ee.` files paid [S10372] | not open source |
| DocuSeal | AGPL v3 plus attribution term [S10307] | network copyleft |
| Documenso | AGPL v3; `packages/ee` commercial [S10308] | mixed |
| Kimai | AGPL v3 [S10349] | network copyleft |
| restic | BSD 2-Clause [S10360] | permissive |
| BorgBackup | BSD 3-Clause (read: three conditions) [S10362] | permissive |
| Uptime Kuma | MIT [S10364] | permissive |
| Gatus | Apache 2.0 [S10367] | permissive |

## What each kind lets a paid agency do

- Permissive (MIT, BSD, Apache): use for clients, change, charge for
  the service. Keep the notice. Apache adds a patent grant.
- Weak copyleft (MPL, LGPL): use for clients and charge. Changes to
  the covered files stay under the same licence if you pass them on.
  Odoo Community is LGPL; the paid Enterprise edition is a separate
  product and is not covered by this reading [unverified].
- Copyleft (GPL): use for clients and charge for running it. Copies
  you hand to someone else carry the same licence and source.
- Network copyleft (AGPL): the same, and section 13 adds that if you
  change the program and users reach it over a network, you offer
  those users the source of your version [S10311]. Unchanged, the duty
  is light. A changed copy run for a client is the case to check.
- Source-available (n8n): not open source. The text allows use or
  change "only for your own internal business purposes or for
  non-commercial or personal use", and passing it on only free of
  charge for non-commercial purposes [S10372]. Running it as a
  service for clients is outside what was read; the agency's own
  internal automations are inside it.

Trap: a repository says "open source" in its README while one folder
or file prefix is under a paid licence (Activepieces `ee`, Documenso
`packages/ee`, Twenty files marked `@license Enterprise`, n8n `.ee.`).
The feature you need may be in the paid part. Check before you promise
a client a feature.

## Data location

A self-hosted tool keeps its data where you run it: the server's
disk, its database, its file store. For client data the choice of
server and country is a decision about the client's contract and the
data protection law of the day; the agency's counsel confirms
(see the pack's `uae.md` and
[continuity and security](../g12/continuity-and-security.md)). Rule:
record per tool the server, the country, the backup copy and who
holds the keys, before the first client record goes in.

## Hosting cost

Every tool above needs a server, a domain, backups and an hour of
attention a month [judgment]. The server price is read from the host's
page on the day. Any paid server, domain or support plan needs the
owner, with this file's recommendation and the cost of doing without.

## Quality gate

- The licence file of the version was read on the day and dated.
- The four answers are written; the script's verdict is attached.
- Paid parts the feature needs are named, or "none needed".
- Server, country and backup are named; the cost is stated for the
  owner. Nobody has run a client record through the tool yet.

## Choosing

- Fits: any decision to run a tool you do not pay for, before a
  product comparison. Use the per-need files first
  ([accounting](accounting-erp.md), [CRM](crm-open-source.md),
  [signature](e-signature-open-source.md), [stack](stack-choice.md)).
- Does not fit: a tool the agency already pays for; read its contract
  instead.
- Near alternative: buy a hosted plan. Why not by default: it costs
  money (needs the owner) and moves client data to the vendor's
  servers. It fits when nobody can own backups and updates.
