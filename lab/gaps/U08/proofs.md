# U08 proofs: plant a fault, see the test fail, remove it, see it pass
### Fault 1: package 1 at x 5 (25,000) in org/prices.json - table test
```
not ok 1 - the table holds the agreed prices, no VAT, no email, no WhatsApp
    + actual - expected
  name: 'AssertionError'
  expected:
# pass 4
# fail 1
```
### Fault 1: same, engine mirror test
```
     × engine table equals org/prices.json, no VAT line 6ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/marketing/proposal.test.ts > fixed price table (4hj, 4ho, 4hq, 4hs, 4hz) > engine table equals org/prices.json, no VAT line
AssertionError: expected { 'social-package-1': 5000, …(8) } to deeply equal { 'social-package-1': 25000, …(8) }
      Tests  1 failed | 17 passed (18)
```
### Fault 2: VAT line set to 5%
```
not ok 1 - the table holds the agreed prices, no VAT, no email, no WhatsApp
    + actual - expected
  name: 'AssertionError'
  expected:
# pass 4
# fail 1
```
### Fault 3: engine table prices scheduling at x 20 (16,000)
```
     × engine table equals org/prices.json, no VAT line 7ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/marketing/proposal.test.ts > fixed price table (4hj, 4ho, 4hq, 4hs, 4hz) > engine table equals org/prices.json, no VAT line
AssertionError: expected { 'social-package-1': 5000, …(8) } to deeply equal { 'social-package-1': 5000, …(8) }
      Tests  1 failed | 17 passed (18)
```
### Fault 4: talent at x 1.3
```
     × is the same rate at every payout, no bands 6ms
     × joins the quote total for every talent type 1ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/marketing/proposal.test.ts > talent at x 1.2 (4hp, 4fz) > is the same rate at every payout, no bands
AssertionError: expected 39000 to be 36000 // Object.is equality
 FAIL  tests/marketing/proposal.test.ts > talent at x 1.2 (4hp, 4fz) > joins the quote total for every talent type
AssertionError: expected 390000 to be 360000 // Object.is equality
      Tests  2 failed | 16 passed (18)
```
### Fault 5: proposal multiplier 6 while the plan default stays 5
```
     × engine table equals org/prices.json, no VAT line 7ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/marketing/proposal.test.ts > fixed price table (4hj, 4ho, 4hq, 4hs, 4hz) > engine table equals org/prices.json, no VAT line
AssertionError: expected 5 to be 6 // Object.is equality
      Tests  1 failed | 17 passed (18)
```
### Fault 6: costing SKILL.md says campaign work is cost x 20 again
```
not ok 4 - the pack no longer pins x 20 for campaigns (4gr)
    The input was expected to not match the regular expression /campaign work is cost x 20/i. Input:
  name: 'AssertionError'
  expected:
# pass 4
# fail 1
```
### Fault 7: website has no scope list
```
not ok 3 - every priced service has a full-scope cost list (4hm)
  name: 'AssertionError'
  expected: true
# pass 4
# fail 1
```
### Fault 8: old UGC bands in creator-price.mjs
```
not ok 1 - flat 20 per cent at every price (4hp)
  name: 'AssertionError'
  expected: 360
not ok 2 - no band edges: 500, 2500, 5000, 10000 stay at x 1.2
  name: 'AssertionError'
  expected: 600
not ok 8 - a talent line is price x 1.2 for every type (4hp, 4fz)
  name: 'AssertionError'
```
### Fault 5 again: agreement test now reads the table's multiplier
```
     × engine table equals org/prices.json, no VAT line 6ms
     × the proposal path agrees with the plan path 1ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: expected 5 to be 6 // Object.is equality
AssertionError: expected false to be true // Object.is equality
      Tests  2 failed | 16 passed (18)
```
### All faults removed: everything passes
```
      Tests  18 passed (18)
      Tests  101 passed (101)
# pass 14
# fail 0
```

## Live scenario
See live.ts and live-output.txt (run with node --import tsx, 16 Dec).
Package 2 at cost AED 4,255 is flagged (cost over half of 8,000); SEO and
GEO (554) and website (518) are not. x 5 and x 20 of cost are refused.
