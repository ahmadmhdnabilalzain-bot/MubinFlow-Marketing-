# Planted faults (16 Dec 2026)
Each fault is put in, the test run is recorded, the fault is taken out and the run is green again. Command: `npx vitest run tests/tool-subsets.test.ts tests/runner.test.ts`.

## artifact_submit dropped from the start step

Fault: artifact_submit no longer served on a start step

```
      Tests  2 failed | 47 passed (49)
     × gets what a start step needs
     × gives the step its own tools, from the file, in its order
 FAIL  tests/runner.test.ts > the prompt and tools > gives the step its own tools, from the file, in its order
 FAIL  tests/tool-subsets.test.ts > every lifecycle artifact > gets what a start step needs
```

## release_request not asked where the row releases

Fault: release_request lost its whenRelease rule

```
      Tests  2 failed | 47 passed (49)
     × asks for release_request where the lifecycle row releases
     × gives the step its own tools, from the file, in its order
 FAIL  tests/runner.test.ts > the prompt and tools > gives the step its own tools, from the file, in its order
 FAIL  tests/tool-subsets.test.ts > every lifecycle artifact > asks for release_request where the lifecycle row releases
```

## release_request put on every review

Fault: the 11 KB release_request shown on a review too

```
      Tests  1 failed | 48 passed (49)
     × hold for every step of every real pair
 FAIL  tests/tool-subsets.test.ts > the ceilings > hold for every step of every real pair
```

## role-bound tool opened to every role

Fault: ad_build shown to roles the host refuses

```
      Tests  3 failed | 46 passed (49)
     × gives each producer the tools only it may use
     × gives the step its own tools, from the file, in its order
     × hold for every step of every real pair
 FAIL  tests/runner.test.ts > the prompt and tools > gives the step its own tools, from the file, in its order
 FAIL  tests/tool-subsets.test.ts > every lifecycle artifact > gives each producer the tools only it may use
 FAIL  tests/tool-subsets.test.ts > the ceilings > hold for every step of every real pair
```

## schema compaction breaks the meaning

Fault: a repeated list is replaced by an empty definition

```
      Tests  2 failed | 47 passed (49)
     × means what the file's schema means, for every tool
     × never points into a plain list such as an enum
 FAIL  tests/tool-subsets.test.ts > a compact schema > means what the file's schema means, for every tool
 FAIL  tests/tool-subsets.test.ts > a compact schema > never points into a plain list such as an enum
```

## tools in a different order each call

Fault: the tool list is shuffled

```
      Tests  2 failed | 47 passed (49)
     × is a maker's step, never all the tools
     × keeps the contract's order, the same on every call
 FAIL  tests/tool-subsets.test.ts > a step that is not a lifecycle step > is a maker's step, never all the tools
 FAIL  tests/tool-subsets.test.ts > the table > keeps the contract's order, the same on every call
```

## a date in the system prompt

Fault: a date in the cached prefix

```
      Tests  1 failed | 48 passed (49)
     × sends the same system prompt and tool list on every run of a step
 FAIL  tests/runner.test.ts > the run > sends the same system prompt and tool list on every run of a step
```

