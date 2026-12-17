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
