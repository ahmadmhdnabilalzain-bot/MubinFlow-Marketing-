# Step 2: changed assertions, part 2 of 9

Compared: main 030b8e90ab with 1161cee3ea. Old and new show the
first assertion that left and the first that came.

##  packages/intake-reader/tests/read.test.ts (continued)

22. stops on time and on size

```
old:
    expect(await a.reader({bytes: pngOf(), extension: "png", purpose:
    "other"})).toEqual({ok: false, reason: "image-only"}) (+1 more)
new:
    expect(await a.reader({client: "demo", bytes: pngOf(), extension: "png",
    purpose: "other"})).toEqual({ok: false, reason: "image-only"}) (+1 more)
```
-  why (commit): e9398c0a59 One kept answer for every paid reading in the app;
  unreadable files set aside

##  packages/intake-reader/tests/svg.test.ts

23. refuses a script, a handler and a link out, with the reason

```
old:
    expect(await reader({bytes: bad(inner), extension: "svg", purpose:
    "other"})).toEqual({ok: false, reason: "unreadable"})
new:
    expect(await reader({client: "demo", bytes: bad(inner), extension: "svg",
    purpose: "other"})).toEqual({ok: false, reason: "unreadable"})
```
-  why (commit): e9398c0a59 One kept answer for every paid reading in the app;
  unreadable files set aside

24. calls bytes that are not an SVG unreadable

```
old:
    expect(await reader({bytes: enc("not a drawing"), extension: "svg", purpose:
    "other"})).toEqual({ok: false, reason: "unreadable"})
new:
    expect(await reader({client: "demo", bytes: enc("not a drawing"), extension:
    "svg", purpose: "other"})).toEqual({ok: false, reason: "unreadable"})
```
-  why (commit): e9398c0a59 One kept answer for every paid reading in the app;
  unreadable files set aside

25. reads json, js, ts and css

```
old:
    expect(await reader({bytes: enc(src), extension: ext, purpose:
    "other"})).toEqual({ok: true, text: src, fields: []})
new:
    expect(await reader({client: "demo", bytes: enc(src), extension: ext,
    purpose: "other"})).toEqual({ok: true, text: src, fields: []})
```
-  why (commit): e9398c0a59 One kept answer for every paid reading in the app;
  unreadable files set aside

26. keeps the size cap on text

```
old:
    expect(await reader({bytes: enc("x".repeat(50)), extension: "js", purpose:
    "other"})).toEqual({ok: false, reason: "too-large"})
new:
    expect(await reader({client: "demo", bytes: enc("x".repeat(50)), extension:
    "js", purpose: "other"})).toEqual({ok: false, reason: "too-large"})
```
-  why (commit): e9398c0a59 One kept answer for every paid reading in the app;
  unreadable files set aside

##  packages/marketing/tests/marketing/floor-all-judge.test.ts

27. asks a judge with no sentence twice, then stops

```
old:
    expect(marketingVisualJudge({shuffle: (x) => [...x], now: () =>
    "2026-12-17T09:00:00.000Z", judge: async () => {calls += 1; return {text:
    silent, cost…
new:
    expect(marketingVisualJudge({shuffle: (x) => [...x], now: () =>
    "2026-12-17T09:00:00.000Z", judge: async () => {calls += 1; return {text:
    silent, cost…
```
-  why (commit): ff904c5c8f Join e70531064e

##  packages/marketing/tests/marketing/services/arabic-more.test.ts

28. tells the operator once what only they can supply

```
old:
    expect((l as any).items.filter((i: any) => i.kind ===
    "operator-advice")).toHaveLength(1)
new:
    expect(await advice()).toBe(1) (+1 more)
```
-  why (commit): 63b7310038 A later build or file that still fails is told as a
  new opening

##  packages/marketing/tests/marketing/services/intake-needs.test.ts

29. files an upload that passed the look, with its source

```
old:
    expect(r.ok && r.state.materials?.[0]).toMatchObject({need: "screens", name:
    "booking.png", source: "client-upload"})
new:
    expect(r.ok && r.state.materials?.[0],
    JSON.stringify(r)).toMatchObject({need: "screens", name: "booking.png",
    source: "client-upload"})
```
-  why (commit): 89ec32c0e2 One reading of a yes for consent lines too; reader's
  page cases

##  packages/marketing/tests/marketing/services/order-pictures.test.ts

30. files a screen with source, date, permission and what it shows

```
old:
    expect(fake.output.why).toMatch(/client's yes is needed/) (+1 more)
new:
    expect(open.output.why).toMatch(/answer is open/) (+1 more)
```
-  why (commit): c9f5fd5bfb Uploads and filed pictures pass the same door

31. covers names only with the client's yes

```
old:
    expect((await t.call({...up, file: ref, names})).output.why) .toMatch(/yes
    is needed/)
new:
    expect((await t.call({...up, file: ref, names})).output.why) .toMatch(/not
    said yes/)
```
-  why (commit): c9f5fd5bfb Uploads and filed pictures pass the same door

32. needs the yes and a listing the client gave

```
old:
    expect((await t.call(ask1)).output.why).toMatch(/yes is needed/)
new:
    expect((await t.call(ask1)).output.why).toMatch(/not said yes/)
```
-  why (commit): c9f5fd5bfb Uploads and filed pictures pass the same door

##  packages/marketing/tests/marketing/services/people-fuzz.test.ts

33. walks every method of the three services with arbitrary values

```
old:
    expect(methods.length).toBe(17)
new:
    expect(methods.length).toBe(18)
```
-  why (commit): 1be6379cda The fuzz walks the new billing method too

##  packages/marketing/tests/marketing/services/talk-held-shelves-d.test.ts

34. asks that seat once more, with the words, and is confirmed by the opener

```
old:
    expect((await answer(w.s, (await alarms(w.s))[0]!.subject)).ok) .toBe(true)
new:
    expect((await answer(w.s, (await alarms(w.s))[0]!.subject,
    LATER)).ok).toBe(true)
```
-  why (commit): 1ea123ea15 Support: one ask a slot; at the third silence the
  line, the row, the talk

35. is held with a new alarm when the seat again drafts nothing

```
old:
    expect(w.asked()).toHaveLength(3)
new:
    expect(w.asked()).toHaveLength(1)
```
-  why (commit): 1ea123ea15 Support: one ask a slot; at the third silence the
  line, the row, the talk

##  packages/marketing/tests/marketing/services/talk-loop.test.ts

36. goes up after three rounds, and both confirm the ruling

```
old:
    expect(no.ok).toBe(false)
new:
    expect((await answer(r, id, ruler, "It stands.")).ok).toBe(true)
```
-  why (commit): fb46f9c239 Tests made firm again: results asserted by value, no
  todo left

##  packages/marketing/tests/marketing/services/talk-own-words-d.test.ts

37. waits for the maker's own act where it does not stand

```
old:
    expect((await marketingIntakeAsked(no.store, at)).silent).toBe(true)
new:
    expect((await marketingIntakeAsked(no.store, {...at, work:
    1})).silent).toBe(true) (+1 more)
```
-  why (commit): 7ccbd5d74b Talk: a brief ruled not to stand waits for a change
  and a pass

##  packages/marketing/tests/marketing/services/talk-share-a.test.ts

38. goes up after three rounds and ends on both confirming

```
old:
    expect((await close(asker.host, id, false, "Still no.")).ok) .toBe(false)
new:
    expect((await call((await moveOf(r, id, ruler)).host, "consult_answer",
    {consult: id, answer: "It stands.", stands: true})).ok).toBe(true)
```
-  why (commit): fb46f9c239 Tests made firm again: results asserted by value, no
  todo left

39. still holds after a ruling a side has not confirmed

```
old:
    expect((await move(r, id, "copywriter", "talk_close", {talk: id, settled:
    false, words: "No."})).ok).toBe(false)
new:
    expect((await move(r, id, "copywriter", "talk_close", {talk: id, settled:
    false, words: "No."})).ok).toBe(true)
```
-  why (commit): bf8260b132 Merge commit 'a89b84f289' into claude/w-talks-k

##  packages/marketing/tests/marketing/services/talk-share-c.test.ts

40. goes up after three rounds, ends on the ruling

```
old:
    expect((await close(host, t.id, false)).ok).toBe(false)
new:
    expect((await answer(r, t.id, ruler, "It stands.")).ok).toBe(true)
```
-  why (commit): fb46f9c239 Tests made firm again: results asserted by value, no
  todo left

##  packages/marketing/tests/marketing/services/talk-share-s.test.ts

41. to management: the answer is the seat's draft, not the code's line

```
old:
    expect(spoken(t).map((u) => u.text)) .toEqual(["We have sent it again."])
new:
    expect(said).toMatch(/^We have sent it again\..*management/) (+1 more)
```
-  why (commit): de2da40026 Support: one record of the passed words, checked by
  hash at sending

42. asks a seat with no words three times, then holds

```
old:
    expect([asked, spoken(t), t.state]).toEqual([3, [], "open"]) (+1 more)
new:
    expect([asked, await rows()]).toEqual([1, []]) (+3 more)
```
-  why (commit): 1ea123ea15 Support: one ask a slot; at the third silence the
  line, the row, the talk

43. tells it once, and only after a matter is passed up

```
old:
    expect(await talks(y.r)).toHaveLength(0)
new:
    expect([await talks(y.r).then((l) => l.length), own!.asker !== own!.to])
    .toEqual([1, true])
```
-  why (commit): b9d2b12989 Support and intake watch: no seat passes its own
  words
