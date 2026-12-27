# Step 2: changed assertions, part 4 of 9

Compared: main 030b8e90ab with 1161cee3ea. Old and new show the
first assertion that left and the first that came.

##  tools/adjust-check.test.mjs (continued)
65. a pass hands on the reviewer\'s own words

```
old:
    assert.deepEqual(got, ['approved', 'The headline reads well.', 'I made the
    headline larger.'])
new:
    assert.deepEqual(got.slice(0, 3), ['approved', 'The headline reads well.',
    'I made the headline larger.']) (+1 more)
```
-  why (commit): 9730975996 Build review: the code hands over the build and
  keeps its hash

##  tools/approval-ruled.test.mjs

66. 4rd: a crash in the ruled rework stops the run, and the rerun takes the
  ruling up before anything is signed

```
old:
    assert.rejects(approve({...base, talks, ask: s.ask, work: () => 1, rework:
    async (_a, reasons) => {if (reasons[0] === ORDER) throw new Error('crashed'…
    (+1 more)
new:
    assert.rejects(approve({...base, talks, ask: s.ask, now: at(0), work: () =>
    1, rework: async (_a, reasons) => {if (ruled(reasons[0])) throw new Error(…
    (+1 more)
```
-  why (commit): 2a3e9393ea A failed make is said aloud and counts no try; a
  maker's no is declared, not thrown bare

67. 4rd: the confirmation comes on a rerun: the ruled work goes on

```
old:
    assert.deepEqual(u.m.sent.slice(made), [[ORDER]])
new:
    assert.deepEqual(u.m.sent.slice(made).map((r) => r.map(ruled)), [[true]])
```
-  why (commit): c7b89d36d8 Film script, direction, loop review and lettering
  pass only by the change

##  tools/arabic-talks-bind.test.mjs

68. gate: a ruling that stands lifts no hold of the gate

```
old:
    assert.equal(r.approved, false)
new:
    assert.rejects(gateRun({stands: true, confirmed: true, approved: false,
    dir}), /is ruled "stands", not lifted/) (+4 more)
```
-  why (commit): 2d4a10756f Lift tests: stand-ins answer the two seats honestly

69. legal: a refused ruling proposes nothing and holds the talk until it is
  reopened

```
old:
    assert.equal(out[0].to, change.to)
new:
    assert.rejects(legalRun({stands: true, confirmed: true}, ctx), /is ruled
    "stands", not lifted/) (+1 more)
```
-  why (commit): 2d4a10756f Lift tests: stand-ins answer the two seats honestly

##  tools/audit-genfilm-paid.test.mjs

70. a new purchase needs a changed input and says which

```
old:
    assert.rejects(buy(ask), /already paid for with these inputs/)
new:
    assert.rejects(buy(ask), /the paid file .* cannot be read/)
```
-  why (commit): b7b5225ecc Old reds: a picture's place, a gone paid file and
  the seat's model

##  tools/audit-picture-remake.test.mjs

71. round ${n}: a refused call is neither a try nor a composition

```
old:
    assert.deepEqual(after.modelsTried?.[STEP] ?? [], [])
new: (nothing)
```
-  why (commit): no commit found

##  tools/brief-arabic.test.mjs

72. 4ta talks: a lost reading keeps the draft; a writer never content goes to
  the seat above

```
old:
    assert.rejects(briefArabic(order, lines, 1, deps), /run failed/)
new:
    assert.rejects(briefArabic(order, lines, 1, deps), /gave no answer/) (+1
    more)
```
-  why (commit): c7b89d36d8 Film script, direction, loop review and lettering
  pass only by the change

##  tools/build-held-release.test.mjs

73. a confirmed ruling against the build keeps its row

```
old:
    assert.deepEqual(heldRows(w).map((r) => r.to), ['account-manager'])
new:
    assert.deepEqual([w.builds, heldRows(w).length], [builds + 1, 1])
```
-  why (commit): b308937e5e Talks: the bar step under a kill at every write;
  shared testkit

##  tools/build-match-step.test.mjs

74. after ${REPAIRS} repairs it tells once and pays no more

```
old:
    assert.equal(told.length, REPAIRS) (+4 more)
new:
    assert.equal(told.length, REPAIRS + 1) (+4 more)
```
-  why (commit): b308937e5e Talks: the bar step under a kill at every write;
  shared testkit

75. a comparison is due until the newest build matches (4lc)

```
old:
    assert.equal(matchDue(order), true) (+2 more)
new:
    assert.equal(matchDue(order, file), true) (+3 more)
```
-  why (commit): 536b30f0b5 Match due: the order file is required, so no caller
  misses a rewrite

76. a repair that is never connected is tried twice, then told

```
old:
    assert.equal(paid, REPAIRS)
new:
    assert.equal(paid, REPAIRS + 2)
```
-  why (commit): b308937e5e Talks: the bar step under a kill at every write;
  shared testkit

##  tools/build-rehearsal.test.mjs

77. 4xe: owner-judged, the made steps run straight to the build, no judge
  called, and the order then stops at the owner

```
old:
    assert.equal(stateOf(o).step, 'approve')
new:
    assert.equal(stateOf(o, f).step, 'approve')
```
-  why (commit): 7dd40ace71 Tests of the state pass the order file

##  tools/card-hold.test.mjs

78. shared helper of the file

```
old:
    assert.equal(first.rows.length, 1, first.message) (+1 more)
new:
    assert.ok(waiting.length > 0, first.message) (+2 more)
```
-  why (commit): eaae5ed74a An unanswered maker is held with its row; tests take
  the new rule

##  tools/card-preview.test.mjs

79. a refusal is a talk the reader confirms in its words

```
old:
    assert.match(t.turns.at(-1).text, /"lines"/)
new:
    assert.equal(t.turns.at(-1).text, CLEAN)
```
-  why (commit): eaae5ed74a An unanswered maker is held with its row; tests take
  the new rule

##  tools/cards-drop-talk.test.mjs

80. a writer who objects and wins gets the card judged again

```
old:
    assert.deepEqual(idsOf(rec), [TALK, AGAIN])
new:
    assert.deepEqual(idsOf(rec), [TALK]) (+1 more)
```
-  why (commit): 1d5c4d5007 Lift tests: a dropped card nobody could read stays
  held; lift asks save

##  tools/cd-judge.test.mjs

81. an answer with a score missing or out of range is refused

```
old:
    assert.equal(parseCd('ok ${answer(7)}', ASP).scores.hook, 7)
new:
    assert.equal(parseCd('\'\'\'json\n${answer(7)}\n\'\'\'', ASP) .scores.hook,
    7) (+1 more)
```
-  why (commit): 79c9f9763d A judging answer is read one way: no quoted form is
  a verdict

##  tools/client-pictures.test.mjs

82. every file is in the profile with whether it may be used

```
old:
    assert.match(all, /staff-list\.png may not be used: shows private data/)
new:
    assert.match(all, /staff-list\.png may not be used: .*found private data/)
```
-  why (commit): 3299de1d9d The door marks each picture as the intake is filed

##  tools/comment-wishes.test.mjs

83. the judge refuses a numbered breach and an empty answer

```
old:
    assert.match(none[0], /not shown unchecked/)
new:
    assert.equal(none, undefined)
```
-  why (commit): ae6583c7c8 Wish judge: a pass is said in full, else asked on
  the clock

##  tools/concept-preview-flow.test.mjs

84. 4qf: one concept the judge fails twice is held and the other four pass; the
  next step is the director\'s sign-off, never a person\'s go

```
old:
    assert.equal(k.seen.image, 7, 'two remakes of the held concept')
new:
    assert.equal(k.seen.image, 6, 'one remake of the held concept')
```
-  why (commit): 02585b37e6 Previews: two paid makes a piece, held talks always
  have their row

85. shared helper of the file

```
old:
    assert.equal(made.code, 0, made.out)
new: (nothing)
```
-  why (commit): 02585b37e6 Previews: two paid makes a piece, held talks always
  have their row

##  tools/concept-preview-run.test.mjs

86. 4qh: a fail has three rounds, and the writer is told the two worst falls in
  plain words, not the verdict\'s JSON

```
old:
    assert.equal(1 + REVISIONS.floor, 3) (+2 more)
new:
    assert.equal(1 + REVISIONS.floor, 2) (+2 more)
```
-  why (commit): 02585b37e6 Previews: two paid makes a piece, held talks always
  have their row
