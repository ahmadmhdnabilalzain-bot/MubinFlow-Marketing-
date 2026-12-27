# Step 2: changed assertions, part 7 of 9

Compared: main 030b8e90ab with 1161cee3ea. Old and new show the
first assertion that left and the first that came.

##  tools/review-talks-ruled-rows.test.mjs (continued)
130. concept edit: a ruling buys one edit, told the ruling

```
old:
    assert.deepEqual(told, ['The ruling to follow: ${ORDER}'])
new:
    assert.deepEqual(told.map(wordsOf), ['The ruling to follow: ${ORDER}'])
```
-  why (commit): c7b89d36d8 Film script, direction, loop review and lettering
  pass only by the change

##  tools/review-talks-ruling.test.mjs

131. a page talk files no words under a seat that did not say them

```
old:
    assert.ok(talk.turns.some((x) => x.kind === 'event' && /^New \[build
    sha256:[0-9a-f]+\]\.$/.test(x.text)))
new:
    assert.ok(talk.turns.some((x) => x.kind === 'event' && /^New \[build
    sha256:[0-9a-f]+\+[0-9a-f]+\]\.$/.test(x.text)))
```
-  why (commit): c7b89d36d8 Film script, direction, loop review and lettering
  pass only by the change

##  tools/rule-step-flows.test.mjs

132. the senior review of a post is in the design step, a film is not

```
old:
    assert.equal(await named(async (note) => {await seniorSeam({briefOf: async
    () => ({}), written: () => ({kind}), asWritten: async () => ({}), dir: () =…
new:
    assert.equal(await named(async (note) => {await seniorSeam({briefOf: async
    () => ({}), written: () => ({kind}), asWritten: async () => ({}), dir: () =…
```
-  why (commit): 2af5e8e3bf Strict yes or no takes other keys where asked

133. the design of a post is in the design step

```
old:
    assert.equal(await named(async (note) => {const {designed} =
    judgingDoors({dir: () => '/none', talksOf: () => ({save: () => {}}),
    sidecar: () => '/non…
new:
    assert.equal(await named(async (note) => {const {designed} =
    judgingDoors({dir: () => '/none', jobOf: () => 'J-1', talksOf: () => ({save:
    () => {}}), …
```
-  why (commit): 2af5e8e3bf Strict yes or no takes other keys where asked

##  tools/ruling-acted-website.test.mjs

134. a legal ruling that does not stand is carried out

```
old:
    assert.equal((await legal(true)).acted.length, 0)
new:
    assert.rejects(legal(true, acted, ctx), /is ruled "stands", not lifted/) (+2
    more)
```
-  why (commit): 2d4a10756f Lift tests: stand-ins answer the two seats honestly

135. an Arabic gate ruling that does not stand is carried out

```
old:
    assert.equal((await gate(true)).length, 0)
new:
    assert.rejects(gate(true, orders, dir), /is ruled "stands", not lifted/) (+3
    more)
```
-  why (commit): 2d4a10756f Lift tests: stand-ins answer the two seats honestly

##  tools/ruling-build-again.test.mjs

136. no builder yet: once one is connected it gets the ruling

```
old:
    assert.deepEqual(w.rows(), [])
new:
    assert.match(w.rows()[0]?.why, /no builder is connected/)
```
-  why (commit): 80330bb1ea Talks: an outage is no try; one current version for
  a source; a ruled talk keeps its row

137. both repairs spent: held once, and nothing more is built

```
old:
    assert.equal(w.asked.length, 2)
new:
    assert.equal(w.asked.length, 3)
```
-  why (commit): b308937e5e Talks: the bar step under a kill at every write;
  shared testkit

##  tools/ruling-made-thing.test.mjs

138. a maker whose thing was made again is not told none was bought

```
old:
    assert.rejects(generate(job({kind: 'picture', madeBy: 'gateway',
    premakeConfig: openGate()}), {config: config(false), model:
    fakeModel({review, confir…
new:
    assert.rejects(generate(job({kind: 'picture', madeBy: 'gateway',
    premakeConfig: openGate()}), {config: config(false), model:
    fakeModel({review, confir…
```
-  why (commit): ff904c5c8f Join e70531064e

139. an unreadable confirmation is asked again of the judge itself

```
old:
    assert.equal(out.content, 'made')
new:
    assert.equal(out.content, 'made ${drawn}')
```
-  why (commit): ff904c5c8f Join e70531064e

140. shared helper of the file

```
old:
    assert.rejects(run(), /the judge run failed/)
new: (nothing)
```
-  why (commit): 57aa79c9fa Silent seats: the probes and tests say what a broken
  call now does

##  tools/ruling-new-work.test.mjs

141. loop review: the same text after a ruling holds

```
old:
    assert.rejects(generate(job(), {config: config(false), render: fakeRender(),
    model, part: {had: null, done: () => {}, save: (p) => saved.push(structur…
new:
    assert.rejects(generate(job(), {config: config(false), render: fakeRender(),
    model, part: {had: null, done: () => {}, job: 'J-test', rows: fs.mkdtempS…
```
-  why (commit): 24f1497352 Talks: media review and loop rows go to the order
  they name

142. chat reply: the same reply after a ruling is not sent

```
old:
    assert.rejects(chatAsk(ask, {services: ['support'], ask, config:
    config(false), onRecord: (r) => records.push(r)})({task: 'a question'}),
    HOLDS)
new:
    assert.rejects(chatAsk(ask, {services: ['support'], ask, usage, config:
    config(false), onRecord: (r) => records.push(r)})({task: 'a question'}),
    HOLDS…
```
-  why (commit): 92fc601694 WIP: Talks: the door's reds mended; ruled talks wait
  for the next run

##  tools/run-lock-race.test.mjs

143. one that arrives while it is taken over does not either

```
old:
    assert.equal(race(t, 'rmSync', stale(), false), 1)
new:
    assert.equal(race(t, 'renameSync', stale(), false, 1), 1)
```
-  why (commit): f7173204c6 The run lock's tests, from the commit its lock comes
  from

144. a takeover that stopped half-way does not hold the lock

```
old:
    assert.equal(lockRun(file) || lockRun(file), true)
new:
    assert.equal(lockRun(file), true)
```
-  why (commit): f7173204c6 The run lock's tests, from the commit its lock comes
  from

##  tools/run-lock.test.mjs

145. a live run keeps its lock; one that died is taken over

```
old:
    assert.equal(fs.readFileSync(file, 'utf8'), '${process.pid}')
new:
    assert.equal(JSON.parse(fs.readFileSync(file, 'utf8')).pid, process.pid)
```
-  why (commit): f7173204c6 The run lock's tests, from the commit its lock comes
  from

146. a lock that names nobody is kept

```
old:
    assert.equal(lockRun(file), false)
new:
    assert.equal(lockRun(file), true)
```
-  why (commit): f7173204c6 The run lock's tests, from the commit its lock comes
  from

##  tools/sector-bar.test.mjs

147. planted: no comparison, or a weaker one, never reaches approve

```
old:
    assert.equal(stateOf(BUILT).step !== 'approve', true)
new:
    assert.equal(stateOf(BUILT, 'o/order.json').step !== 'approve', true)
```
-  why (commit): 7dd40ace71 Tests of the state pass the order file

##  tools/site-launch-hosts.test.mjs

148. cPanel: stuck, live by one switch, and back

```
old:
    assert.equal(launchDue(read(), {MARKETING_SITE_STAGING_ACCOUNT_ID: 'o'}),
    'site-live')
new:
    assert.equal(launchDue(read(), file, {MARKETING_SITE_STAGING_ACCOUNT_ID:
    'o'}), 'site-live')
```
-  why (commit): 536b30f0b5 Match due: the order file is required, so no caller
  misses a rewrite

##  tools/site-launch.test.mjs

149. no launch step without the staging account set

```
old:
    assert.strictEqual(launchDue(order(), {}), null)
new:
    assert.strictEqual(launchDue(order(), FILE, {}), null)
```
-  why (commit): 536b30f0b5 Match due: the order file is required, so no caller
  misses a rewrite

150. staging comes first, live only after that build is approved

```
old:
    assert.strictEqual(launchDue(order(), env), 'site-staging') (+4 more)
new:
    assert.strictEqual(launchDue(order(), FILE, env), 'site-staging') (+4 more)
```
-  why (commit): 536b30f0b5 Match due: the order file is required, so no caller
  misses a rewrite

151. a build taken down by hand is not put up again

```
old:
    assert.strictEqual(launchDue(back, env), null)
new:
    assert.strictEqual(launchDue(back, FILE, env), null)
```
-  why (commit): 536b30f0b5 Match due: the order file is required, so no caller
  misses a rewrite
