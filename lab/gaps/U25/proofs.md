# U25 proofs: planted faults

## 4ji: premium minimum lowered from 3 to 2 rounds

         × refuses a premium grade with two rounds 5ms
    ⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
     FAIL  tests/rounds.test.ts > 4ji: rounds and grade are recorded > refuses a premium grade with two rounds
    AssertionError: expected true to be false // Object.is equality
          Tests  1 failed | 5 passed (6)

## 4ji: grade check removed (agency-scale needs no .glb)

         × refuses agency-scale without an authored 3D file 5ms
    ⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
     FAIL  tests/rounds.test.ts > 4ji: rounds and grade are recorded > refuses agency-scale without an authored 3D file
    AssertionError: expected true to be false // Object.is equality
          Tests  1 failed | 5 passed (6)

## 4iv: row of lab/cap-physics removed

    not ok 1 - 4iv/4iw: each lab/cap-* has a reference pair
      error: 'cap-physics: no row in reference-pairs.md'

## 4iv: a new lab/cap-newdemo with no pair

    not ok 1 - 4iv/4iw: each lab/cap-* has a reference pair
      error: 'cap-newdemo: no row in reference-pairs.md'

## 4jn: rule G30 dropped from the coverage table

    not ok 3 - 4jn: every manual rule maps to a pack heading
      error: 'G30: not in the coverage table'

## 4jn: a new rule G53 added to the guide without a row

    not ok 3 - 4jn: every manual rule maps to a pack heading
      error: |-

## Pass after removing every fault

    # pass 4
    # fail 0
