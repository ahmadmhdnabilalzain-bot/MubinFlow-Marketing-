# Step 2: changed assertions, part 5 of 9

Compared: main 030b8e90ab with 7504760691. Old and new show the
first assertion that left and the first that came.

##  tools/concept-preview-run.test.mjs (continued)

87. 4qf: the summary counts calls and cost, names every held concept with why,
  and is written beside the record

```
old:
    assert.deepEqual(sum.calls, {writer: 3, image: 3, judge: 3}) (+1 more)
new:
    assert.deepEqual(sum.calls, {writer: 2, image: 2, judge: 2}) (+1 more)
```
-  why (commit): 02585b37e Previews: two paid makes a piece, held talks always
  have their row

##  tools/concept-preview.test.mjs

88. 4qf: a judge fail remakes once with the whole verdict, then holds

```
old:
    assert.equal(row.rounds, 3) (+4 more)
new:
    assert.equal(row.rounds, 2) (+4 more)
```
-  why (commit): 02585b37e Previews: two paid makes a piece, held talks always
  have their row

89. 4qf: the image call is the typed fal edit, 16:9 at 2K, with the references
  as data addresses, through the metered seam

```
old:
    assert.rejects(makeImage({prompt: 'x', refs: [{label: 'bad', bytes:
    Buffer.from('not a picture')}]}, {check: {notes: [], sections: []}}),
    /reference r…
new:
    assert.rejects(makeImage({place: 'preview-test/2', prompt: 'x', refs:
    [{label: 'bad', bytes: Buffer.from('not a picture')}]}, {check: {notes: [],
    sect…
```
-  why (commit): 54a794836 Paid door: a preview picture is named by place and
  take, not words; a second ask under way leaves one row

90. am-33: a call the gateway refused is held as "usage refused", never as a
  submit that went out

```
old:
    assert.rejects(makeImage({planId: 'plan-1', prompt: prompt(), refs: [{label:
    'w', bytes: PNG}]}, {check: {notes: [], sections: []}, http}), (e) => /us…
    (+1 more)
new:
    assert.rejects(makeImage({place: 'preview-test/4', planId: 'plan-1', prompt:
    prompt(), refs: [{label: 'w', bytes: PNG}]}, {check: {notes: [], sections…
    (+1 more)
```
-  why (commit): 54a794836 Paid door: a preview picture is named by place and
  take, not words; a second ask under way leaves one row

##  tools/concept-shared-lean.test.mjs

91. the lean block keeps what only the intake holds

```
old:
    assert.ok(lean.includes(JSON.stringify(u.summary).slice(1, -1)), u.name)
new:
    assert.equal(lean.includes(said), usable.includes(u), u.name)
```
-  why (commit): 8a40389f6 Test what is read of uploads against the door

##  tools/copy-review.test.mjs

92. a page under 90 goes to its writer; again when it falls again,\nand the
  third time the manager rules

```
old:
    assert.equal(last.turns.filter((x) => x.kind === 'confirm').length, 2)
new:
    assert.equal(last.turns.filter((x) => x.kind === 'confirm').length, 3)
```
-  why (commit): 0a6856c26 A held direction goes on with what its maker gave;
  nothing bought again

##  tools/copy-ruled.test.mjs

93. eight pages of five long faults: the fourth review runs

```
old:
    assert.equal(after.record.talks.length, 3) (+1 more)
new: (nothing)
```
-  why (commit): 2d4a10756 Lift tests: stand-ins answer the two seats honestly

94. after a ruling a new fault reaches the writer, the ruled one not

```
old:
    assert.equal(w.sent.length, paid + 1) (+4 more)
new:
    assert.equal(w.sent.length, paid)
```
-  why (commit): 2d4a10756 Lift tests: stand-ins answer the two seats honestly

##  tools/fal-scribe.test.mjs

95. a refusal or a timeout is an error, never a quiet null

```
old:
    assert.rejects(scribeRun(SOUND, {send: locked.send}), /submit 403.*Exhausted
    balance/) (+2 more)
new:
    assert.rejects(scribeRun(SOUND, {send: locked.send, jobs: own()}), /submit
    403.*Exhausted balance/) (+2 more)
```
-  why (commit): 785b7c8bc Paid door: a folder and a piece for every ask, a slot
  for each, no hang

##  tools/film-music-writer.test.mjs

96. 5aw: the film music prompt is written and judged

```
old:
    assert.deepEqual([...got.bytes], [1, 2])
new:
    assert.deepEqual([...got.bytes], [...SOUND])
```
-  why (commit): 785b7c8bc Paid door: a folder and a piece for every ask, a slot
  for each, no hang

##  tools/film-speech-direct.test.mjs

97. speech goes straight to ElevenLabs with the guide

```
old:
    assert.deepEqual([...got.bytes], [1, 2])
new:
    assert.deepEqual([...got.bytes], [...SOUND])
```
-  why (commit): 785b7c8bc Paid door: a folder and a piece for every ask, a slot
  for each, no hang

##  tools/floor-ruled-held.test.mjs

98. still bad: held with one row, reopened by a person, tried again

```
old:
    assert.equal(fs.existsSync(row), false)
new:
    assert.equal(JSON.parse(fs.readFileSync(row, 'utf8')).length, 1)
```
-  why (commit): 0aa0bd682 Floor: a piece still waited for keeps its row from
  the ruling on

##  tools/floor-social.test.mjs

99. social floor: a score that is missing or out of range is refused

```
old:
    assert.equal(parseScores('x ${JSON.stringify(ok)}', ['A', 'B']).B .type, 6)
new:
    assert.equal(parseScores('\'\'\'json\n${JSON.stringify(ok)}\n\'\'\'', ['A',
    'B']).B.type, 6) (+1 more)
```
-  why (commit): 79c9f9763 A judging answer is read one way: no quoted form is a
  verdict

##  tools/gen-loop-shelf.test.mjs

100. a make the spend gate refused is not counted

```
old:
    assert.rejects(refused, UsageRefusal) (+1 more)
new:
    assert.rejects(refused, /cap is/) (+1 more)
```
-  why (commit): 0b39e7f37 Red: silence in the judge rounds, the spend gate's
  row, a silent module reviewer

##  tools/gen-loop-talk.test.mjs

101. the talk is saved after each move

```
old:
    assert.equal(saved.length, talk.turns.length - 1 + 2)
new:
    assert.equal(saved.length, talk.turns.length - 1 + 2 + 3 + 3) (+1 more)
```
-  why (commit): 1d5c4d500 Lift tests: a dropped card nobody could read stays
  held; lift asks save

##  tools/gen-loop-tries.test.mjs

102. through the real gate: a vendor's 422 is not counted

```
old:
    assert.equal(calls, 3)
new:
    assert.equal(calls, 1)
```
-  why (commit): db9a85e1d Paid calls: an ask is named by its place and take

##  tools/hand-over-clock.test.mjs

103. the line drops at the one who asked: a try left, no row

```
old:
    assert.ok(!held(order().talks[0]), 'set-up: no try left') (+1 more)
new:
    assert.equal(rows().length, 1) (+3 more)
```
-  why (commit): e8240d5f9 Hand-overs: closed answers, silence on one clock
  without end

##  tools/hand-over.test.mjs

104. a website order goes past the sector bar on the real door

```
old:
    assert.ok(barSaid(seen[0].system + seen[0].task), 'the bar was told')
new:
    assert.ok(standInBar(seen[0].system + seen[0].task), 'the bar was told')
```
-  why (commit): 8780de316 Old reds: stand-ins answer the bar as asked; two gate
  openers named

##  tools/held-row.test.mjs

105. 4k: the stand-in picture never takes a held run for finished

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
-  why (commit): 0335f0c81 Film: a picture made under a ruling carries the
  refused one

##  tools/judge-talk-held.test.mjs

106. a rework passed as 'act' is run on the ruling

```
old:
    assert.deepEqual(given, ['Cut it.'])
new:
    assert.equal(given.length, 1) (+1 more)
```
-  why (commit): c7b89d36d Film script, direction, loop review and lettering
  pass only by the change

##  tools/people-path.test.mjs

107. a prompt the reading refuses is never sent to a model

```
old:
    assert.rejects(door.edit({prompt: 'a counter', ratio: '4:5', people:
    false}), (e) => e.underAge)
new:
    assert.rejects(door.edit({prompt: 'a counter', ratio: '4:5', piece: 'p1
    cover', people: false}), (e) => e.underAge)
```
-  why (commit): 0335f0c81 Film: a picture made under a ruling carries the
  refused one
