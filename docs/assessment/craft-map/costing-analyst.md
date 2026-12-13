# Craft map: costing-analyst

Unit M1. Scope: price a client's package from first principles: every
paid call, retry and pass-through, in AED from a dated rate card, to a
cost sheet, a selling price and a variance check each month.

## How this map was built

Topics come from the profession's own sources, not from the pack:

- Horngren, Datar and Rajan, Cost Accounting; CIMA and ACCA
management-accounting syllabi (costing, variance, budgeting,
decision analysis) as topic lists.
- AACE International cost-estimating classes and the PMI estimating
guidance; Hubbard, How to Measure Anything (ranges and calibration).
- Nagle and Muller, The Strategy and Tactics of Pricing; Van
Westendorp and Gabor-Granger price research; Simon, Confessions of
the Pricing Man.
- Film and production budgeting texts and guild rate-card structure
(above-the-line, below-the-line, post, contingency, usage); media
buyers' rate-card and CPM guidance.
- Cloud and AI cost management: FinOps Foundation framework and
vendor pricing pages as topic lists.
- Senior cost-estimator, commercial-manager and pricing-analyst job
descriptions; UAE VAT and currency rules from the pack's sources.

`~` is `skills/costing-analyst/`. HELD: dedicated file at working
depth. THIN: present but missing the stated part. MISSING: no text.
Judged by file names, sizes and text search of the loaded packs.

Topics: 74. Held: 31. Thin: 35. Missing: 8.

## 1 Estimating method

- HELD: Method and formula for a cost sheet (~frameworks/method-and-formula.md)
- HELD: Estimating a package (~playbooks/estimate-a-package.md)
- HELD: Estimating from an inquiry (~playbooks/estimate-from-an-inquiry.md)
- HELD: Deliverable-to-service map (~frameworks/deliverable-to-service-map.md)
- HELD: Service-route lines and run counts (~frameworks/service-route-lines.md,
  ~frameworks/service-run-counts.md)
- HELD: Retries and rejected outputs (~frameworks/retries-and-rejects.md)
- HELD: Coverage and film-seconds (~frameworks/coverage-and-film-seconds.md)
- HELD: Resolution and resizes (~frameworks/resolution-and-resizes.md)
- HELD: Cost-sheet checks (~checklists/cost-sheet-checks.md)
- THIN: Estimate classes and accuracy ranges (AACE style)
  (~frameworks/method-and-formula.md). Lacks: class definitions and stated error
  bands per class
- THIN: Range estimating and Monte Carlo for cost (~scripts/ only rate-card
  check). Lacks: three-point and simulated totals for uncertain scopes
- THIN: Calibration of estimates against actuals
  (~playbooks/monthly-variance-check.md). Lacks: a bias log and a correction
  rule per service
- MISSING: Parametric and analogy estimating from past packages ( ). Lacks: a
  store of past packages with unit rates for new quotes
- THIN: Contingency and risk allowances (~checklists/cost-sheet-checks.md).
  Lacks: a rule for sizing contingency by uncertainty class
- MISSING: Learning-curve and volume effects on unit cost ( ). Lacks: when
  repeated outputs cost less per unit

## 2 Rate card and sources

- HELD: Rate card structure (~frameworks/rate-card.md)
- HELD: Refreshing the rate card (~playbooks/refresh-rate-card.md,
  ~scripts/check-rate-card-rows.mjs)
- HELD: Token budgets (~frameworks/token-budgets.md)
- HELD: GPU render lines (~frameworks/gpu-render-lines.md)
- HELD: Media rates (~frameworks/media-rates.md)
- HELD: UAE benchmarks (~frameworks/uae-benchmarks.md)
- THIN: AI model pricing mechanics (cache, batch, tiers, long context)
  (~frameworks/token-budgets.md, ~tools.md). Lacks: per-model pricing rules and
  price-change tracking
- THIN: Image, video and voice generation pricing per vendor (~tools.md,
  higgsfield/, elevenlabs/, gemini/). Lacks: credit-versus-dollar conversions
  per product and plan
- THIN: Cloud, hosting and relay costs (~frameworks/shared-and-fixed-costs.md).
  Lacks: FinOps-style allocation of shared infrastructure
- THIN: SaaS subscription and seat costs
  (~frameworks/shared-and-fixed-costs.md). Lacks: per-seat, usage and
  annual-prepay effects
- THIN: API quota, overage and rate-limit costs (~tools.md). Lacks: quota tiers
  and what a limit breach costs
- MISSING: Vendor price benchmarking and negotiation ( ). Lacks: how to compare
  vendors and when to ask for volume terms
- THIN: Currency handling: USD, AED peg, rounding
  (~frameworks/currency-and-rounding.md). Lacks: exposure to other currencies
  and a refresh trigger

## 3 Pricing

- HELD: Price rule (multiple of cost) (~frameworks/price-rule.md)
- HELD: Price ladders and cuts (~frameworks/price-ladder-and-cuts.md)
- HELD: Client price and VAT; reverse costing
  (~frameworks/client-price-and-vat.md, ~frameworks/reverse-costing-and-vat.md)
- HELD: Fit a package to a budget (~playbooks/fit-a-package-to-a-budget.md)
- HELD: Terms and over-budget offers
  (~frameworks/terms-and-over-budget-offers.md)
- HELD: Multi-month package costing (~playbooks/cost-a-multi-month-package.md)
- HELD: Arabic client price line (~frameworks/arabic-client-line.md)
- THIN: Pricing strategy methods (value, competitor, cost-plus trade-offs)
  (~frameworks/price-rule.md). Lacks: when cost-plus is wrong and how to test
  price
- MISSING: Price research: Van Westendorp, Gabor-Granger, conjoint ( ). Lacks:
  question set, sample need, reading of results
- THIN: Discount design and approval limits
  (~frameworks/price-ladder-and-cuts.md). Lacks: discount tiers, approval ladder
  and floor rules
- THIN: Break-even, margin and contribution analysis
  (~frameworks/shared-and-fixed-costs.md). Lacks: break-even and contribution
  tables for each package
- THIN: Customer profitability and cost-to-serve
  (~frameworks/shared-and-fixed-costs.md). Lacks: activity-based cost-to-serve
  by client
- THIN: Annual price rises and indexation
  (~frameworks/terms-and-over-budget-offers.md). Lacks: rise policy and client
  notice
- THIN: Quote validity, terms and change pricing
  (~frameworks/terms-and-over-budget-offers.md). Lacks: validity dates and
  change-order pricing rules

## 4 Pass-through, production and media costs

- HELD: Pass-through lines (~frameworks/pass-through-lines.md)
- HELD: Field work cards and field-work costing (~frameworks/field-work-card.md,
  ~playbooks/cost-field-work.md)
- HELD: Hybrid shoot costing (~frameworks/hybrid-shoot-and-quotes.md,
  ~playbooks/cost-a-hybrid-shoot.md)
- HELD: Post-production mix (~playbooks/cost-the-post-mix.md)
- THIN: Film production budget structure (above and below the line)
  (~frameworks/hybrid-shoot-and-quotes.md). Lacks: a full line-item budget form
  and UAE crew day-rate ranges
- THIN: UAE permit and location fee lines
  (uae-media-buying/rates-and-budgets.md,
  compliance/outdoor-and-site-permits.md). Lacks: shoot-permit fee tables and
  who pays
- MISSING: Talent, usage and buy-out costing ( ). Lacks: usage terms, territory,
  duration, renewal costs
- MISSING: Music, stock and font licence costing ( ). Lacks: licence tiers and
  cost per use
- THIN: Out-of-home, press and audio rate reading
  (uae-media-buying/rates-and-budgets.md). Lacks: rate-card-to-net conversion
  and agency commission lines
- THIN: Influencer and creator fee benchmarks (~frameworks/field-work-card.md).
  Lacks: tier-based fee ranges and usage add-ons
- THIN: Print, packaging and production runs (~checklists/cost-sheet-checks.md).
  Lacks: print quantity breaks, proofing and wastage
- THIN: Ad spend budgeting separate from fees
  (~frameworks/pass-through-lines.md, uae-media-buying/rates-and-budgets.md).
  Lacks: platform minimums, pacing and unspent-budget rules
- THIN: Third-party licences and subscriptions at cost
  (~frameworks/pass-through-lines.md). Lacks: licence-chain costing

## 5 Control and variance

- HELD: Monthly variance check (~playbooks/monthly-variance-check.md)
- HELD: Variance split (~frameworks/variance-split.md)
- HELD: Shared and fixed costs (~frameworks/shared-and-fixed-costs.md)
- THIN: Standard costing and rate-versus-usage variance
  (~frameworks/variance-split.md). Lacks: standard-cost update rules, mix
  variance
- THIN: Budget versus actual reporting to the managing director
  (~playbooks/monthly-variance-check.md). Lacks: a one-page margin bridge
- THIN: Cost forecasting and run-rate projection
  (~playbooks/monthly-variance-check.md). Lacks: run-rate method and
  early-warning triggers
- THIN: Cost reduction methods (model choice, caching, batching)
  (~frameworks/token-budgets.md). Lacks: a ranked list of savings and quality
  risks
- MISSING: Cost anomaly detection from the run log ( ). Lacks: thresholds and
  alerts built on usage data
- THIN: Audit trail and evidence for each rate
  (~scripts/check-rate-card-rows.mjs). Lacks: source retention and sign-off
  steps

## 6 Tools and reporting

- THIN: Spreadsheet modelling craft (structure, checks, protection)
  (~templates/cost-model.md). Lacks: model-review rules, named ranges, test
  cases
- THIN: Scripted cost models and tests (~scripts/check-rate-card-rows.mjs).
  Lacks: a script that rebuilds a cost sheet from the card and run counts
- THIN: Cost dashboards and visual reporting (~tools.md). Lacks: dashboard
  design for margin and variance
- THIN: Costing for AI-operated services as a whole
  (~frameworks/method-and-formula.md). Lacks: agency-wide model of cost per
  agent role
- MISSING: Tax and VAT treatment of foreign vendor charges ( ). Lacks:
  reverse-charge on vendor bills and recoverability
- THIN: Documents: cost-sheet and client price page (~templates/cost-model.md,
  ~templates/review-cost-sheet.md)

## Choosing the approach

Does the pack teach how to pick between options for a given brief
(fit, misfit, why not the alternatives)? Rule: `LEDGER.md` 4gx,
techniques are never defaults.

- HELD: Fitting a package to a budget with options
  (~playbooks/fit-a-package-to-a-budget.md)
- HELD: Offering over-budget alternatives
  (~frameworks/terms-and-over-budget-offers.md)
- THIN: Choosing the model or vendor by cost and quality
  (~frameworks/token-budgets.md). Lacks: a per-task fit table with why-not
- THIN: Choosing the price ladder shape for a client
  (~frameworks/price-ladder-and-cuts.md). Lacks: fit rules by client size

## Tools a top costing analyst uses

- Spreadsheets (Google Sheets, LibreOffice Calc): free. Pack: model
templates; no structured-model rules.
- Python, R and Monte Carlo packages: free. Pack: one check script
only.
- Vendor pricing pages and estimate endpoints (Anthropic,
Higgsfield, ElevenLabs, Gemini, RunPod, Google Maps, Cloudflare):
free to read. Pack: `~tools.md` names each and the estimate
endpoint; depth by vendor is partial.
- Accounting export (Zoho Books, Xero paid; ERPNext open-source):
see the managing-director map. Pack: none.
- Cost estimating software (paid, such as production budgeting
packages): needs the owner. Pack: none.
- FinOps dashboards (open-source OpenCost, cloud billing exports):
usable. Pack: none.
- Currency feeds (central bank pages): free. Pack: peg rule only.

## Ranked gaps and units of work

- CA-1 Production and licence costing (rank 1, 10 topics): film
budget structure, UAE crew and permit tables, talent and usage,
music, stock and font licences, print runs, influencer fees, OOH
net-from-card, ad-spend rules, third-party licence chains. Adds
`frameworks/production-budget-structure.md`,
`frameworks/usage-and-buyouts.md`,
`frameworks/licence-costing.md`,
`frameworks/uae-production-rates.md`.
- CA-2 Estimating science (rank 2, 9 topics): estimate classes,
Monte Carlo, calibration, analogy store, contingency, learning
curves, standard costing, run-rate forecast, anomaly detection.
Adds `frameworks/estimate-classes.md`,
`frameworks/cost-simulation.md`, `scripts/cost-simulate.mjs`,
`frameworks/estimate-calibration.md`.
- CA-3 Pricing analytics (rank 3, 9 topics): price research,
strategy methods, discount design, break-even, cost-to-serve, rises,
quote terms, vendor benchmarking, savings ranking. Adds
`frameworks/price-research.md`, `frameworks/discount-ladder.md`,
`frameworks/cost-to-serve.md`.
- CA-4 Vendor and AI price mechanics (rank 4, 6 topics): model
pricing rules, generation pricing per vendor, cloud and SaaS
allocation, quotas, FX exposure, foreign-vendor VAT. Adds
`frameworks/vendor-pricing-rules.md`,
`frameworks/finops-allocation.md`.

## Held in full

Cost-sheet method, rate-card structure and refresh, token and GPU
lines, price rule and ladders, pass-through lines, hybrid shoot costing
and the monthly variance check need no unit.

