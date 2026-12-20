ROLE: WORKER

HELD (LEDGER 4vt): do not start until the lead lifts this line.

# W-INVOICE-DESIGN: the business-kit designer makes our invoice

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why

The owner's rule (LEDGER 4vs): our invoice template is designed by
the logo and branding team's agent, through the coded flow, never
by a hand-written page (4lc). Today the logo order's makers are text
stand-ins and `packages/business-kit` (forms-commercial: quotation
and invoice, forms-doc, kit-html, docx-out, pdf) is not joined to the
order (see docs/verification/w-launch-logo.txt NOTES).

## Done when

1. The logo order's business-kit step calls the real
   `packages/business-kit` builders (the forms, with the invoice
   among them) instead of a stand-in, behind the pre-make gate
   (org/pre-make.json, making now open: 4vp). The maker is the
   business-kit-designer role, given its service door
   (logo-and-identity pool) through the existing model door; no
   Anthropic API key or batch route (4us). Tests: the step runs the
   builders, refuses with a named reason when the gate refuses, and
   keeps the client's own colours and fonts from the order.
2. An internal order `INT-mubinflow-invoice`
   (jobs/mubinflow-invoice/order.json) for our own brand: brand data
   copied from jobs/mubinflow-ae-site/order.json (logo files,
   colours, tone); deliverable the invoice and quotation template,
   EN and AR (Arabic right to left, Gulf register). Issuer fields
   come from `supplierOf` (QuotesDone Technologies, licence 1633275,
   no tax line: 4vk), with sample rows only.
3. Run it through the order step with the creative-director review
   loop until the reviewer passes it or 5 rounds are spent. Cap USD
   10 on the job. File every round's output and the reviewer's notes
   in lab/w-invoice-design/ and a summary in
   docs/verification/w-invoice-design.txt. Never call the design
   good yourself (4tr); the reviewer and the owner judge it.
4. `packages/signup` invoice PDF (pdf.ts, invoice.ts) renders from
   the passed template with live invoice data, EN and AR; a test
   renders one invoice and checks the issuer, the rows, the totals,
   no VAT line and the Arabic name in the PDF text.
5. Tests for touched packages, `pnpm -r typecheck` for them,
   `npm run arabic`, check-lines: all pass.

Out of scope: files FIX-LOGO-LAUNCH is changing (merge
origin/claude/magical-wright-yhgtbn after it lands; until then do
items 2 and 4's tests first); LEDGER.md, HANDOVER.md, docs/briefs.
No sub-sessions; contact nobody.

Branch `claude/w-invoice-design`; push there only; no pull request.
Time limit 120 minutes. Report to session_01MHFn2qZfGw49HcEZ9PSRiG
with send_message: what was joined, rounds run and the reviewer's
verdict each round, spend, a path to the final PDF, tests, counts.
