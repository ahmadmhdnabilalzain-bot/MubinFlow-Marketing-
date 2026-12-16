# Planted faults (16 Dec)

## role back to Sonnet
```
  name: 'AssertionError'
  name: 'AssertionError'
# fail 2
```

## unlisted tool accepted
```
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/gemini-session.test.ts > an unlisted tool from Gemini, through the real dispatch > is refused by the host and the refusal goes back
AssertionError: expected { kind: 'tool', …(9) } to match object { name: 'shell_exec', …(2) }
      Tests  1 failed | 19 passed (20)
```

## images dropped from a tool reply
```
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/gemini-session.test.ts > the Gemini session > sends the pictures of a tool reply back as inline parts
      Tests  1 failed | 19 passed (20)
```

## cost not metered (plain fetch)
```
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/gemini-session.test.ts > a Gemini call is metered under the job > adds a usage line with the model, role and cost
AssertionError: expected undefined to match object { job: 'C-0001-J001', …(5) }
 FAIL  tests/gemini-session.test.ts > a Gemini call is metered under the job > is refused over the job's cap, and nothing is sent
AssertionError: expected 'done' to be 'failed' // Object.is equality
```
