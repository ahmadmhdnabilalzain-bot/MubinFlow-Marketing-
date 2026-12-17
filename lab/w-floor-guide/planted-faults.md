# Planted faults (w-floor-guide)

Date: 2026-12-17. Each fault was planted in the code, the
floor-guide tests run, the failures recorded, the fault removed and
the suite run again green (30 passed). Command:
`npx vitest run tests/marketing/floor-guide.test.ts` in packages/marketing.

## F1 the unknown-site check removed

```
Tests  2 failed | 28 passed (30)
× refuses a guideline that cites a site not in the files
× refuses a twin whose guideline cites an unknown site
```

## F2 a general guideline needs one site, not two

```
Tests  2 failed | 28 passed (30)
× refuses a general guideline on one site
× refuses a twin whose guideline cites an unknown site
```

## F3 the study hash is not compared (no stale check)

```
Tests  2 failed | 28 passed (30)
× is stale when a study file is added or removed
× refuses them until the step is run again
```

## F4 the checker's refusals are ignored

```
Tests  2 failed | 28 passed (30)
× holds it for the operator after two rounds back, writing nothing
× sends a refused guideline back to the writer with the reason
```

## F5 the no-brand gate removed

```
Tests  2 failed | 28 passed (30)
× refuses a guideline that names a site
× refuses a guideline that names a site by address
```

## F6 a checker of the writer's own family allowed

```
Tests  1 failed | 29 passed (30)
× refuses a checker of the writer's own family
```

## F7 a third round back allowed

```
Tests  1 failed | 29 passed (30)
× holds it for the operator after two rounds back, writing nothing
```

## F8 the sector's own guidelines left out

```
Tests  2 failed | 28 passed (30)
× is the general set plus the sector's own
× refuses them until the step is run again
```

## All faults removed

```
      Tests  30 passed (30)
```

## F9 dropped ids are not removed from a patched draft

```
Tests  1 failed | 32 passed (33)
× merges the changes into the last draft by id
```

# Goal 2 faults (guidelines used by the packet and the gate)

## G1 the outcome ignores guidelines not met

```
Tests  2 passed (2)
Tests  3 failed | 6 passed (9)
× holds it for the operator on the last round
× refuses a verdict that passes with a guideline not met
× sends the work back when one is not met, like a low score
```

## G2 a guideline the judge left unmarked counts as met

```
Tests  1 failed | 8 passed (9)
Tests  2 passed (2)
× refuses a judge that leaves a guideline unmarked
```

## G3 the packet leaves the guidelines out

```
Tests  1 failed | 1 passed (2)
Tests  9 passed (9)
× lists every guideline once they are written
```

## G4 a long study is not drafted in parts

```
Tests  1 failed | 45 passed (46)
× does so by itself once the study is long
```

# LEDGER 4mq faults (nothing that can stop a paid run is left to the run)

## H1 the timeout guard finds nothing

```
Tests  1 failed | 63 passed (64)
× refuses a plan with a call whose answer is expected too long
```

## H2 the cap is not held against the worst case

```
Tests  1 failed | 63 passed (64)
× refuses a cap below the worst case, counting what is spent
```

## H3 a rehearsal of any age counts

```
Tests  1 failed | 63 passed (64)
× is needed: none, old and other inputs are refused
```

## H4 a rehearsal of other inputs counts

```
Tests  1 failed | 63 passed (64)
× is needed: none, old and other inputs are refused
```

## H5 a slip of shape is not repaired

```
Tests  3 failed | 61 passed (64)
× passes every gate, the checker and the filing, in a copy
× repairs a slip of shape in a short turn, using no round
× repairs an answer that is not JSON, then holds a second slip
```

## H6 answered parts are not kept

```
Tests  2 failed | 62 passed (64)
× asks only for the parts it does not have
× passes every gate, the checker and the filing, in a copy
```

## H7 no limit on the answer is sent

```
Tests  1 failed | 63 passed (64)
× limits every writer answer so it ends before the relay's
```

## H8 Arabic script is not left out of what is sent

```
Tests  1 failed | 63 passed (64)
× sends no Arabic script to Gemini, whatever the study holds
```

## H9 the rehearsal does not run the resume

```
Tests  1 failed | 63 passed (64)
× passes every gate, the checker and the filing, in a copy
```


# Run-wide failure budget, answer limits, exact worst case (lead's call, 17 Dec)


## I2 a repair turn costs nothing from the budget

```
Tests  1 failed | 67 passed (68)
Tests  10 passed (10)
× shares one budget across every call, writer and checker
```


## I4 the budget is three, not two

```
Tests  10 passed (10)
Tests  4 failed | 64 passed (68)
× holds a run whose writer keeps failing: the third failure holds
× holds the run when a part gets no answer
× is every planned call at its limit plus the budget on the dearest
× shares one budget across every call, writer and checker
```

## I5 an answer is limited to the full time, not 1.5 times

```
Tests  1 failed | 67 passed (68)
Tests  10 passed (10)
× gives each call 1.5 times its expected answer, never past the time
```

## I6 the worst case leaves out the failure budget

```
Tests  1 failed | 67 passed (68)
Tests  10 passed (10)
× is every planned call at its limit plus the budget on the dearest
```

## I7 the worst case leaves out the rounds back

```
Tests  1 failed | 67 passed (68)
Tests  10 passed (10)
× is every planned call at its limit plus the budget on the dearest
```

## I8 the Gemini member asks again on its own, hiding failures

```
Tests  1 failed | 9 passed (10)
Tests  68 passed (68)
× asks again once on a 5xx, unless the run counts its own failures
```

## I1 the budget is not shared: a new one for each call

```
the writer that always fails is asked again without end: the test never
finishes and the workers grow to 4 GB each until killed (run with the
fault planted; this is the runaway the shared budget stops)
```

## I3 a part slip costs nothing from the budget

```
Tests  1 failed | 68 passed (69)
× counts a slip of a part against the run's failure budget
```


# The checker reads the cited sites only, and is metered (lead's call, 17 Dec)


## J2 a round back checks every guideline again

```
Tests  3 failed | 76 passed (79)
Tests  4 passed (4)
× does not read a guideline it has already passed
× holds it for the operator after two rounds back, writing nothing
× sends a refused guideline back to the writer with the reason
```

## J3 a guideline is good if any one of its items is

```
Tests  1 failed | 78 passed (79)
Tests  4 passed (4)
× folds the verdicts on the items into one for each guideline
```

## J4 the batch size is not held

```
Tests  1 failed | 78 passed (79)
Tests  4 passed (4)
× packs the sites into batches no longer than the limit
```



## J7 the checker is not metered

```
Tests  1 failed | 78 passed (79)
Tests  2 failed | 2 passed (4)
× adds a line with the reported cost, under the job and role
× is held against the one cap at its ceiling before it is called
× is one total: writer calls, checker calls and the budget on the dearest of either
```


## J5 the cap check leaves the checker out

```
Tests  1 failed | 79 passed (80)
× is one total: writer calls, checker calls and the budget on the dearest of either
```

## J6 a round back may change any number of guidelines

```
Tests  1 failed | 79 passed (80)
× refuses a patch of more than twelve changes, not an unchanged one
```

## J1 a site's section carries the whole study

```
Tests  1 failed | 80 passed (81)
× sends the section of a site and nothing more of the study
```

