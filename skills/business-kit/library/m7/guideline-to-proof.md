# Playbook: from a signed guideline to a proofed kit item

Verified: 2026-12-14 (composes this unit's files).

## Trigger

A signed brand guideline exists and a kit item (card, letterhead,
invoice template, signature, pack insert) must be built, checked and
handed to the client.

## Inputs

Signed `brand-guidelines` and logo, the kit list, the client's tools
(Office, mail, printer), the data sheet confirmed by the client.

## Steps

1. Build the mapping table from the guideline ([guideline to kit](
   guideline-to-kit.md)). Done when each row has a test.
2. Set the process and one finish per item ([process and finish by
   item](choosing-process-and-finish-by-item.md)). Done when a near
   alternative has a reason.
3. Pick the tool by the client's file chain ([DTP tools and
   dielines](dtp-tools-and-dielines.md)). Done when the Arabic test is
   shown or the tool is kept to Latin.
4. If the item is an invoice or quotation: slot to field one to one
   ([e-invoice layout](einvoice-layout.md)). Done when the adviser is
   named.
5. If the item is for staff to edit: build the Office template and
   run the test paragraph ([Arabic in office tools](
   arabic-in-office-tools.md)). Done when it passes in the client's
   tool.
6. If it is a signature: check with `../../scripts/signature-check.mjs`
   and render it in code at both widths ([email signatures](
   email-signature-clients.md)). Done when screenshots are filed. We
   send no test mail; the client checks its own mail apps.
7. Export the PDF and preflight it ([preflight](preflight-profiles.md)).
   Done when fonts, boxes and ink pass and the report is saved.
8. Run the confirm gate and hand off per the pack's playbooks (see
   [run the confirm gate](../../playbooks/run-the-confirm-gate.md)).

## Decision points

- Guideline silent or old: ask for the current version and record
  derived values; never edit it.
- A vendor demands native Adobe files: name the owner decision.
- A finish risks fine Arabic: sample first, or leave it flat.

## Quality gate

Table, process, tool, test and preflight each recorded; no claim of
compliance or approval; client-responsibility words in the hand-off.

## Output

The item, the proof line, the preflight report, test screenshots, in
the `business-kit` template.

## Worked example (invented)

Najma Pharmacy, a card and an editable invoice template. Mapping table
of 7 rows; card digital 500, soft stock, no foil; invoice slots named
after the fields the adviser supplied; Word template passes the test
paragraph; PDF preflighted with Ghostscript: fonts embedded, trim box
set. Hand-off with the client's words and the adviser's name.

## Choosing

- This playbook: any item built from a signed guideline. Misfit: a
  job with no guideline; start with the find-the-direction playbook.
- Per-item playbooks (card, stationery, invoice): the build detail;
  this one sits above them.

## Failure modes

- Building before the table; finding the conflict at proof.
- A tool chosen by habit, then Arabic fails at the printer.
- A preflight run on the wrong version of the PDF.
