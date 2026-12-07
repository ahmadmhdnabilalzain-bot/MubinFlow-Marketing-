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
  Latin text only; no Arabic copy yet. Nothing claims compliance.
- `texts/` placeholders for the terms and privacy notice: replace
  them with the owner's files (`Status: supplied`).

`book.ts` is the memory store; a PostgreSQL one needs unique keys on
(issuer, year, number) and on the event id.
