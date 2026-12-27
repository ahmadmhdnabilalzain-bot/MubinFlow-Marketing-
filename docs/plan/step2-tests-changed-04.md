# Step 2: changed assertions, part 4 of 9

Compared: main 030b8e90ab with c4ca9bc561. Old and new show the
first assertion that left and the first that came.

##  tools/arabic-talks-bind.test.mjs (continued)

65. legal: a refused ruling proposes nothing and holds the talk until it is
  reopened

```
old:
    assert.equal(out[0].to, change.to)
new:
    assert.rejects(legalRun({stands: true, confirmed: true}, ctx), /is ruled
    "stands", not lifted/) (+1 more)
```
-  why (commit): 2d4a10756 Lift tests: stand-ins answer the two seats honestly

##  tools/audit-genfilm-paid.test.mjs

66. a new purchase needs a changed input and says which

```
old:
    assert.rejects(buy(ask), /already paid for with these inputs/)
new:
    assert.rejects(buy(ask), /the paid file .* cannot be read/)
```
-  why (commit): b7b5225ec Old reds: a picture's place, a gone paid file and the
  seat's model

##  tools/audit-picture-remake.test.mjs

67. round ${n}: a refused call is neither a try nor a composition

```
old:
    assert.deepEqual(after.modelsTried?.[STEP] ?? [], [])
new: (nothing)
```
-  why (commit): no commit found

##  tools/brief-arabic.test.mjs

68. 4ta talks: a lost reading keeps the draft; a writer never content goes to
  the seat above

```
old:
    assert.rejects(briefArabic(order, lines, 1, deps), /run failed/)
new:
    assert.rejects(briefArabic(order, lines, 1, deps), /gave no answer/) (+1
    more)
```
-  why (commit): c7b89d36d Film script, direction, loop review and lettering
  pass only by the change

##  tools/build-held-release.test.mjs

69. a confirmed ruling against the build keeps its row

```
old:
    assert.deepEqual(heldRows(w).map((r) => r.to), ['account-manager'])
new:
    assert.deepEqual([w.builds, heldRows(w).length], [builds + 1, 1])
```
-  why (commit): b308937e5 Talks: the bar step under a kill at every write;
  shared testkit

##  tools/build-match-step.test.mjs

70. after ${REPAIRS} repairs it tells once and pays no more

```
old:
    assert.equal(told.length, REPAIRS) (+4 more)
new:
    assert.equal(told.length, REPAIRS + 1) (+4 more)
```
-  why (commit): b308937e5 Talks: the bar step under a kill at every write;
  shared testkit

71. a comparison is due until the newest build matches (4lc)

```
old:
    assert.equal(matchDue(order), true) (+2 more)
new:
    assert.equal(matchDue(order, file), true) (+3 more)
```
-  why (commit): 536b30f0b Match due: the order file is required, so no caller
  misses a rewrite

72. a repair that is never connected is tried twice, then told

```
old:
    assert.equal(paid, REPAIRS)
new:
    assert.equal(paid, REPAIRS + 2)
```
-  why (commit): b308937e5 Talks: the bar step under a kill at every write;
  shared testkit

##  tools/build-rehearsal.test.mjs

73. 4xe: owner-judged, the made steps run straight to the build, no judge
  called, and the order then stops at the owner

```
old:
    assert.equal(stateOf(o).step, 'approve')
new:
    assert.equal(stateOf(o, f).step, 'approve')
```
-  why (commit): 7dd40ace7 Tests of the state pass the order file

##  tools/card-hold.test.mjs

74. shared helper of the file

```
old:
    assert.equal(first.rows.length, 1, first.message) (+1 more)
new:
    assert.ok(waiting.length > 0, first.message) (+2 more)
```
-  why (commit): eaae5ed74 An unanswered maker is held with its row; tests take
  the new rule

##  tools/card-preview.test.mjs

75. a refusal is a talk the reader confirms in its words

```
old:
    assert.match(t.turns.at(-1).text, /"lines"/)
new:
    assert.equal(t.turns.at(-1).text, CLEAN)
```
-  why (commit): eaae5ed74 An unanswered maker is held with its row; tests take
  the new rule

##  tools/cards-drop-talk.test.mjs

76. a writer who objects and wins gets the card judged again

```
old:
    assert.deepEqual(idsOf(rec), [TALK, AGAIN])
new:
    assert.deepEqual(idsOf(rec), [TALK]) (+1 more)
```
-  why (commit): 1d5c4d500 Lift tests: a dropped card nobody could read stays
  held; lift asks save

##  tools/cd-judge.test.mjs

77. an answer with a score missing or out of range is refused

```
old:
    assert.equal(parseCd('ok ${answer(7)}', ASP).scores.hook, 7)
new:
    assert.equal(parseCd('\'\'\'json\n${answer(7)}\n\'\'\'', ASP) .scores.hook,
    7) (+1 more)
```
-  why (commit): 79c9f9763 A judging answer is read one way: no quoted form is a
  verdict

##  tools/client-pictures.test.mjs

78. every file is in the profile with whether it may be used

```
old:
    assert.match(all, /staff-list\.png may not be used: shows private data/)
new:
    assert.match(all, /staff-list\.png may not be used: .*found private data/)
```
-  why (commit): 3299de1d9 The door marks each picture as the intake is filed

##  tools/comment-wishes.test.mjs

79. the judge refuses a numbered breach and an empty answer

```
old:
    assert.match(none[0], /not shown unchecked/)
new:
    assert.equal(none, undefined)
```
-  why (commit): ae6583c7c Wish judge: a pass is said in full, else asked on the
  clock

##  tools/concept-preview-flow.test.mjs

80. 4qf: one concept the judge fails twice is held and the other four pass; the
  next step is the director\'s sign-off, never a person\'s go

```
old:
    assert.equal(k.seen.image, 7, 'two remakes of the held concept')
new:
    assert.equal(k.seen.image, 6, 'one remake of the held concept')
```
-  why (commit): 02585b37e Previews: two paid makes a piece, held talks always
  have their row

81. shared helper of the file

```
old:
    assert.equal(made.code, 0, made.out)
new: (nothing)
```
-  why (commit): 02585b37e Previews: two paid makes a piece, held talks always
  have their row

##  tools/concept-preview-run.test.mjs

82. 4qh: a fail has three rounds, and the writer is told the two worst falls in
  plain words, not the verdict\'s JSON

```
old:
    assert.equal(1 + REVISIONS.floor, 3) (+2 more)
new:
    assert.equal(1 + REVISIONS.floor, 2) (+2 more)
```
-  why (commit): 02585b37e Previews: two paid makes a piece, held talks always
  have their row

83. 4qh: no money figure stops the run; at three times the estimate the team is
  told once

```
old:
    assert.equal(row.rounds, 3, 'the bounded remakes end it')
new:
    assert.equal(row.rounds, 2, 'the bounded remakes end it')
```
-  why (commit): 02585b37e Previews: two paid makes a piece, held talks always
  have their row

84. 4qf: the summary counts calls and cost, names every held concept with why,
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

85. 4qf: a judge fail remakes once with the whole verdict, then holds

```
old:
    assert.equal(row.rounds, 3) (+4 more)
new:
    assert.equal(row.rounds, 2) (+4 more)
```
-  why (commit): 02585b37e Previews: two paid makes a piece, held talks always
  have their row

86. 4qf: the image call is the typed fal edit, 16:9 at 2K, with the references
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
