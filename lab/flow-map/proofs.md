# Flow map: planted faults (16 Dec 2026, real files, then undone)

Command: `node --test tools/flow-map.test.mjs`. Baseline first.
```
# Subtest: a role whose pack is missing is refused
ok 7 - a role whose pack is missing is refused
# Subtest: a step with no gate in code is refused
ok 9 - a step with no gate in code is refused
# pass 11
# fail 0
```

## 1. Stale chart: one word of docs/flow-map/flow.json changed
```
not ok 1 - the flow map on disk is what the code gives, with no problem
    +   'docs/flow-map/flow.json differs from what the code gives: run node tools/flow-map.mjs'
    0: 'docs/flow-map/flow.json differs from what the code gives: run node tools/flow-map.mjs'
# Subtest: a role whose pack is missing is refused
ok 7 - a role whose pack is missing is refused
# Subtest: a step with no gate in code is refused
ok 9 - a step with no gate in code is refused
# pass 10
PROBLEM docs/flow-map/flow.json differs from what the code gives: run node tools/flow-map.mjs
```

## 2. Missing pack: skills/web-library moved away
```
not ok 1 - the flow map on disk is what the code gives, with no problem
    +   'docs/flow-map/flow.json differs from what the code gives: run node tools/flow-map.mjs',
    +   'role web-developer: pack web-library is missing'
    0: 'docs/flow-map/flow.json differs from what the code gives: run node tools/flow-map.mjs'
    1: 'role web-developer: pack web-library is missing'
not ok 5 - every role on the path has a model and packs that exist
    +   'role web-developer: pack web-library is missing'
    0: 'role web-developer: pack web-library is missing'
PROBLEM docs/flow-map/flow.json differs from what the code gives: run node tools/flow-map.mjs
PROBLEM role web-developer: pack web-library is missing
```

## 3. Gate removed from code: pickProblems renamed in step-loop.mjs
```
not ok 1 - the flow map on disk is what the code gives, with no problem
    +   'docs/flow-map/flow.json differs from what the code gives: run node tools/flow-map.mjs',
    +   'step client-pick: gate pickProblems is not exported by tools/lib/step-loop.mjs'
    0: 'docs/flow-map/flow.json differs from what the code gives: run node tools/flow-map.mjs'
    1: 'step client-pick: gate pickProblems is not exported by tools/lib/step-loop.mjs'
not ok 3 - every step in code has a gate that exists
not ok 5 - every role on the path has a model and packs that exist
    +   'step client-pick: gate pickProblems is not exported by tools/lib/step-loop.mjs'
PROBLEM docs/flow-map/flow.json differs from what the code gives: run node tools/flow-map.mjs
PROBLEM step client-pick: gate pickProblems is not exported by tools/lib/step-loop.mjs
```

## 4. Step with no gate: the build step's gates emptied in the spec
```
not ok 1 - the flow map on disk is what the code gives, with no problem
    +   'step build: no gate in code refuses it when skipped'
    0: 'step build: no gate in code refuses it when skipped'
not ok 3 - every step in code has a gate that exists
not ok 5 - every role on the path has a model and packs that exist
    +   'step build: no gate in code refuses it when skipped'
    0: 'step build: no gate in code refuses it when skipped'
# Subtest: a role whose pack is missing is refused
PROBLEM step build: no gate in code refuses it when skipped
```

## After undoing every plant
```
# Subtest: a role whose pack is missing is refused
ok 7 - a role whose pack is missing is refused
# Subtest: a step with no gate in code is refused
ok 9 - a step with no gate in code is refused
# pass 11
# fail 0
```
