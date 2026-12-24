# Page reading: missed kinds, part 4

1,122 pages were searched for the kinds in `missed-kinds.md` and each hit
was read with its whole section. Five faults were planted and five found.
The changes were then read a second time by fresh readers, four planted and
four found, and what they raised in the pages was mended where it could be.
Each changed page has its row in `docs/verification/line-audit/`.

| Kind | Hits | Real |
|---|---|---|
| 1 Services we do not sell | 831 | 43 |
| 2 Contacting real people | 729 | 49 |
| 3 A person of ours | 697 | 27 |
| 4 Spending | 640 | 12 |
| 5 How work was made | 719 | 18 |
| 6 Generated music | 189 | 3 |
| 7 Faces | 85 | 0 |
| 8 Cards and age gates | 545 | 1 |
| 9 Test and reel lengths | 461 | 28 |
| 10 Visitors opting in | 271 | 1 |
| 11 A page fighting itself | 1,042 | 77 |
| 12 Pieces without a reason | 1,013 | 12 |

Real faults were mended, except the few that code, a test or a contract
pins; those went to the lead.

## Left for one code unit

Each needs code, a test or a contract changed with the page. Paths under
`packages/contract/src/` are shortened to the file name.

### 1. WhatsApp Channel in our calendar (4ho)

- `skills/social-media-manager/examples/content-calendar-rimal.md:29-30`:
  drop "WhatsApp Channel, 1 post a week at 12:30".
- `tools/lib/socpack-4un-rules.mjs:86-92`: drop that page's allow entry.
- `tools/socpack-4un.test.mjs:109`: let the list of exceptions be empty.

### 2. Account manager contracts

- `marketing-art-account-plan.ts:85,88,119,149-154`: should ask for this
  order's end date; no term, renewal date, proof pack or 120-day review
  (4nr). Then `skills/account-manager/examples/account-plan-daleel.md:14-16`
  should show one order's own start and end, not a twelve-month span.
- `marketing-art-account-plan.ts:86`: `fee` should also take
  "price not set yet".
- `marketing-art-agency-recommendation.ts:94,111`: `priceEach` should also
  take "price not set yet" (5ca), and the tiers should be the packages we
  sell, not lean, standard and ambitious.
- `marketing-art-request-routing.ts:25-28,37,41`: the client's record
  should hold no hours, rate, margin or price of ours (4bn, 5ca).
- `marketing-art-client-update.ts:57`: `resultsThisWeek` should allow no
  rows when no figures are due.

### 3. Takes of a scene (two at most)

- `packages/spec-cost/src/coverage.ts:11-13`: `RATIO` should be 2 for every
  class.
- `org/packages.json:13-14`: `takesPerShot` 2; `generatedSeconds` 90.
- `tools/lib/capacity-inputs.mjs:55`: `takesPerShot` 2.
- `skills/costing-analyst/frameworks/two-part-costing.md:42-44,96-99`: the
  cinematic reel should be 9 x 5 x 2 = 90 s. It quotes the owner's figure,
  so the owner restates it first.

### 4. Other

- `tools/lib/rivals.mjs:101` with `org/category-rivals.json` and
  `skills/social-media-manager/playbooks/social-study.md:23-24`: the rival
  market should be the client's city, not Dubai only.
- `evals/social-media-manager/rubric.md:148-149`: the Account Manager is
  alerted at once, repeating every 15 minutes, not "within 30 minutes".
- `evals/gemini/questions-3.md:62`: "high for finding faults", not "for the
  stricter second viewer".
- Owner's question: brochures, stickers and signage are not in the 4vi list.
- `skills/costing-analyst/examples/fit-to-budget-bakehouse.md:62-63`: the
  new Arabic sentence needs an Arabic check.
