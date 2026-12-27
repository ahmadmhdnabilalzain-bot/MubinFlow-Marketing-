# Step 2: changed assertions, part 6 of 9

Compared: main 030b8e90ab with 1161cee3ea. Old and new show the
first assertion that left and the first that came.

##  tools/held-row.test.mjs (continued)
108. 4k: the stand-in picture never takes a held run for finished

```
old:
    assert.rejects(pictureOrStandIn({prompt: 'a baker', ratio: '4:5', job:
    'INT-held', dir: tmp(), people: true, ...stands(), small: async () =>
    ({text: J…
new:
    assert.rejects(pictureOrStandIn({prompt: 'a baker', ratio: '4:5', job:
    'INT-held', dir: tmp(), people: true, piece: 'p1 cover', ...stands(), small:
    as…
```
-  why (commit): 0335f0c812 Film: a picture made under a ruling carries the
  refused one

##  tools/judge-talk-held.test.mjs

109. a rework passed as 'act' is run on the ruling

```
old:
    assert.deepEqual(given, ['Cut it.'])
new:
    assert.equal(given.length, 1) (+1 more)
```
-  why (commit): c7b89d36d8 Film script, direction, loop review and lettering
  pass only by the change

##  tools/people-path.test.mjs

110. a prompt the reading refuses is never sent to a model

```
old:
    assert.rejects(door.edit({prompt: 'a counter', ratio: '4:5', people:
    false}), (e) => e.underAge)
new:
    assert.rejects(door.edit({prompt: 'a counter', ratio: '4:5', piece: 'p1
    cover', people: false}), (e) => e.underAge)
```
-  why (commit): 0335f0c812 Film: a picture made under a ruling carries the
  refused one

##  tools/people-picture.test.mjs

111. a scene of a person with nobody accepted on file is refused

```
old:
    assert.rejects(door.make({prompt: 'a desk', ratio: '4:5'}), /no cast id was
    given/) (+1 more)
new:
    assert.rejects(door.make({prompt: 'a desk', ratio: '4:5', piece: 'p1
    cover'}), /no cast id was given/) (+1 more)
```
-  why (commit): 3d8d887bb4 People: a held talk's row is handed the step's own
  reason

112. under age is refused in words or numbers, before any call

```
old:
    assert.rejects(door.make({prompt: 'a child', ratio: '4:5', character: 'x'}),
    /adults only/)
new:
    assert.rejects(door.make({prompt: 'a child', ratio: '4:5', piece: 'p1
    cover', character: 'x'}), /adults only/)
```
-  why (commit): 0335f0c812 Film: a picture made under a ruling carries the
  refused one

##  tools/people-rerun.test.mjs

113. a take whose writer never had the ruling is not its act

```
old:
    assert.equal(talk.gate('k').order, ORDER) (+1 more)
new:
    assert.equal(wordsOf(talk.gate('k').order), ORDER) (+1 more)
```
-  why (commit): c7b89d36d8 Film script, direction, loop review and lettering
  pass only by the change

##  tools/people-ruled-take.test.mjs

114. a take the judge still refuses does not act the ruling

```
old:
    assert.equal(await hear(no), ORDER) (+1 more)
new:
    assert.equal(wordsOf(await hear(no)), ORDER) (+1 more)
```
-  why (commit): c7b89d36d8 Film script, direction, loop review and lettering
  pass only by the change

115. shared helper of the file

```
old:
    assert.equal(talk.gate('w').order, ORDER)
new:
    assert.equal(wordsOf(talk.gate('w').order), ORDER)
```
-  why (commit): c7b89d36d8 Film script, direction, loop review and lettering
  pass only by the change

##  tools/people-ruled.test.mjs

116. 4k: does not stand: the released take carries the ruling

```
old:
    assert.deepEqual(made.at(-1), ['change', ORDER])
new:
    assert.deepEqual([kind, wordsOf(sent)], ['change', ORDER])
```
-  why (commit): c7b89d36d8 Film script, direction, loop review and lettering
  pass only by the change

##  tools/people-two-takes.test.mjs

117. 4k: one release buys exactly one more take, of the kind its row names, with
  the ruling\'s words

```
old:
    assert.equal(w.made[2][1], ORDER)
new:
    assert.equal(wordsOf(w.made[2][1]), ORDER)
```
-  why (commit): c7b89d36d8 Film script, direction, loop review and lettering
  pass only by the change

118. 4k: a film shot buys two takes over five restarts; one release buys one
  more, made under the ruling

```
old:
    assert.equal(read(w.dir, 'held.json').length, 1)
new:
    assert.equal(heldRows(w.dir).length, 1)
```
-  why (commit): 0335f0c812 Film: a picture made under a ruling carries the
  refused one

##  tools/picture-outage.test.mjs

119. round ${rounds.length}: an outage is neither a try nor a ' + 'composition

```
old:
    assert.deepEqual(read(file).modelsTried?.[STEP] ?? [], [])
new: (nothing)
```
-  why (commit): c7b89d36d8 Film script, direction, loop review and lettering
  pass only by the change

120. the third outage of one model counts it as tried

```
old:
    assert.deepEqual(read(file).modelsTried?.[STEP] ?? [], []) (+1 more)
new:
    assert.deepEqual(read(file).remakeTried ?? [], []) (+1 more)
```
-  why (commit): c7b89d36d8 Film script, direction, loop review and lettering
  pass only by the change

121. a paid picture not settled: no try counted, no other model asked

```
old:
    assert.deepEqual(read(file).modelsTried?.[STEP] ?? [], [])
new: (nothing)
```
-  why (commit): c7b89d36d8 Film script, direction, loop review and lettering
  pass only by the change

##  tools/picture-remake.test.mjs

122. the first changes-asked remakes once, from the points

```
old:
    assert.equal(got.points.length, 2)
new:
    assert.deepEqual(got.points, [REVIEW])
```
-  why (commit): c7b89d36d8 Film script, direction, loop review and lettering
  pass only by the change

123. a model that is not joined or fails is passed over, once

```
old:
    assert.equal(r.composed, true) (+1 more)
new:
    assert.equal(makeLeft(now, STEP, {make}), false) (+2 more)
```
-  why (commit): c7b89d36d8 Film script, direction, loop review and lettering
  pass only by the change

124. the maker is told to change only what the points name

```
old:
    assert.match(t, /- the sky is flat/)
new:
    assert.match(t, /\n\nthe sky is flat|\nthe sky is flat/)
```
-  why (commit): c7b89d36d8 Film script, direction, loop review and lettering
  pass only by the change

##  tools/prompt-set.test.mjs

125. a set over twenty is refused before any call

```
old:
    assert.rejects(writeSet({ask: model(seen), maker: MAKER, jobs: many}), /at
    most 20/)
new:
    assert.rejects(writeSet({...ruleFolder(), ask: model(seen), maker: MAKER,
    jobs: many}), /at most 20/)
```
-  why (commit): ff904c5c8f Join e70531064e

##  tools/read-carry.test.mjs

126. a stand-in brief carries nothing

```
old:
    assert.equal(carriedText({intake: {kind: 'brief', file: 'x'}}), '')
new:
    assert.equal(carriedText({intake: {kind: 'brief', file}}), '')
```
-  why (commit): 5391028ad0 a typed intake name is taken only where it can be
  read from; a named paper that is not there is thrown, never read as no answers

##  tools/review-ci-legs.test.mjs

127. a leg runs like the usual command: with the TypeScript loader

```
old:
    assert.match(leg, /\['--import', 'tsx', '--test', \.\.\.files\]/)
new:
    assert.match(leg, /\['--import', 'tsx', \.\.\.alone, '--test',
    \.\.\.files\]/) (+1 more)
```
-  why (commit): 66a122286b Kill walks have their own CI job, one file at a
  time, in smaller parts

##  tools/review-picture-models.test.mjs

128. the models come from the table, its default first

```
old:
    assert.deepEqual(otherModels(), PICTURE_MODELS.slice(1))
new: (nothing)
```
-  why (commit): 436c45759b Picture spend rule: one new picture, then held,
  never composed

##  tools/review-talks-oneway.test.mjs

129. a rerun of a chat keeps the open talk on its record

```
old:
    assert.deepEqual(again.rec.talks.map((x) => x.state), ["answered"])
new:
    assert.rejects(filedAsk(dir, {adj: [], verdict: lost, answers: ["three"]}),
    /run died/) (+1 more)
```
-  why (commit): 9998f5caf8 Rerun chat test: nothing goes out past the open talk
  (as 2c219f9776)
