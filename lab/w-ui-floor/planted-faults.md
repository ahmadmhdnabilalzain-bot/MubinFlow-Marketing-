# Planted faults (w-ui-floor)

Each rule below has a test. The fault was planted, the test seen to fail,
the fault removed, the test seen to pass. Date 18 Dec 2026.

## 1. Every component is in exactly one family (tests/families.test.ts)
Fault: 'modal' removed from the overlays family.
     × hold every component exactly once 7ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/families.test.ts > the floor families > hold every component exactly once
      Tests  1 failed | 2 passed (3)
Fault removed:
      Tests  3 passed (3)

## 2. Pictures are cut at component starts (tests/cuts.test.ts)
Fault: the cut takes the first boundary that fits, not the last.
     × cuts at component starts and never past the limit 8ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/cuts.test.ts > cutsAt > cuts at component starts and never past the limit
      Tests  1 failed | 3 passed (4)
Fault removed:
      Tests  4 passed (4)

## 3. Only palette colours (tests/rules.test.ts, LEDGER 4if)
Fault: a red hex colour added to the forms styles.
     × has no hex or named colour 4ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/rules.test.ts > the fixed palette (LEDGER 4if) > has no hex or named colour
      Tests  1 failed | 57 passed (58)
Fault removed:
      Tests  58 passed (58)

## 4. Pricing stays period-based, no switch (tests/rules.test.ts, LEDGER 4nr)
Fault: a role=switch Yearly button added inside the pricing tiers.
     × has no monthly or yearly switch 3ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/rules.test.ts > pricing stays period-based (LEDGER 4nr) > has no monthly or yearly switch
      Tests  1 failed | 57 passed (58)
Fault removed:
      Tests  58 passed (58)

## 5. Every ui-component reference has an evidence row (tools/ui-component-evidence.test.mjs)
Fault: the heroui.com row removed from org/visual-evidence.json.
not ok 1 - every ui-component reference has exactly one evidence row
not ok 2 - a row is seen with held pictures on every page, or not seen with a reason
not ok 3 - the pages cover phone and desktop, light and dark
not ok 4 - the five aspects of the kind each have pictures or a reason
Fault removed:
# pass 4
# fail 0

## 6. A picture the row lists is held by hash (same test)
Fault: one line removed from lab/w-ui-floor/rivals.sha256.
not ok 2 - a row is seen with held pictures on every page, or not seen with a reason
# pass 3
# fail 1
Fault removed:
# pass 4
# fail 0

## 7. The kind has its seven libraries (tools/floor-median.test.mjs)
Fault: heroui.com removed from the ui-library group of org/reference-floor.json.
not ok 7 - ui-component is a kind with references and aspects
# pass 6
# fail 1
Fault removed:
# pass 7
# fail 0

## 8. --runs is a whole number from 1 to 9 (tools/floor-median.test.mjs)
Fault: the check lets 0 through.
not ok 6 - --runs is a whole number from 1 to 9
# pass 6
# fail 1
Fault removed:
# pass 7
# fail 0

## 9. A score most runs left null stays null (tools/floor-median.test.mjs)
Fault: null runs are ignored again, whatever the count.
not ok 2 - a score most runs left null stays null
# pass 6
# fail 1
Fault removed:
# pass 7
# fail 0

## 10. Tailwind UI pictures are refused with a date and reason (tools/ui-component-evidence.test.mjs)
Fault: one Tailwind record removed from org/refused-references.json.
not ok 2 - a row is seen with held pictures on every page, or not seen with a reason
not ok 5 - Tailwind UI pictures are on the refused list, dated, with a reason
not ok 6 - the gate leaves a refused reference out and does not throw
# pass 3
# fail 3
Fault removed:
# pass 6
# fail 0

## 11. The search field is a search landmark (packages/ui-library render test, parts of the spec)
Fault: role="search" removed from MarketingSearchField.
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/render.test.tsx > search-field > lists only parts that are really in the markup
      Tests  1 failed | 360 passed (361)
Fault removed:
      Tests  361 passed (361)
