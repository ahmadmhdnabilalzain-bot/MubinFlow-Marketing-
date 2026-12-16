# U07 proofs: fault planted, test fails, fault removed, test passes

## 4dz: route name differs from the ledger (data)
 1 file changed, 20 insertions(+), 2 deletions(-)
```
fault planted, run:
not ok 15 - 4dz: the three service names and Arabic match the ledger
# pass 16
# fail 1
```
```
fault removed, run:
# pass 17
# fail 0
```

## 4dz: Arabic name differs (messages)
 1 file changed, 6 insertions(+), 1 deletion(-)
```
fault planted, run:
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/plain-words.test.ts > service names (LEDGER 4dz) > logo has the agreed names in data, contract and messages
AssertionError: expected 'الشعار' to be 'الشعار والهوية البصرية' // Object.is equality
      Tests  1 failed | 19 passed (20)
```
```
fault removed, run:
      Tests  20 passed (20)
```

## 4du: sign-up brand is MubinFlow only (en)
 1 file changed, 5 insertions(+)
```
fault planted, run:
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/brand.test.ts > the app brand string > is the agreed product name on the sign-up pages
AssertionError: expected 'MubinFlow' to be 'MubinFlow - Marketing' // Object.is equality
      Tests  1 failed | 1 passed (2)
```
```
fault removed, run:
      Tests  2 passed (2)
```

## 4dv: website route loses its approvers
 1 file changed, 21 insertions(+), 3 deletions(-)
```
fault planted, run:
not ok 16 - 4dv: a standalone route lists the signers its documents need
# pass 16
# fail 1
```
```
fault removed, run:
# pass 17
# fail 0
```

## 4ip: AI search appears in client words
 1 file changed, 7 insertions(+), 2 deletions(-)
```
fault planted, run:
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/plain-words.test.ts > the search line is not called AI search (LEDGER 4ip, 4kw) > never says AI search in the words a client reads
AssertionError: expected '{"shell":{"brand":"MubinFlow - Market…' not to match /\bAI[ -]search\b/i
      Tests  1 failed | 19 passed (20)
```
```
fault removed, run:
      Tests  20 passed (20)
```

## 4du: the failure the new test caught on first run
Before the fix, `apps/web/tests/brand.test.ts` failed on the real data:
`expected 'MubinFlow' to be 'MubinFlow - Marketing'` (`signup.brand`, both
languages). Fixed in en.json and ar.json.
