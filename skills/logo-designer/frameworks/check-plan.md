# The check plan: what will be checked, how, against which file

Verified: 2026-12-14

## When to use it

Every deliverable carries a check plan: the `logo-brief`, the
`logo-routes`, the file set (`design-deliverable`) and the short
guidelines (`brand-guidelines`). Write it when you open the
deliverable, not after it is made. A check that has no plan is a
check nobody can re-run, and "checked" means nothing to the
Creative Director or the Quality Reviewer.

## The plan is a table

One row per check. Five columns, none empty:

| Check | How | Against which file | Pass line | When |
|---|---|---|---|---|

- Check: one thing, in plain words ("name reads at 32 px").
- How: the tool or step, with its settings (the test sheet with
  these sizes, the kit's contrast report, the machine Arabic check
  at 16, 24, 32 and 64 px, a true-size print proof).
- Against which file: a file name and version or hash: the SVG of
  the signed mark, the field sheet, the usage list, the maker's
  spec sheet, the standard's file named in another pack. Never "the
  logo". A check against a file you cannot name is a look.
- Pass line: the number or condition that passes, written before the
  run ([test sheet](../playbooks/size-test-sheet.md), "Design a test
  that has a threshold").
- When: the step that runs it (each built mark, each shown route,
  the signed mark, after the kit builds).

## The check, in order

1. List every use on the usage list and every file the deliverable
   will hold. Each is a candidate row. Done when no use is left
   without a row or a written reason.
2. For each row choose the how: the test sheet for size and shelf,
   the kit's report for clear space, palette and contrast, the
   machine Arabic check for the Arabic, the maker's sheet for a
   made object, the receiving pack's file for a format owned
   elsewhere ([BIMI](#facts-owned-by-other-packs)).
3. Name the file each check runs against. If the file does not
   exist yet, write "built at step N" and the step.
4. Write the pass line before running anything. Done when every
   row has all five columns.
5. Run the checks in the order of the When column. Record the
   result beside each row: pass, fail, not run, and the file's hash
   or version that was read.
6. Show the plan to the Creative Director with the deliverable.
   A row marked "not run" goes to open items with an owner and a
   date, never silently dropped.
7. No row says a person checked it. The words are "checked by
   automated readers" for reads, and "run by the kit" for the
   kit's own tests (`docs/standards/automated-review.md`).

## Worked case

Najma Tea (fictional): a logo-only sale, uses: shop sign, card,
cup sleeve, 16 px favicon, an inbox avatar for her marketing email.

| Check | How | Against | Pass | When |
|---|---|---|---|---|
| Name at 24 px | sheet | `najma-v2.svg` | 36/40 | built |
| Arabic dots 16 px | Arabic check | `najma-v2.svg` | 0 fused | signed |
| Text on ground | kit report | `palette.json` | AA | kit |
| Sleeve, 1 colour | proof 60 mm | maker's sheet | 0.25 pt | hand-over |
| Inbox avatar | BIMI file | none yet | its owner | open item |

- The last row has no file to check against yet: it goes into open
  items with the owner and a date and the deliverable says
  "BIMI not checked". It is not left blank and not ticked.
- The card row was missing at first. Step 1 found it: the usage list
  had a card, the plan had no row. The row was added with the
  printer's spec sheet.

## Facts owned by other packs

Do not write these here. Link and read the owner's file:

- Trade mark filing (office, fees, publication, opposition,
  decision periods): [compliance](../../compliance/SKILL.md), topic
  trade marks. Our note is in
  [trade mark hand-over](trade-mark-hand-over.md).
- BIMI (the inbox logo: file format, what the sender must have in
  place, subdomain policy, `t=y` testing of the DMARC policy): the
  `crm-email-specialist` pack, file
  `frameworks/email-authentication.md`. The mark's part is one row in
  the usage list and one row in this plan, checked against that
  pack's file. The DNS step has its own check, next.

## Before any DNS change (BIMI)

BIMI and the DMARC policy it needs are published as DNS records.
Our part is the mark; the change is the client's, and a record
changed in a freeze can break their mail. Order:

1. Ask the client, in writing, for their change-freeze calendar
   (dates, start and end) and the exemption route (who approves a
   change inside a freeze, how long it takes). Done when both are on
   file, or "none" is written with the name of who said so.
2. Compare the planned change date with the calendar. Done when the
   plan row carries a date outside every freeze, or an exemption
   reference.
3. If the date is inside a freeze, hand the request to the owner of
   the exemption route; never schedule the change around it.
4. Name the record staging in the receiving pack's order (it uses
   `t=y` to test a DMARC policy before enforcing it) and put the
   test period before the BIMI record in the plan. Do not write
   the tag's rules here; link them.
5. Mark the BIMI row "open item: DNS change by client, date,
   owner". We never edit DNS and never tick the row.

Worked case: Najma Tea's calendar freezes 1 to 15 December. The
planned record date is 10 December, so step 3 applies: the request
goes to the client's IT contact named as the exemption route, and
the row reads "BIMI not checked; date held for the freeze to end".

## Traps

- A plan written after the checks, to match what was run.
- "Against: the logo": no version, no hash.
- A pass line chosen after seeing the result.
- A row for the kit's report with no copy of the report attached.
- Ticking a row the plan has not run.
