# U03 proofs: plant a fault, see the test fail, remove it, see it pass

### Fault: 4kh: order file check removed (a step starts with none)
```
not ok 1 - 4kh: a step starts only with an order file version
not ok 7 - the gates together hold a good record and refuse a bad one
not ok 9 - the flow tool refuses a step with no gate context (wired)
# pass 6
# fail 3
```
### Fault: 4kh: stale order file accepted
```
not ok 1 - 4kh: a step starts only with an order file version
not ok 9 - the flow tool refuses a step with no gate context (wired)
# pass 7
# fail 2
```
### Fault: 4jz: unsigned read accepted
```
not ok 2 - 4jz: no production artifact without a signed current read
# pass 8
# fail 1
```
### Fault: 4jz: stale read accepted
```
not ok 2 - 4jz: no production artifact without a signed current read
# pass 8
# fail 1
```
### Fault: wired: flow tool skips the gates
```
not ok 9 - the flow tool refuses a step with no gate context (wired)
# pass 8
# fail 1
```
### Fault: 4kc: missing review file accepted
```
not ok 3 - 4kc: a creative judgement needs a gemini-review file
# pass 8
# fail 1
```
### Fault: 4ka: the lead allowed to recommend
```
not ok 4 - 4ka: a recommendation names the agent, never the lead
# pass 8
# fail 1
```
### Fault: 4it: third unflagged patch accepted
```
not ok 5 - 4it: patch rounds are logged; a third is flagged
# pass 8
# fail 1
```
### Fault: 4ik: owner choice question allowed
```
not ok 6 - 4ik: a copy or design choice is not put to the owner
not ok 7 - the gates together hold a good record and refuse a bad one
# pass 7
# fail 2
```
### Faults removed
```
# pass 9
# fail 0
```
