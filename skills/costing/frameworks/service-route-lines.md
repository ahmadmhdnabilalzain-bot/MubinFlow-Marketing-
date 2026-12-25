# Service route lines

Use when an inquiry for a standalone service is costed (LEDGER 4dw,
4qr). One block per route. Units, prices and dates come from the
[rate card](rate-card.md); this file only says which lines a route has.
The price is the owner's fixed price, never worked from
these lines; the included rounds are never a line
([method](method-and-formula.md)). Provider fees are never a line
(LEDGER 4dy).

Counted runs for the three services, with worked prices, are in
[run counts](service-run-counts.md). Terms and what to say to an
offer the terms do not sell: [terms](terms-and-over-budget-offers.md).

## Logo and identity
- Claude runs: Brand Identity Designer (brief, routes, files), Creative
  Director review, Arabic Language Editor and Gulf Arabic Reader when
  the mark carries Arabic, Quality Reviewer; each with a token budget
  ([budgets](token-budgets.md)).
- Generation: one still per route for exploration and one per mock-up,
  at the route count in the scope; the 90% allowance applies
  ([pass rate](retries-and-rejects.md)).
- Files: vector and raster exports by the agency's own tools, zero
  paid cost; one line saying "exports: none paid".
- Rounds: two included (4qr), never a line.

## Website design and build
- Claude runs: Web Developer (design, build, tests), Copywriter and
  Arabic Language Editor for Arabic, Quality Reviewer, Creative
  Director review; scaled by page count and languages.
- Generation: stills and, where the brief has them, short loops per
  page type; 3D or rendered scenes add GPU time at the rate card.
- Staging and checks on the agency's own tools; the client's domain,
  host, gateway and shop are the client's own, never a line.
- Rounds: two included on the delivered pages, never a line.

## Company profile and business kit
- Claude runs: Brand Identity Designer (profile, kit), Copywriter and
  Arabic Language Editor and Gulf Arabic Reader for Arabic, Graphic
  Designer, Quality Reviewer; scaled by page count and kit items.
- Generation: one still per page that needs a picture, per language
  edition only where the picture changes.
- Print files by the agency's own tools; printing and paper are a
  line kept apart ([apart](pass-through-lines.md)).
- Rounds: two included on pages and items, never a line.

## Scheduling (posting a client's content, LEDGER 4gq)
- Access: one connected account per platform, posting rights only;
  priced at the scheduling API's per-account month rate
  ([rate card](rate-card.md)). Per-post fee: none published, a line
  at USD 0 so the sheet shows it was read.
- Claude runs: Social Media Manager, month grid (once); Social Media
  Manager, schedule, one run per piece, which queues the piece to all
  its platforms; Analyst, monthly report, for the posted-against-
  planned check ([budgets](token-budgets.md)).
- No generation, no files, no content: the client's content is
  checked by the Quality Reviewer inside the content step, not here.
- Month rule: the line repeats each month; the sheet is one month.
- No price of its own: scheduling is inside the content package
  (LEDGER 4ul). The sheet shows the cost and flags a dear one. A dear
  sheet says why: the account band, the account count, the number of
  pieces.
- Worked month: [scheduling, 12 pieces](
  ../examples/scheduling-three-times-a-week.md).

## Campaigns (LEDGER 4gr)
- Lines: the model and API costs of the profile audit, the build, the
  launch, optimisation and reporting. Price: held until cost is measured (4ro),
  no VAT charged; the lines are our cost. Content the campaigns use
  is costed as content. Ad spend is the client's own, on its own ad
  account and card, and is never on the agency's invoice or sheet.

## Never
A fourth route line, a cost shown to the client, or a
revision line or allowance for the included rounds.

## Choosing
- Website, logo, profile and kit: one block per route; the included
  rounds are never a line. Does not fit: a monthly social package
  ([estimate a package](../playbooks/estimate-a-package.md)).
- Provider fees (domain, host, gateway, shop): never a line.
- Near alternative, a fixed price per route: ignores page count and
  languages; not chosen.

## Traps and decisions
- Trap: adding a fourth route line or a provider fee to make a quote
  look complete; the three lines of the route are the whole.
- Trap: leaving out the review, Arabic or reader runs of a Gulf
  client's route ([run counts](service-run-counts.md)).
- Decision: a missing scope variable stops the pricing and goes back
  to the Account Manager as exact questions, never a guess.
