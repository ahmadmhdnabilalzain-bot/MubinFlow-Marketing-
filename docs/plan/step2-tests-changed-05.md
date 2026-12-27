# Step 2: changed assertions, part 5 of 9

Compared: main 030b8e90ab with 1161cee3ea. Old and new show the
first assertion that left and the first that came.

##  tools/concept-preview-run.test.mjs (continued)

87. 4qh: no money figure stops the run; at three times the estimate the team is
  told once

```
old:
    assert.equal(row.rounds, 3, 'the bounded remakes end it')
new:
    assert.equal(row.rounds, 2, 'the bounded remakes end it')
```
-  why (commit): 02585b37e6 Previews: two paid makes a piece, held talks always
  have their row

88. 4qf: the summary counts calls and cost, names every held concept with why,
  and is written beside the record

```
old:
    assert.deepEqual(sum.calls, {writer: 3, image: 3, judge: 3}) (+1 more)
new:
    assert.deepEqual(sum.calls, {writer: 2, image: 2, judge: 2}) (+1 more)
```
-  why (commit): 02585b37e6 Previews: two paid makes a piece, held talks always
  have their row

##  tools/concept-preview.test.mjs

89. 4qf: a judge fail remakes once with the whole verdict, then holds

```
old:
    assert.equal(row.rounds, 3) (+4 more)
new:
    assert.equal(row.rounds, 2) (+4 more)
```
-  why (commit): 02585b37e6 Previews: two paid makes a piece, held talks always
  have their row

90. 4qf: the image call is the typed fal edit, 16:9 at 2K, with the references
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
-  why (commit): 54a794836f Paid door: a preview picture is named by place and
  take, not words; a second ask under way leaves one row

91. am-33: a call the gateway refused is held as "usage refused", never as a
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
-  why (commit): 54a794836f Paid door: a preview picture is named by place and
  take, not words; a second ask under way leaves one row

##  tools/concept-shared-lean.test.mjs

92. the lean block keeps what only the intake holds

```
old:
    assert.ok(lean.includes(JSON.stringify(u.summary).slice(1, -1)), u.name)
new:
    assert.equal(lean.includes(said), usable.includes(u), u.name)
```
-  why (commit): 8a40389f68 Test what is read of uploads against the door

##  tools/copy-review.test.mjs

93. a page under 90 goes to its writer; again when it falls again,\nand the
  third time the manager rules

```
old:
    assert.equal(last.turns.filter((x) => x.kind === 'confirm').length, 2)
new:
    assert.equal(last.turns.filter((x) => x.kind === 'confirm').length, 3)
```
-  why (commit): 0a6856c26f A held direction goes on with what its maker gave;
  nothing bought again

##  tools/copy-ruled.test.mjs

94. eight pages of five long faults: the fourth review runs

```
old:
    assert.equal(after.record.talks.length, 3) (+1 more)
new: (nothing)
```
-  why (commit): 2d4a10756f Lift tests: stand-ins answer the two seats honestly

95. after a ruling a new fault reaches the writer, the ruled one not

```
old:
    assert.equal(w.sent.length, paid + 1) (+4 more)
new:
    assert.equal(w.sent.length, paid)
```
-  why (commit): 2d4a10756f Lift tests: stand-ins answer the two seats honestly

##  tools/fal-scribe.test.mjs

96. a refusal or a timeout is an error, never a quiet null

```
old:
    assert.rejects(scribeRun(SOUND, {send: locked.send}), /submit 403.*Exhausted
    balance/) (+2 more)
new:
    assert.rejects(scribeRun(SOUND, {send: locked.send, jobs: own()}), /submit
    403.*Exhausted balance/) (+2 more)
```
-  why (commit): 785b7c8bc2 Paid door: a folder and a piece for every ask, a
  slot for each, no hang

##  tools/film-music-writer.test.mjs

97. 5aw: the film music prompt is written and judged

```
old:
    assert.deepEqual([...got.bytes], [1, 2])
new:
    assert.deepEqual([...got.bytes], [...SOUND])
```
-  why (commit): 785b7c8bc2 Paid door: a folder and a piece for every ask, a
  slot for each, no hang

##  tools/film-speech-direct.test.mjs

98. speech goes straight to ElevenLabs with the guide

```
old:
    assert.deepEqual([...got.bytes], [1, 2])
new:
    assert.deepEqual([...got.bytes], [...SOUND])
```
-  why (commit): 785b7c8bc2 Paid door: a folder and a piece for every ask, a
  slot for each, no hang

##  tools/floor-ruled-held.test.mjs

99. still bad: held with one row, reopened by a person, tried again

```
old:
    assert.equal(fs.existsSync(row), false)
new:
    assert.equal(JSON.parse(fs.readFileSync(row, 'utf8')).length, 1)
```
-  why (commit): 0aa0bd6826 Floor: a piece still waited for keeps its row from
  the ruling on

##  tools/floor-social.test.mjs

100. social floor: a score that is missing or out of range is refused

```
old:
    assert.equal(parseScores('x ${JSON.stringify(ok)}', ['A', 'B']).B .type, 6)
new:
    assert.equal(parseScores('\'\'\'json\n${JSON.stringify(ok)}\n\'\'\'', ['A',
    'B']).B.type, 6) (+1 more)
```
-  why (commit): 79c9f9763d A judging answer is read one way: no quoted form is
  a verdict

##  tools/gen-loop-shelf.test.mjs

101. a make the spend gate refused is not counted

```
old:
    assert.rejects(refused, UsageRefusal) (+1 more)
new:
    assert.rejects(refused, /cap is/) (+1 more)
```
-  why (commit): 0b39e7f377 Red: silence in the judge rounds, the spend gate's
  row, a silent module reviewer

##  tools/gen-loop-talk.test.mjs

102. the talk is saved after each move

```
old:
    assert.equal(saved.length, talk.turns.length - 1 + 2)
new:
    assert.equal(saved.length, talk.turns.length - 1 + 2 + 3 + 3) (+1 more)
```
-  why (commit): 1d5c4d5007 Lift tests: a dropped card nobody could read stays
  held; lift asks save

##  tools/gen-loop-tries.test.mjs

103. through the real gate: a vendor's 422 is not counted

```
old:
    assert.equal(calls, 3)
new:
    assert.equal(calls, 1)
```
-  why (commit): db9a85e1d1 Paid calls: an ask is named by its place and take

##  tools/hand-over-clock.test.mjs

104. the line drops at the one who asked: a try left, no row

```
old:
    assert.ok(!held(order().talks[0]), 'set-up: no try left') (+1 more)
new:
    assert.equal(rows().length, 1) (+3 more)
```
-  why (commit): e8240d5f96 Hand-overs: closed answers, silence on one clock
  without end

##  tools/hand-over.test.mjs

105. a website order goes past the sector bar on the real door

```
old:
    assert.ok(barSaid(seen[0].system + seen[0].task), 'the bar was told')
new:
    assert.ok(standInBar(seen[0].system + seen[0].task), 'the bar was told')
```
-  why (commit): 8780de3164 Old reds: stand-ins answer the bar as asked; two
  gate openers named

##  tools/held-bridge-d.test.mjs

106. held again is a new alarm; two rows are two alarms

```
old:
    assert.equal((await w.alarms()).length, 3)
new:
    assert.equal(after.length, 2) (+3 more)
```
-  why (commit): 1261f55134 Three expectations follow one row a matter and noted
  words

107. a floor piece its maker still refuses raises a new alarm

```
old:
    assert.equal((await w.alarms()).length, 2)
new:
    assert.equal(more.length, 0) (+3 more)
```
-  why (commit): 1261f55134 Three expectations follow one row a matter and noted
  words
