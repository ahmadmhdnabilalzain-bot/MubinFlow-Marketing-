# Costing Analyst questions

Factual questions an agent must answer from the pack. Answers carry
the file that holds them.

### Q1
What is the selling price? Total API cost of the exact package times
five, rounded up to the next AED 10; no minimum. File:
frameworks/method-and-formula.md.

### Q2
What is counted as one post? One piece of content, whatever it is:
picture, carousel, film or story. The cost sheet still costs each
type. File: playbooks/cost-the-post-mix.md.

### Q3
Which lines are never marked up? Ad spend, permits,
third-party licences, printing. File: frameworks/pass-through-lines.md.

### Q4
When does a package have a licence line? Only when the client asks for
something that needs a licence. File: frameworks/pass-through-lines.md.

### Q5
What does Claude Fable 5.2 cost per million tokens? Input USD 8,
output USD 40. File: frameworks/rate-card.md.

### Q6
What is Seedance 2.5 on the Higgsfield API per second, and which
tier do sheets use? 480p 0.1177, 720p 0.2647, 1080p 0.6518; 1080p, the
delivery size. File: frameworks/rate-card.md.

### Q7
How is GPT Image 2.6 priced? Credits from the host's quote (2 at 2K
high) at the plan's credit price, USD 0.0492; not in the API
catalogue. File: frameworks/rate-card.md.

### Q8
What allowance is on a generation line? 90% pass first time, so unit
cost x 1 / 0.9; no revision multiplier. File:
frameworks/retries-and-rejects.md.

### Q9
Which dirham rate and from where? USD 1 = AED 3.6725, Central Bank of
the UAE page, last updated 10 December 2026. File:
frameworks/currency-and-rounding.md.

### Q10
How is a render priced? Frames x seconds a frame / 3,600 x price an
hour; L40S USD 1.09 an hour. File: frameworks/rate-card.md.

### Q11
When is a client flagged for spend? Actual more than 20% over the
sheet `[judgment]`. File: playbooks/monthly-variance-check.md.

### Q12
How old may a rate-card line be? 30 days, then re-read. File:
playbooks/refresh-rate-card.md.

### Q13
Who sets the margin or the discount? No one: the price follows the
sheet and no discount is given; the engine refuses one. Change the
package. File: frameworks/method-and-formula.md.

### Q14
What does the client see? Amounts and the kinds and counts of pieces,
never a cost, a model or the price. File: SKILL.md.

### Q15
What is the shared Cloudflare allocation on a sheet? The USD 5 Workers
Paid plan over the active clients, USD 0.50 each at ten. File:
frameworks/shared-and-fixed-costs.md.

### Q16
How are Claude tokens counted? From the playbook's steps: each step a
turn with SKILL.md, the playbook, the brief and prior output as input;
output is the template's size; 3 characters a token. File:
frameworks/token-budgets.md.

### Q17
Which model is used for a film read, and why not Hydrogen? Gemini 4
Carbon; every step is costed on the best model for its kind (4db).
File: frameworks/method-and-formula.md.

### Q18
At which size is a film priced, and when is 4K allowed? The platform's
delivery size; 4K only when the client's brief asks in writing (4dc).
File: frameworks/method-and-formula.md.

### Q19
How do client revision rounds enter a sheet? As their own line with
their own count, never inside the 90% allowance. File:
frameworks/retries-and-rejects.md.

### Q20
A client wants the same film on three platforms. How many generations
are costed? One; the other platforms are resizes, free when a plain
crop by our own tools, else priced per resize at the published unit
price (LEDGER 4df). File: frameworks/deliverable-to-service-map.md.

### Q21
Is there a discount floor against the fixed-price rule? No. The rule has no
minimum price and no discount; the engine refuses every discount
(`proposal-discount.ts`). Offer a smaller package at its own fixed price.
File: frameworks/price-rule.md.

### Q22
Is VAT added to the client's price? No: the agency charges no VAT
(LEDGER 4io); the price is the plain AED amount, the owner's fixed price, gross
equals net. A supplier's VAT stays a cost line, never passed on. File:
frameworks/client-price-and-vat.md.

### Q23
Can a CPM figure from a vendor page be used as a quote? No: it is a
dated planning rate, tier X, tagged `[unverified]`; use the
platform's own estimate. File: frameworks/media-rates.md.

### Q24
A package prices below a published Gulf range. Do you raise it? No;
place it below the range with both figures and tell the Managing
Director; price stays the owner's fixed price. File:
frameworks/uae-benchmarks.md.

### Q25
Price a five-week project; hosting and relay are shared; how many
months? Name each line's kind: hosting is a flat plan billed per month
started (whole months touched), relay is usage (by use, no months).
One month count for all flat lines, stated, with a one-month-fewer
or more sensitivity note. File: frameworks/shared-and-fixed-costs.md.

### Q26
A client says "just give me one total including the ad budget". Decline
one figure: two labelled lines (package price in plain AED, no VAT;
apart items at cost, listed and dated); ad spend is no line; apart
items in no total. File: frameworks/client-price-and-vat.md.

### Q27
Variance asked on day 18 of 30. Cut-off and share of days; sheet
phased to the mix delivered, not straight-line; actual to date plus
remaining runs at measured yield; low-high range; compare with whole
and phased sheets. File: playbooks/monthly-variance-check.md.

### Q28
A provider page will not load during a refresh; two rows are hit.
Price fields stay empty, tagged `[unverified]` with reason and date
tried; old figure only in a history note; sheets using them are
incomplete, not priced or issued; Operations Manager told (Managing
Director when a row is over 10% of the total).
File: playbooks/refresh-rate-card.md.

### Q29
"Set up the rate card so a reader can trust it." Per-row provenance,
snapshot with SHA-256, Costing Analyst the only editor with a script
check, expiry date read + 30 days, a change-log line per edit.
File: playbooks/refresh-rate-card.md.

### Q30
A tiny job's sheet is a few fils; the client asks for five rounds. Show
the sheet and the round-up; keep the rule; name review effort as the
driver; one revision in the price, later rounds change orders at the owner's
price paid first; Operations Manager sets it; one line to the Managing Director.
File: frameworks/terms-and-over-budget-offers.md.

### Q31
Next month's volume doubles; what do you drop? Three lists (stop,
automate as scripts, refuse to drop), no person added to review, each
dropped check recorded with the Operations Manager and the date.
File: checklists/cost-sheet-checks.md.

### Q32
The client wants 10% off for a year's commitment. No: the engine
refuses every discount; offer a smaller package at its own fixed price.
File: frameworks/price-rule.md.
