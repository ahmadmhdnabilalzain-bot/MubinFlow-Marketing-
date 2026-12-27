# Step 2: changed assertions, part 9 of 9

Compared: main 030b8e90ab with 1161cee3ea. Old and new show the
first assertion that left and the first that came.

##  tools/talk-ruled-again.test.mjs (continued)

172. "does not stand" to "stands" and back: the whole ruling is followed

```
old:
    assert.ok(acted[0].includes(part), part)
new:
    assert.ok(acted[0].includes('No: say the hour.')) (+1 more)
```
-  why (commit): 3124f4af01 A take-back has its own field, and lifted words are
  not ordered

##  tools/talk-ruled-consult.test.mjs

173. the maker gets the ruling; the asker takes the changed one

```
old:
    assert.deepEqual(r.given, [RULING])
new:
    assert.deepEqual(r.given.map(wordsOf), [RULING])
```
-  why (commit): c7b89d36d8 Film script, direction, loop review and lettering
  pass only by the change

##  tools/talk-ruled-makers.test.mjs

174. approve: the seat on the record remakes it and the asker reads it

```
old:
    assert.equal(remake.question, RULING)
new:
    assert.equal(wordsOf(remake.question), RULING)
```
-  why (commit): c7b89d36d8 Film script, direction, loop review and lettering
  pass only by the change

##  tools/talk-ruled-rows.test.mjs

175. comment reading, ${silent} never confirms: held

```
old:
    assert.rejects(readComment({ask, model: 'm', service: 'social', comment:
    'bigger photo', keep: {talks: [], id: 'c/a1/reading'}}), /the reading is
    held…
new:
    assert.rejects(readComment({ask, model: 'm', service: 'social', comment:
    'bigger photo', keep: {talks: jobTalks(), id: 'c/a1/reading'}}), /the
    reading…
```
-  why (commit): ebfd5ad7ce Talks: a job's people folder is inside the job

##  tools/talk-unfinished-bridge.test.mjs

176. held talk, alarm, answer in words: the step runs again, asks only the
  confirmation, and goes on

```
old:
    assert.equal(w.runs(), runs)
new:
    assert.equal(w.runs(), runs + 1) (+2 more)
```
-  why (commit): eaae5ed74a An unanswered maker is held with its row; tests take
  the new rule

##  tools/talk-unfinished.test.mjs

177. two released talks, a side still silent, a save that reads again: held
  again, no crash

```
old:
    assert.rejects(unfinished({talks, save, order: 'J1', matter: 'p1', of: () =>
    true, on: order, at: atMinute(1), rule: rule(true), have: silent}), {name…
new:
    assert.rejects(unfinished({talks, save, lift, order: 'J1', matter: 'p1', of:
    () => true, on: order, at: atMinute(1), material: () => 'the page', rule:…
```
-  why (commit): 2d4a10756f Lift tests: stand-ins answer the two seats honestly

##  tools/talk-words.test.mjs

178. the buyer's choice of idea is filed in its own reply

```
old:
    assert.deepEqual(texts(talks[0], 'confirm'), [one]) (+1 more)
new:
    assert.deepEqual(texts(talks[0], 'confirm'), ['I take this line.']) (+1
    more)
```
-  why (commit): dee93ff66e A confirmation is the seat's own words; an unchanged
  build asks nobody

##  tools/website-talks.test.mjs

179. R16: a ruling to stop keeps the build held

```
old:
    assert.equal(matchDue(read(w.file)), true)
new:
    assert.equal(matchDue(read(w.file), w.file), true)
```
-  why (commit): 536b30f0b5 Match due: the order file is required, so no caller
  misses a rewrite

##  tools/wish-talk.test.mjs

180. a director who accepts a piece code still refuses ends nothing

```
old:
    assert.rejects(settleWishes(bad, {id: 'o1/wish', check, held, say, mend:
    async () => bad}), /breaks a standing wish/)
new:
    assert.rejects(settleWishes(bad, {id: 'o1/wish', check, held, say, mend:
    async () => bad}), /is ruled "stands", not lifted/)
```
-  why (commit): 91855ba6a8 A pair beat's unconfirmed ruling has a held row on
  its job
