# Step 2: changed assertions, part 8 of 9

Compared: main 030b8e90ab with c4ca9bc561. Old and new show the
first assertion that left and the first that came.

##  tools/talk-holds-d.test.mjs (continued)
152. rich media are not taken on

```
old:
    assert.rejects(askRich('c', async () => ({text, costUsd: 0}), undefined,
    undefined, {say}), /talk direction\/rich-media#1: .*not confirmed/)
new:
    assert.rejects(askRich('c', async () => ({text, costUsd: 0}), undefined,
    undefined, {say, talks: jobTalks()}), /talk direction\/rich-media#1: .*not
    co…
```
-  why (commit): 24f149735 Talks: media review and loop rows go to the order
  they name

153. the scenes directed again are not taken on

```
old:
    assert.rejects(withUsage(inJob, () => directStep({w, id: 'p1', review:
    'Warmer light.', brief: {}, c: 'c', o: 'o', ask, // the owner's review hold
    (4t…
new:
    assert.rejects(withUsage(inJob, () => directStep({w, id: 'p1', review:
    'Warmer light.', brief: {}, c: 'c', o: 'o', ask, // the owner's review hold
    (4t…
```
-  why (commit): 24f149735 Talks: media review and loop rows go to the order
  they name

154. the campaign directions are not taken on

```
old:
    assert.rejects(makeDirections({ask, model: 'm', brief: {}, say}), /talk
    direction\/campaign#1: .*not confirmed/)
new:
    assert.rejects(makeDirections({ask, model: 'm', brief: {}, say, talks:
    jobTalks()}), /talk direction\/campaign#1: .*not confirmed/)
```
-  why (commit): 24f149735 Talks: media review and loop rows go to the order
  they name

##  tools/talk-holds-doors.test.mjs

155. rich media are not taken on

```
old:
    assert.rejects(askRich('c', async () => ({text, costUsd: 0}), undefined,
    undefined, {say}), held('direction/rich-media#1', 'film-editor',
    'web-develop…
new:
    assert.rejects(askRich('c', async () => ({text, costUsd: 0}), undefined,
    undefined, {say, talks: jobTalks()}), held('direction/rich-media#1',
    'film-ed…
```
-  why (commit): 24f149735 Talks: media review and loop rows go to the order
  they name

156. the scenes directed again are not taken on

```
old:
    assert.rejects(withUsage(inJob, () => directStep({w, id: 'p1', review:
    'Warmer light.', brief: {}, c: 'c', o: 'o', ask, // the owner's review hold
    (4t…
new:
    assert.rejects(withUsage(inJob, () => directStep({w, id: 'p1', talks:
    jobTalks(), review: 'Warmer light.', brief: {}, c: 'c', o: 'o', ask, // the
    owne…
```
-  why (commit): 24f149735 Talks: media review and loop rows go to the order
  they name

157. the campaign directions are not taken on

```
old:
    assert.rejects(makeDirections({ask, model: 'm', brief: {}, say}),
    held('direction/campaign#1', 'copywriter', 'creative-director'))
new:
    assert.rejects(makeDirections({ask, model: 'm', brief: {}, say, talks:
    jobTalks()}), held('direction/campaign#1', 'copywriter',
    'creative-director'))
```
-  why (commit): 24f149735 Talks: media review and loop rows go to the order
  they name

##  tools/talk-maker.test.mjs

158. a dropped guide still unconfirmed holds a second run

```
old:
    assert.equal(talks[0].state, 'confirmed')
new:
    assert.rejects(run('research failed lately', good), HELD)
```
-  why (commit): c7b89d36d Film script, direction, loop review and lettering
  pass only by the change

##  tools/talk-new-work.test.mjs

159. new work carries the ruling out; code states only that fact

```
old:
    assert.deepEqual(w.asked, ['Say the hour.'])
new:
    assert.deepEqual(w.asked.map(wordsOf), ['Say the hour.'])
```
-  why (commit): c7b89d36d Film script, direction, loop review and lettering
  pass only by the change

##  tools/talk-own-words.test.mjs

160. a judge\'s no on the last take goes to the manager, no third take

```
old:
    assert.equal(said(got), 'The judge did not confirm the scene; ruled: No
    person.')
new:
    assert.equal(said(got), why) (+1 more)
```
-  why (commit): 3d8d887bb People: a held talk's row is handed the step's own
  reason

161. heard gives the manager\'s ruling back to whoever makes the take

```
old:
    assert.deepEqual(got, [undefined, undefined, 'Show hands only.'])
new:
    assert.deepEqual(got.map((x) => x && wordsOf(x)), [undefined, undefined,
    'Show hands only.'])
```
-  why (commit): c7b89d36d Film script, direction, loop review and lettering
  pass only by the change

162. a no that is not of taste is never lifted by a ruling

```
old:
    assert.match(got.error?.message ?? '', /judge did not confirm/)
new:
    assert.match(got.error?.message ?? '', /is ruled "stands", not lifted/) (+1
    more)
```
-  why (commit): 2d4a10756 Lift tests: stand-ins answer the two seats honestly

##  tools/talk-received.test.mjs

163. one ruling buys one redo, told that it is a ruling

```
old:
    assert.deepEqual(ruledRedos, [['Say the hour.', true]])
new:
    assert.deepEqual(ruledRedos.map(([q, ruled]) => [wordsOf(q), ruled]), [['Say
    the hour.', true]])
```
-  why (commit): c7b89d36d Film script, direction, loop review and lettering
  pass only by the change

##  tools/talk-reopen.test.mjs

164. held after ${name}: reopens, and holds at the same limits

```
old:
    assert.deepEqual([w.orders.length, w.asks], [tries * 2, asks * 2])
new:
    assert.deepEqual([w.orders.length, w.asks], after)
```
-  why (commit): eaae5ed74 An unanswered maker is held with its row; tests take
  the new rule

##  tools/talk-ruled-again.test.mjs

165. "stands" after one question: nothing is reworked

```
old:
    assert.equal(t.stands, true) (+3 more)
new:
    assert.equal(t.stands, false)
```
-  why (commit): 3124f4af0 A take-back has its own field, and lifted words are
  not ordered

166. "does not stand" to "stands" and back: the whole ruling is followed

```
old:
    assert.ok(acted[0].includes(part), part)
new:
    assert.ok(acted[0].includes('No: say the hour.')) (+1 more)
```
-  why (commit): 3124f4af0 A take-back has its own field, and lifted words are
  not ordered

##  tools/talk-ruled-consult.test.mjs

167. the maker gets the ruling; the asker takes the changed one

```
old:
    assert.deepEqual(r.given, [RULING])
new:
    assert.deepEqual(r.given.map(wordsOf), [RULING])
```
-  why (commit): c7b89d36d Film script, direction, loop review and lettering
  pass only by the change

##  tools/talk-ruled-makers.test.mjs

168. approve: the seat on the record remakes it and the asker reads it

```
old:
    assert.equal(remake.question, RULING)
new:
    assert.equal(wordsOf(remake.question), RULING)
```
-  why (commit): c7b89d36d Film script, direction, loop review and lettering
  pass only by the change

##  tools/talk-ruled-rows.test.mjs

169. comment reading, ${silent} never confirms: held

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
-  why (commit): ebfd5ad7c Talks: a job's people folder is inside the job

##  tools/talk-unfinished-bridge.test.mjs

170. held talk, alarm, answer in words: the step runs again, asks only the
  confirmation, and goes on

```
old:
    assert.equal(w.runs(), runs)
new:
    assert.equal(w.runs(), runs + 1) (+2 more)
```
-  why (commit): eaae5ed74 An unanswered maker is held with its row; tests take
  the new rule

##  tools/talk-unfinished.test.mjs

171. two released talks, a side still silent, a save that reads again: held
  again, no crash

```
old:
    assert.rejects(unfinished({talks, save, order: 'J1', matter: 'p1', of: () =>
    true, on: order, at: atMinute(1), rule: rule(true), have: silent}), {name…
new:
    assert.rejects(unfinished({talks, save, lift, order: 'J1', matter: 'p1', of:
    () => true, on: order, at: atMinute(1), material: () => 'the page', rule:…
```
-  why (commit): 2d4a10756 Lift tests: stand-ins answer the two seats honestly

##  tools/talk-words.test.mjs

172. the buyer's choice of idea is filed in its own reply

```
old:
    assert.deepEqual(texts(talks[0], 'confirm'), [one]) (+1 more)
new:
    assert.deepEqual(texts(talks[0], 'confirm'), ['I take this line.']) (+1
    more)
```
-  why (commit): dee93ff66 A confirmation is the seat's own words; an unchanged
  build asks nobody
