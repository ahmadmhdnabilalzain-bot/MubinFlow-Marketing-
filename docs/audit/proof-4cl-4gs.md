# Proof: enforced rules fail when broken (4cl to 4gs)

Under 4kg each rule graded "enforced" in `ledger-enforcement-4cl-4gs.md`
is shown failing here. For each: a temporary break in the working
tree, the failing output, and the revert. No break was committed; the
tracked tree was clean after each run. Run 2026-12-16 with
`vitest 5.1.2`, installed from the lockfile (`--ignore-scripts`).

| ID | Rule | Test that failed |
| --- | --- | --- |
| 4cl | No minimum price | spec-cost: "has no minimum" |
| 4dc | No 4K without a written ask | media-gen: route-guard |
| 4dx | GSAP never enters a site | site-workspace: allowlist |
| 4eb | No paid call without a ticket | media-gen: first-shot |
| 4er | Risky Arabic is left out by machine | marketing: gate |

Note on 4dx: with the `NEVER` pattern removed, GSAP is still refused,
because it is not on the allowlist. The test failed only on the
refusal's wording ("never used"). So the ban itself rests on the
allowlist, which is sound; the named-ban line is what the test pins.

## 4cl

File broken: `packages/spec-cost/src/sheet.ts`

```diff
-  if (costAedMicros <= 0) return 0;
+  if (costAedMicros <= 0) return 500;
```

Test run: `tests/spec-cost.test.ts` -t "no minimum"

```
 RUN  v5.1.2 /home/user/MubinFlow-Marketing-/packages/spec-cost
 ❯ tests/spec-cost.test.ts (21 tests | 1 failed | 20 skipped) 12ms
   ❯ price (5)
     × has no minimum 10ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/spec-cost.test.ts > price > has no minimum
AssertionError: expected 500 to be +0 // Object.is equality
- Expected
+ Received
- 0
+ 500
 ❯ tests/spec-cost.test.ts:101:25
     99|   });
    100|   it("has no minimum", () => {
    101|     expect(priceAed(0)).toBe(0);
       |                         ^
    102|     expect(priceAed(1)).toBe(10);
    103|   });
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯
 Test Files  1 failed (1)
      Tests  1 failed | 20 skipped (21)
   Start at  17:11:40
   Duration  3.25s (import 53%, transform 47%)
```

Reverted: `git status` shows 0 modified tracked files.

## 4dc

File broken: `packages/media-gen/src/route-guard.ts`

```diff
-  if (SIZE_4K.test(text) && !writtenAsk4k) return refuse(
+  if (SIZE_4K.test(text) && false) return refuse(
```

Test run: `tests/route-guard.test.ts` -t "4K without the written ask"

```
 RUN  v5.1.2 /home/user/MubinFlow-Marketing-/packages/media-gen
 ❯ tests/route-guard.test.ts (5 tests | 1 failed | 4 skipped) 9ms
   ❯ clientWorkGuard (5)
     × refuses 4K without the written ask and allows it with 7ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/route-guard.test.ts > clientWorkGuard > refuses 4K without the 
  written ask and allows it with
AssertionError: expected undefined to be false // Object.is equality
- Expected:
false
+ Received:
undefined
 ❯ tests/route-guard.test.ts:24:8
     22|   it("refuses 4K without the written ask and allows it with", () => {
     23|     expect(clientWorkGuard({ model: "Kling", size: "4K" })?.ok)
     24|       .toBe(false);
       |        ^
     25|     expect(clientWorkGuard({ model: "Kling", row: "x/4k/y" })?.ok)
     26|       .toBe(false);
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯
 Test Files  1 failed (1)
      Tests  1 failed | 4 skipped (5)
   Start at  17:11:43
   Duration  6.45s (transform 75%, import 24%)
```

Reverted: `git status` shows 0 modified tracked files.

## 4dx

File broken: `packages/site-workspace/src/allowlist.ts`

```diff
-const NEVER = /^(gsap|@gsap\/.+)$/;
+const NEVER = /^$/;
```

Test run: `tests/allowlist.test.ts` -t "never holds GSAP"

```
 RUN  v5.1.2 /home/user/MubinFlow-Marketing-/packages/site-workspace
 ❯ tests/allowlist.test.ts (5 tests | 1 failed | 4 skipped) 7ms
   ❯ the allowlist (5)
     × never holds GSAP, and refuses it by name 5ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/allowlist.test.ts > the allowlist > never holds GSAP, and refuses 
  it by name
AssertionError: expected 'gsap is not on the allowlist: three, …' to match 
  /never used/
- Expected:
/never used/
+ Received:
"gsap is not on the allowlist: three, opentype.js, @react-three/fiber, 
  @react-three/drei, @react-three/postprocessing, postprocessing, lenis, 
  motion, vite, @vitejs/plugin-react, react, react-dom, typescript, 
  @theatre/core, @theatre/studio, @fontsource-variable/bricolage-grotesque, 
  @fontsource-variable/noto-kufi-arabic, @dimforge/rapier3d-compat"
 ❯ tests/allowlist.test.ts:33:30
     31|     expect(Object.keys(ALLOWED).some((n) => 
  /gsap/i.test(n))).toBe(fal…
     32|     expect(refused(() => checkPackage({ name: "gsap",
     33|       version: "3.12.5" }))).toMatch(/never used/);
       |                              ^
     34|     expect(refused(() => checkPackage({ name: "@gsap/react",
     35|       version: "2.1.0" }))).toMatch(/never used/);
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯
 Test Files  1 failed (1)
      Tests  1 failed | 4 skipped (5)
   Start at  17:11:50
   Duration  234ms (transform 74%, import 16%, tests 6%, worker 4%)
```

Reverted: `git status` shows 0 modified tracked files.

## 4eb

File broken: `packages/media-gen/src/first-shot.ts`

```diff
-      if (!hit) return { ok: false, message: "first-shot: no confirmed "
+      if (false) return { ok: false, message: "first-shot: no confirmed "
```

Test run: `tests/first-shot.test.ts` -t "no ticket"

```
 RUN  v5.1.2 /home/user/MubinFlow-Marketing-/packages/media-gen
 ❯ tests/first-shot.test.ts (13 tests | 3 failed | 10 skipped) 55ms
   ❯ the gate: no ticket, no paid call (3)
     × refuses a generate with no ticket and sends nothing 18ms
     × lets one call through a ticket, and a second is refused 32ms
     × refuses a routed tool with no ticket before a key opens 3ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/first-shot.test.ts > the gate: no ticket, no paid call > refuses a 
  generate with no ticket and sends nothing
AssertionError: expected true to be false // Object.is equality
- Expected
+ Received
- false
+ true
 ❯ tests/first-shot.test.ts:90:20
     88|     const { r, s, ask } = await base();
     89|     const out: any = await r.media.generate(CLIENT, ask);
     90|     expect(out.ok).toBe(false);
       |                    ^
     91|     expect(out.message).toMatch(/no confirmed ticket/);
     92|     expect(s.seen).toHaveLength(0);
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/3]⎯
 FAIL  tests/first-shot.test.ts > the gate: no ticket, no paid call > lets one 
  call through a ticket, and a second is refused
AssertionError: expected true to be false // Object.is equality
- Expected
+ Received
- false
+ true
 ❯ tests/first-shot.test.ts:103:22
    101|       const calls = s.seen.length;
    102|       const two: any = await r.media.generate(CLIENT, ask);
    103|       expect(two.ok).toBe(false);
       |                      ^
    104|       expect(s.seen).toHaveLength(calls);
    105|     });
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/3]⎯
 FAIL  tests/first-shot.test.ts > the gate: no ticket, no paid call > refuses a 
  routed tool with no ticket before a key opens
AssertionError: expected 'elevenlabs HTTP 404 not_found: no rou…' to match 
  /no confirmed ticket/
- Expected:
/no confirmed ticket/
+ Received:
"elevenlabs HTTP 404 not_found: no route"
 ❯ tests/first-shot.test.ts:116:27
    114|           format: "mp3_44100_128" } as never);
    115|       expect(out.ok).toBe(false);
    116|       expect(out.message).toMatch(/no confirmed ticket/);
```

Reverted: `git status` shows 0 modified tracked files.

## 4er

File broken: `packages/marketing/src/marketing/services/gate-arabic.ts`

```diff
-  if (r.status !== "passed") {
+  if (false) {
```

Test run: `tests/marketing/services/gate.test.ts` -t "refuses risky wording"

```
 RUN  v5.1.2 /home/user/MubinFlow-Marketing-/packages/marketing
 ❯ tests/marketing/services/gate.test.ts (10 tests | 1 failed | 9 skipped) 
  155ms
   ❯ the release gate (10)
     × refuses risky wording, leaves it out, tells the client 153ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/marketing/services/gate.test.ts > the release gate > refuses risky 
  wording, leaves it out, tells the client
AssertionError: expected 'released' to be 'left-out' // Object.is equality
Expected: "left-out"
Received: "released"
 ❯ tests/marketing/services/gate.test.ts:64:22
     62|     const r = await marketingGate(base, { session: s,
     63|       rewrite: async (p) => p.lines });
     64|     expect(r.status).toBe("left-out");
       |                      ^
     65|     expect(r.records.some((x) => x.verdict === 
  "refused-risky")).toBe(…
     66|     expect(r.clientNote).toContain("Checked by automated readers");
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯
 Test Files  1 failed (1)
      Tests  1 failed | 9 skipped (10)
   Start at  17:11:56
   Duration  1.39s (import 53%, transform 34%, tests 12%)
```

Reverted: `git status` shows 0 modified tracked files.

