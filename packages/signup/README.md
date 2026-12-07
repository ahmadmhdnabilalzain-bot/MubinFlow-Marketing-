# @payroll/marketing-signup

Sign-up, order, payment seam, call-back, invoice and PDF for a new
client. Pure logic over ports; no network.

- `flow.ts` e-mail proof, business name, acceptance of the terms
  and privacy notice by version and time, tier choice, payment page.
- `order.ts` a tier's lines (`TierLines`) made into an order with
  VAT. `tierLinesFrom` is the one place that reads a tier record.
  Tier prices are read as net; VAT (5%, `uae-market/money.md`) is
  added. `WEEKS_PER_PERIOD` turns pieces a week into pieces a month.
- `pay.ts` the payment port and `scriptedPay`.
- `callback.ts` verify, act once per event id, hold on failure.
- `gate.ts` `maySpend`: paid, or marked paid by the operator.
- `invoice.ts`, `pdf.ts` numbered records and a PDF built by code.
  English and Arabic, drawn as outlines. Nothing claims compliance.
- `texts/` placeholders for the terms and privacy notice: replace
  them with the owner's files (`Status: supplied`).

`book.ts` keeps the records in the Store (collections `signup-account`,
`signup-order`, `signup-payment` create-only by event id,
`signup-invoice` create-only by number; the number comes from
`issueInvoiceNumber`), so memory, disk and PostgreSQL hosts hold them
alike; `contracts/signup.ts` in the marketing tests proves it on each.
VAT is a line of its own; a boosting line carries a note that its tax
treatment is for the owner's accountant. The PDF shapes English and
Arabic with the brand kit's fonts and fontkit (right to left, joined).
