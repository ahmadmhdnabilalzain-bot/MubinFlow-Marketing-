# Step 2: changed assertions, part 9 of 9

Compared: main 030b8e90ab with c4ca9bc561. Old and new show the
first assertion that left and the first that came.

##  tools/website-talks.test.mjs (continued)
173. R16: a ruling to stop keeps the build held

```
old:
    assert.equal(matchDue(read(w.file)), true)
new:
    assert.equal(matchDue(read(w.file), w.file), true)
```
-  why (commit): 536b30f0b Match due: the order file is required, so no caller
  misses a rewrite

##  tools/wish-talk.test.mjs

174. a director who accepts a piece code still refuses ends nothing

```
old:
    assert.rejects(settleWishes(bad, {id: 'o1/wish', check, held, say, mend:
    async () => bad}), /breaks a standing wish/)
new:
    assert.rejects(settleWishes(bad, {id: 'o1/wish', check, held, say, mend:
    async () => bad}), /is ruled "stands", not lifted/)
```
-  why (commit): 91855ba6a A pair beat's unconfirmed ruling has a held row on
  its job
