# U17 proofs (16 Dec 2026)

## 4ar: planted fault: the picture record is 3 months old
```
not ok 3 - 4ar: the repo's records are well formed and not old
    + actual - expected
  expected:
  actual:
# pass 5
# fail 1
```

## 4ar: planted fault: no picture record
```
not ok 3 - 4ar: the repo's records are well formed and not old
  expected: true
  actual: false
# pass 5
# fail 1
```

## 4bv: planted fault: a film proof with no verdict
```
not ok 5 - 4bv: the repo's film proofs are well formed
    + actual - expected
  expected:
  actual:
# pass 5
# fail 1
```

## 4do: planted fault: the Topaz Labs study is back
```
not ok 6 - 4do: no Topaz file, adapter, key or vendor study remains
  expected: true
  actual: false
# pass 5
# fail 1
```

## 4do: planted fault: a Topaz study file
```
not ok 6 - 4do: no Topaz file, adapter, key or vendor study remains
    + actual - expected
  expected:
  actual:
# pass 5
# fail 1
```

## 4dh: planted fault: reframe dropped from the index
```
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/hf-tool.test.ts > the index covers every Higgsfield tool listed (4dh) > names each tool of the study
AssertionError: expected [ 'reframe' ] to deeply equal []
- Expected
+ Received
- []
+ [
+   "reframe",
```

## Faults removed: pass
```
# pass 6
# fail 0
      Tests  10 passed (10)
```
