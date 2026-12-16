# U23 proofs: fault planted, test fails, fault removed, test passes

Run: `node --test tools/site-bar-check.test.mjs
tools/site-bar-check-page.test.mjs`. Each block plants one fault in
`checks.mjs` or `index.mjs`, shows the failing test, then restores.
Baseline: 50 pass, 0 fail.

```
### 4in: canvas check always passes
not ok 45 - 4in: a brand page without a WebGL canvas fails
# pass 49
# fail 1
### 4gv: fallback ignores a drawing canvas
not ok 46 - 4gv: reduced motion needs the scene stopped and a still
# pass 49
# fail 1
### 4jg: pure black/white never flagged
not ok 47 - 4jg: pure colour, a late preloader and a cursor fail
# pass 49
# fail 1
### 4jg: preloader allowed
not ok 47 - 4jg: pure colour, a late preloader and a cursor fail
# pass 49
# fail 1
### 4jg: cursor allowed
not ok 47 - 4jg: pure colour, a late preloader and a cursor fail
# pass 49
# fail 1
### 4jg: scan ignores cursor none
not ok 15 - 4jg: cursor none and a follower dot are found
# pass 49
# fail 1
### 4el: failed check does not block
not ok 48 - 4el: no site_check run, a missing or failed check blocks
# pass 49
# fail 1
### 4iq: a loss still passes
not ok 49 - 4iq: one lost or unscored item fails the cold review
# pass 49
# fail 1
### restored
# pass 50
# fail 0
```
