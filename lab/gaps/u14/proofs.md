# U14 media-guards: proof runs, 2026-12-16

## 4fj: gate closed

Fault: `sed -i 's/"closed"/"open"/' org/gate.json` in `org/gate.json`

With the fault:
```
     × refuses a complete, cleared, briefed spec when the gate is shut 4ms
     × reads closed from org/gate.json, and nothing here opens it 2ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/first-shot.test.ts > the paid-generation gate is closed (4fj) > refuses a complete, cleared, briefed spec when the gate is shut
AssertionError: expected true to be false // Object.is equality
 FAIL  tests/first-shot.test.ts > the paid-generation gate is closed (4fj) > reads closed from org/gate.json, and nothing here opens it
AssertionError: expected 'open' to be 'closed' // Object.is equality
      Tests  2 failed | 20 passed (22)
```

Fault removed:
```
      Tests  22 passed (22)
```

## 4cj: provider not cleared

Fault: `python3 -c "import json;p='org/provider-clearance.json';d=json.load(open(p));d['providers']['elevenlabs']['cleared']=True;json.dump(d,open(p,'w'))"` in `org/provider-clearance.json`

With the fault:
```
     × refuses ElevenLabs and an unlisted provider by the real file 4ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/first-shot.test.ts > a provider not cleared is refused for a client (4cj) > refuses ElevenLabs and an unlisted provider by the real file
AssertionError: elevenlabs: expected '' to match /not cleared for client work/
      Tests  1 failed | 21 passed (22)
```

Fault removed:
```
      Tests  22 passed (22)
```

## 4bt: no brief id

Fault: `sed -i 's/return briefId !== undefined \&\& briefId.trim() !== "" ? undefined/return true ? undefined/' packages/media-gen/src/route-guard.ts` in `packages/media-gen/src/route-guard.ts`

With the fault:
```
     × briefGuard: an empty id is refused (4bt) 3ms
     × refuses with no brief lookup, an empty id, or a blank one 3ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/first-shot.test.ts > a paid job with no client brief id is refused (4bt) > refuses with no brief lookup, an empty id, or a blank one
AssertionError: expected '' to match /needs a client brief id/
 FAIL  tests/route-guard.test.ts > the paid gates, as pure checks > briefGuard: an empty id is refused (4bt)
AssertionError: expected undefined to be false // Object.is equality
      Tests  2 failed | 28 passed (30)
```

Fault removed:
```
      Tests  30 passed (30)
```

## 4as: known property

Fault: `sed -i 's/for (const w of PROPERTY) {/for (const w of [] as string[]) {/' packages/media-gen/src/prompt-lint.ts` in `packages/media-gen/src/prompt-lint.ts`

With the fault:
```
     × refuses a prompt naming one, and passes a plain one 4ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/first-shot.test.ts > a known character or studio property is refused (4as) > refuses a prompt naming one, and passes a plain one
AssertionError: Spider-Man swings past the bakery: expected '' to match /known character or studio property/
      Tests  1 failed | 21 passed (22)
```

Fault removed:
```
      Tests  22 passed (22)
```

## 4da: film plan product reference

Fault: `sed -i 's/const bare = guard ? productCarried(c, shots) : undefined;/const bare = undefined;/' packages/media-gen/src/film-plan.ts` in `packages/media-gen/src/film-plan.ts`

With the fault:
```
     × refuses a client film where no shot shows the product 4ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/first-shot.test.ts > a film plan carries a product reference (4da) > refuses a client film where no shot shows the product
      Tests  1 failed | 21 passed (22)
```

Fault removed:
```
      Tests  22 passed (22)
```

## 4dl: key in a tracked file

Fault: `printf 'AIza%s\n' SyD1234567890abcdefghijklmnopqrstuv >> packages/media-gen/README.md` in `packages/media-gen/README.md`

With the fault:
```
not ok 1 - 4dl: no tracked file carries a key pattern
    keys in tracked files:
  name: 'AssertionError'
# pass 2
# fail 1
```

Fault removed:
```
# pass 3
# fail 0
```

## 4fb: held-out text in a pack

Fault: `printf '\n## Marking key\n\nQ1 reach\n' >> skills/account-manager/SKILL.md` in `skills/account-manager/SKILL.md`

With the fault:
```
not ok 1 - 4fb: no pack holds exam-paper or marking-key material
    held-out text in packs:
  name: 'AssertionError'
# pass 1
# fail 1
```

Fault removed:
```
# pass 2
# fail 0
```

