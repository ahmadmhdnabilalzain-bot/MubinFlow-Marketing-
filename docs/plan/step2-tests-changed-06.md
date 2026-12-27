# Step 2: changed assertions, part 6 of 9

Compared: main 030b8e90ab with 7504760691. Old and new show the
first assertion that left and the first that came.

##  tools/people-picture.test.mjs (continued)
108. a scene of a person with nobody accepted on file is refused

```
old:
    assert.rejects(door.make({prompt: 'a desk', ratio: '4:5'}), /no cast id was
    given/) (+1 more)
new:
    assert.rejects(door.make({prompt: 'a desk', ratio: '4:5', piece: 'p1
    cover'}), /no cast id was given/) (+1 more)
```
-  why (commit): 3d8d887bb People: a held talk's row is handed the step's own
  reason

109. under age is refused in words or numbers, before any call

```
old:
    assert.rejects(door.make({prompt: 'a child', ratio: '4:5', character: 'x'}),
    /adults only/)
new:
    assert.rejects(door.make({prompt: 'a child', ratio: '4:5', piece: 'p1
    cover', character: 'x'}), /adults only/)
```
-  why (commit): 0335f0c81 Film: a picture made under a ruling carries the
  refused one

##  tools/people-rerun.test.mjs

110. a take whose writer never had the ruling is not its act

```
old:
    assert.equal(talk.gate('k').order, ORDER) (+1 more)
new:
    assert.equal(wordsOf(talk.gate('k').order), ORDER) (+1 more)
```
-  why (commit): c7b89d36d Film script, direction, loop review and lettering
  pass only by the change

##  tools/people-ruled-take.test.mjs

111. a take the judge still refuses does not act the ruling

```
old:
    assert.equal(await hear(no), ORDER) (+1 more)
new:
    assert.equal(wordsOf(await hear(no)), ORDER) (+1 more)
```
-  why (commit): c7b89d36d Film script, direction, loop review and lettering
  pass only by the change

112. shared helper of the file

```
old:
    assert.equal(talk.gate('w').order, ORDER)
new:
    assert.equal(wordsOf(talk.gate('w').order), ORDER)
```
-  why (commit): c7b89d36d Film script, direction, loop review and lettering
  pass only by the change

##  tools/people-ruled.test.mjs

113. 4k: does not stand: the released take carries the ruling

```
old:
    assert.deepEqual(made.at(-1), ['change', ORDER])
new:
    assert.deepEqual([kind, wordsOf(sent)], ['change', ORDER])
```
-  why (commit): c7b89d36d Film script, direction, loop review and lettering
  pass only by the change

##  tools/people-two-takes.test.mjs

114. 4k: one release buys exactly one more take, of the kind its row names, with
  the ruling\'s words

```
old:
    assert.equal(w.made[2][1], ORDER)
new:
    assert.equal(wordsOf(w.made[2][1]), ORDER)
```
-  why (commit): c7b89d36d Film script, direction, loop review and lettering
  pass only by the change

115. 4k: a film shot buys two takes over five restarts; one release buys one
  more, made under the ruling

```
old:
    assert.equal(read(w.dir, 'held.json').length, 1)
new:
    assert.equal(heldRows(w.dir).length, 1)
```
-  why (commit): 0335f0c81 Film: a picture made under a ruling carries the
  refused one

##  tools/picture-outage.test.mjs

116. round ${rounds.length}: an outage is neither a try nor a ' + 'composition

```
old:
    assert.deepEqual(read(file).modelsTried?.[STEP] ?? [], [])
new: (nothing)
```
-  why (commit): c7b89d36d Film script, direction, loop review and lettering
  pass only by the change

117. the third outage of one model counts it as tried

```
old:
    assert.deepEqual(read(file).modelsTried?.[STEP] ?? [], []) (+1 more)
new:
    assert.deepEqual(read(file).remakeTried ?? [], []) (+1 more)
```
-  why (commit): c7b89d36d Film script, direction, loop review and lettering
  pass only by the change

118. a paid picture not settled: no try counted, no other model asked

```
old:
    assert.deepEqual(read(file).modelsTried?.[STEP] ?? [], [])
new: (nothing)
```
-  why (commit): c7b89d36d Film script, direction, loop review and lettering
  pass only by the change

##  tools/picture-remake.test.mjs

119. the first changes-asked remakes once, from the points

```
old:
    assert.equal(got.points.length, 2)
new:
    assert.deepEqual(got.points, [REVIEW])
```
-  why (commit): c7b89d36d Film script, direction, loop review and lettering
  pass only by the change

120. a model that is not joined or fails is passed over, once

```
old:
    assert.equal(r.composed, true) (+1 more)
new:
    assert.equal(makeLeft(now, STEP, {make}), false) (+2 more)
```
-  why (commit): c7b89d36d Film script, direction, loop review and lettering
  pass only by the change

121. the maker is told to change only what the points name

```
old:
    assert.match(t, /- the sky is flat/)
new:
    assert.match(t, /\n\nthe sky is flat|\nthe sky is flat/)
```
-  why (commit): c7b89d36d Film script, direction, loop review and lettering
  pass only by the change

##  tools/prompt-set.test.mjs

122. a set over twenty is refused before any call

```
old:
    assert.rejects(writeSet({ask: model(seen), maker: MAKER, jobs: many}), /at
    most 20/)
new:
    assert.rejects(writeSet({...ruleFolder(), ask: model(seen), maker: MAKER,
    jobs: many}), /at most 20/)
```
-  why (commit): ff904c5c8 Join e70531064e

##  tools/read-carry.test.mjs

123. a stand-in brief carries nothing

```
old:
    assert.equal(carriedText({intake: {kind: 'brief', file: 'x'}}), '')
new:
    assert.equal(carriedText({intake: {kind: 'brief', file}}), '')
```
-  why (commit): 5391028ad a typed intake name is taken only where it can be
  read from; a named paper that is not there is thrown, never read as no answers

##  tools/review-ci-legs.test.mjs

124. a leg runs like the usual command: with the TypeScript loader

```
old:
    assert.match(leg, /\['--import', 'tsx', '--test', \.\.\.files\]/)
new:
    assert.match(leg, /\['--import', 'tsx', \.\.\.alone, '--test',
    \.\.\.files\]/) (+1 more)
```
-  why (commit): 66a122286 Kill walks have their own CI job, one file at a time,
  in smaller parts

##  tools/review-picture-models.test.mjs

125. the models come from the table, its default first

```
old:
    assert.deepEqual(otherModels(), PICTURE_MODELS.slice(1))
new: (nothing)
```
-  why (commit): 436c45759 Picture spend rule: one new picture, then held, never
  composed

##  tools/review-talks-oneway.test.mjs

126. a rerun of a chat keeps the open talk on its record

```
old:
    assert.deepEqual(again.rec.talks.map((x) => x.state), ["answered"])
new:
    assert.rejects(filedAsk(dir, {adj: [], verdict: lost, answers: ["three"]}),
    /run died/) (+1 more)
```
-  why (commit): 9998f5caf Rerun chat test: nothing goes out past the open talk
  (as 2c219f9776)

##  tools/review-talks-ruled-rows.test.mjs

127. concept edit: a ruling buys one edit, told the ruling

```
old:
    assert.deepEqual(told, ['The ruling to follow: ${ORDER}'])
new:
    assert.deepEqual(told.map(wordsOf), ['The ruling to follow: ${ORDER}'])
```
-  why (commit): c7b89d36d Film script, direction, loop review and lettering
  pass only by the change

##  tools/review-talks-ruling.test.mjs

128. a page talk files no words under a seat that did not say them

```
old:
    assert.ok(talk.turns.some((x) => x.kind === 'event' && /^New \[build
    sha256:[0-9a-f]+\]\.$/.test(x.text)))
new:
    assert.ok(talk.turns.some((x) => x.kind === 'event' && /^New \[build
    sha256:[0-9a-f]+\+[0-9a-f]+\]\.$/.test(x.text)))
```
-  why (commit): c7b89d36d Film script, direction, loop review and lettering
  pass only by the change

##  tools/rule-step-flows.test.mjs

129. the senior review of a post is in the design step, a film is not

```
old:
    assert.equal(await named(async (note) => {await seniorSeam({briefOf: async
    () => ({}), written: () => ({kind}), asWritten: async () => ({}), dir: () =…
new:
    assert.equal(await named(async (note) => {await seniorSeam({briefOf: async
    () => ({}), written: () => ({kind}), asWritten: async () => ({}), dir: () =…
```
-  why (commit): 2af5e8e3b Strict yes or no takes other keys where asked
