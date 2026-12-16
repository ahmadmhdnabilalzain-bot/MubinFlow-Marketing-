# Live run: brand source on website jobs (LEDGER 4lu, 4lc, 4kg)

Run on 16 Dec 2026, no paid call. `run.mjs` drives the real
`tools/visual-flow.mjs` on temporary copies; `output.txt` is its answer.
`faults.mjs` plants nine faults one at a time (`faults.txt`): each makes
its test fail and the restored file passes again.

- **A, an upgrade with a brand.** The brand (logo file, two colours,
  font) was read from the home page and stylesheet of a real public UAE
  site (ajmanbank.ae) and confirmed by the client. The concept is refused
  while its palette lacks a brand colour or it does not carry the logo;
  it is recorded when every concept keeps both. The design is refused for
  a new logo and a missing colour. An unconfirmed brand refuses the step.
- **B, a new business with no logo.** The intake records "none": the job
  records a linked logo order and its next step is the logo job. The
  concept is refused; a logo the client has not approved is refused; the
  approved logo is recorded and the concept is then made on that logo
  and its colours.

Limits: concepts, council and the business read are the repository's
fictional fixtures; the real intake chat is not touched. The logo image
itself is not stored (only its address). Engine: the host passes the
facts of the intake (`brand`, `brandConfirmed`, `brandGuidelinesOrdered`)
to `marketingClientFacts`. The signed intake must carry one field,
`brandSource` (`MarketingBrandSource`, packages/contract).
