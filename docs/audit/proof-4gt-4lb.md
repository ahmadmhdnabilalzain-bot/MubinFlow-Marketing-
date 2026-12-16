# Live proof for the enforced rules (4kg): 4gt to 4lb

Run on 16 Dec 2026 in a working tree. For each rule below one line of
code was broken on purpose, the named test run, and the line restored.
No break was committed; `git status` shows only the audit files.
The runs use `node --test`: the TypeScript suites need packages that
are not installed here, so rules enforced only there (for example 4io,
4kf in the engine, 4ki) are graded from reading their tests.

Rules proved: 4hp (talent price), 4hb (property permit), 4jz (business
read link), 4kf (loop escalation) and 4jy (picture plan check).

One finding came out of the proof: breaking the permit-number check of
4hb alone passed every test, so that test set is weaker than the rule.

Each section: the broken line (`-` old, `+` new), then the test output.

## 4hp: margin changed from 20 to 25 per cent

```
 1 file changed, 1 insertion(+), 1 deletion(-)
-  return price * 0.2;
+  return price * 0.25;
not ok 1 - flat 20 per cent at every price (4hp)
  name: 'AssertionError'
  expected: 360
  actual: 375
not ok 2 - no band edges: 500, 2500, 5000, 10000 stay at x 1.2
  name: 'AssertionError'
  expected: 600
  actual: 625
ok 3 - shoot is lines plus 20 per cent; bad input throws
# tests 3
# pass 1
# fail 2
reverted: 0 changes left
```

## 4hb, first break: permit-number check deleted (tests still pass)

```
 1 file changed, 1 insertion(+), 1 deletion(-)
-  if (!String(p.number || '').trim()) missing.push('number');
+  
ok 1 - a sound build raises no flag
ok 2 - objective that does not match the destination
ok 3 - budget too small to leave learning at the target cost
ok 4 - cost goal under Meta floor of five times the goal
ok 5 - audience narrowed below the size the budget needs
ok 6 - narrow age and single gender without a reason
ok 7 - radius that excludes the catchment
ok 8 - manual placements without matching assets
ok 9 - no exclusion of existing customers on acquisition
ok 10 - retargeting needs no customer exclusion flag
ok 11 - special category sector without its category
ok 12 - property build without permit and housing category
ok 13 - property build: no QR code needed where none is issued
ok 14 - property build: a number alone, QR code missing, is held
reverted: 0 changes left
```

## 4jz: business-read check made to pass every pack

```
 1 file changed, 1 insertion(+), 1 deletion(-)
-  if (ctx.cfg.kind !== 'role') return [];
+  return [];
not ok 1 - business-read: a role pack without the link fails
  name: 'AssertionError'
  expected: true
ok 2 - business-read: a shared pack needs no link
# tests 2
# pass 1
# fail 1
reverted: 0 changes left
```

## 4kf: signer escalation moved from two returns to three

```
 1 file changed, 1 insertion(+), 1 deletion(-)
-export function decider(returns, limit = 2) {
+export function decider(returns, limit = 3) {
ok 1 - the website service is available and holds every step
ok 2 - every website artifact names a producer and a sign-off
ok 3 - the steps force the order: each needs the one before
ok 4 - review roles follow the brief
ok 5 - the step record has every field and its steps are real
ok 6 - the Arabic rule is in the role notes and the playbook
ok 7 - the record defines the point and the loop
ok 8 - a step with an open blocking point cannot be done
ok 9 - a note never blocks; a closed point needs answer and reviewer
not ok 10 - after two returns the signer, then the lead, then the owner
  name: 'AssertionError'
  expected: 'signer'
  actual: ~
ok 11 - a record without the order file version cannot be done
reverted: 0 changes left
```

## 4jy: negative-phrase limit lifted from two to 99

```
 1 file changed, 1 insertion(+), 1 deletion(-)
-const MAX_NEGATIVES = 2;
+const MAX_NEGATIVES = 99;
ok 1 - a clean plan has no findings
ok 2 - the table is read from the adapter source
ok 3 - a size no ratio holds fails, naming the line
not ok 4 - more than two negative phrases fail
  name: 'AssertionError'
  expected:
ok 5 - people, lettering or a logo asked for inside the art fail
ok 6 - calls over the stated cap fail
ok 7 - a plan that cannot be read fails with the reason
ok 8 - a table row prompt is checked
# tests 8
# pass 7
# fail 1
reverted: 0 changes left
```

## 4hb, second break: permitFlags made to return nothing

```
-  if ((b.client || {}).sector !== 'property') return [];
+  return [];
not ok 12 - property build without permit and housing category
  expected: true
  actual: false
not ok 14 - property build: a number alone, QR code missing, is held
  expected: true
  actual: false
not ok 27 - a specific-property build is held without its permit
not ok 29 - a number with neither QR code nor a no-QR note is held
# tests 30
# pass 26
# fail 4
reverted: 0 changes left
```
