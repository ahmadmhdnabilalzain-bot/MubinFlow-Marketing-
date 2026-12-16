# U09 cost-basis: proof runs (2026-12-16)

Each fault was planted in the source, the named test file run, the
failure recorded, and the fault removed (`git status` shows the source
files only with the intended change). Tests: `packages/spec-cost`
(`npx vitest run`) except 4fu, run in `packages/marketing`.

### 4fx
Fault: one film line priced from the piece's seconds times a rate (plan collapsed) (spec-cost/src/lines.ts).
Exit 1.
```
× a reel has video, voice, music, sfx, cover and edit 10ms
× prices one line a shot, never seconds times a rate 2ms
× caps a generation at the film kept over the aim 1ms
Tests  3 failed | 30 passed (33)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/spec-cost.test.ts > cost > a reel has video, voice, music, sfx, cover and edit
FAIL  tests/spec-cost.test.ts > the quote is the plan, call by call (4fx) > prices one line a shot, never seconds times a rate
FAIL  tests/spec-cost.test.ts > a line carries at most one over 0.9 (4de) > caps a generation at the film kept over the aim
```

### 4de
Fault: cap on a line removed: coverage ratio of 3 to 4 takes used (spec-cost/src/lines.ts).
Exit 1.
```
× caps a generation at the film kept over the aim 5ms
Tests  1 failed | 32 passed (33)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/spec-cost.test.ts > a line carries at most one over 0.9 (4de) > caps a generation at the film kept over the aim
```

### 4df
Fault: a second generation costed for each other platform (spec-cost/src/sheet.ts).
Exit 1.
```
× costs the film once and a resize for each other platform 14ms
Tests  1 failed | 32 passed (33)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/spec-cost.test.ts > one generation a piece, on every platform (4df) > costs the film once and a resize for each other platform
```

### 4hi
Fault: plates costed on the cheaper Happy Wan (spec-cost/src/shots.ts).
Exit 1.
```
× makes one shot a beat with camera, lens and model 10ms
× costs every shot of every class on the dearest model 1ms
Tests  2 failed | 31 passed (33)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/spec-cost.test.ts > shots > makes one shot a beat with camera, lens and model
FAIL  tests/spec-cost.test.ts > the two packages are org data, costed dearest (4hi) > costs every shot of every class on the dearest model
```

### 4hi
Fault: footage costed at the route's listed price, not USD 1 a second (spec-cost/src/lines.ts).
Exit 1.
```
× prices one line a shot, never seconds times a rate 9ms
× costs footage at USD 1 a second, never below it 1ms
Tests  2 failed | 31 passed (33)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/spec-cost.test.ts > the quote is the plan, call by call (4fx) > prices one line a shot, never seconds times a rate
FAIL  tests/spec-cost.test.ts > the two packages are org data, costed dearest (4hi) > costs footage at USD 1 a second, never below it
```

### 4de
Fault: cap raised by a poor measured rate (run in spec-cost) (media-gen/src/takes-rate.ts).
Exit 1.
```
× caps a generation at the film kept over the aim 5ms
Tests  1 failed | 32 passed (33)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/spec-cost.test.ts > a line carries at most one over 0.9 (4de) > caps a generation at the film kept over the aim
```

### 4gg
Fault: a revision line added to the sheet (spec-cost/src/lines.ts).
Exit 1.
```
× a still carousel has no video line 9ms
× a still and a carousel are priced by picture, not by time 1ms
× has none for any kind of piece, in lines or text 1ms
Tests  3 failed | 30 passed (33)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/spec-cost.test.ts > cost > a still carousel has no video line
FAIL  tests/spec-cost.test.ts > the quote is the plan, call by call (4fx) > a still and a carousel are priced by picture, not by time
FAIL  tests/spec-cost.test.ts > no revision line in the sheet (4gg) > has none for any kind of piece, in lines or text
```

### 4fu
Fault: licence dropped from what is required (marketing/src/marketing/services/intake-details.ts).
Exit 1.
```
× lists every missing document and answer, one by one 45ms
Tests  1 failed | 14 passed (15)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
FAIL  tests/marketing/services/intake-guard.test.ts > the intake cannot close incomplete (4fu) > lists every missing document and answer, one by one
```

