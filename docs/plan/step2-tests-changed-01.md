# Step 2: changed assertions, part 1 of 9

Compared: main 030b8e90ab with c4ca9bc561. Old and new show the
first assertion that left and the first that came.

##  apps/web/tests/audit-standin.test.ts

1. %s

```
old:
    expect(await chatAct(ports, who, {kind: "confirm", client: C, service, text:
    "Confirmed"} as never)).toMatchObject({ok: true})
new:
    expect(await chatAct(ports, who, {kind: "confirm", client: C, service, text:
    "Confirmed", shown} as never)).toMatchObject({ok: true})
```
-  why (commit): ff904c5c8 Join e70531064e

##  apps/web/tests/chat.test.ts

2. cannot be confirmed or handed over while the reviewer says no

```
old:
    expect(await act(ports, who, {kind: "confirm", client: C, text:
    "Confirmed"})).toMatchObject({ok: false, code: "not-ready"})
new:
    expect(await act(ports, who, {kind: "confirm", ...shownNone, client: C,
    text: "Confirmed"})).toMatchObject({ok: false, code: "not-ready"})
```
-  why (commit): 0a65b5d9a The walk over every reader; web fixtures declare what
  they show

3. hands over a chat the reviewer passed and the client confirmed

```
old:
    expect((await act(ports, who, {kind: "confirm", client: C, text:
    "Confirmed"})).ok) .toBe(true)
new:
    expect((await act(ports, who, {kind: "confirm", ...shownNone, client: C,
    text: "Confirmed"})).ok) .toBe(true)
```
-  why (commit): 0a65b5d9a The walk over every reader; web fixtures declare what
  they show

##  apps/web/tests/e2e/client.test.ts

4. sends a piece back with a comment, and the operator sees it

```
old:
    expect(await main(p)).toContain("Sent back, with the maker")
new:
    expect(await main(p)).toContain("Sent back, with our team") (+1 more)
```
-  why (commit): b7b07b886 A piece no maker takes up reads as with our team

##  apps/web/tests/search-chat.test.ts

5. a client who says yes, signs and hands over gets an order

```
old:
    expect((await act({kind: "confirm", client: "c9", service:
    "search-optimisation", text: "Confirmed"})).ok).toBe(true)
new:
    expect((await act({kind: "confirm", ...shownNone, client: "c9", service:
    "search-optimisation", text: "Confirmed"})).ok).toBe(true)
```
-  why (commit): 0a65b5d9a The walk over every reader; web fixtures declare what
  they show

##  packages/arabic-gate/tests/talk-limits.test.ts

6. keeps the working limits and the calls of one text

```
old:
    expect(max).toEqual({total: 37, editor: 6, second: 5, writer: 4, ruler: 9,
    receipts: 18, rewrites: 4})
new:
    expect(await most(false)).toEqual({total: 42, editor: 5, second: 5, writer:
    4, ruler: 13, receipts: 18, rewrites: 4}) (+1 more)
```
-  why (commit): f1b06d8b8 Join claude/w-closed-loop 9d519d5dcd

##  packages/arabic-gate/tests/talk-ruling.test.ts

7. lets it go on, read by the other reader, with a record that passes

```
old:
    expect(r.approved).toBe(true) (+3 more)
new:
    expect(r.approved).toBe(false) (+3 more)
```
-  why (commit): f7c47d09d Arabic gate: a "stands" lifts no reader's fault; new
  wording frees it

8. asks a lifted reader again once the writer changes it

```
old:
    expect(r.approved).toBe(true) (+1 more)
new:
    expect((await run(again)).approved).toBe(false) (+1 more)
```
-  why (commit): f7c47d09d Arabic gate: a "stands" lifts no reader's fault; new
  wording frees it

##  packages/host-prod/tests/ads-cap-door.test.ts

9. is alarmed by the order's number, answered and confirmed

```
old:
    expect(r.pass(3)).rejects.toThrow("asked 3 times") (+2 more)
new:
    expect(r.pass(3)).rejects.toThrow("service down:") (+4 more)
```
-  why (commit): 44aff483e Click-cap talk: a silent seat is asked again at the
  talk's wake times

##  packages/host-prod/tests/build-record.test.ts

10. is told to the operator once

```
old:
    expect(told).toEqual([{to: {kind: "operator"}, kind: "to-read", refersTo:
    ["build-differs", "c-0001-j001"]}])
new:
    expect([...seen]).toEqual(["match:demo:C-0001-J001:the headline",
    "match:demo:C-0001-J001:the headline-o1"]) (+1 more)
```
-  why (commit): 63b731003 A later build or file that still fails is told as a
  new opening

##  packages/host-prod/tests/review-today-locks.test.ts

11. waits to open the order

```
old:
    expect(r.early).toBe("{}")
new:
    expect(r.early).toBe(STANDS)
```
-  why (commit): 5669dfa2d A second website order is held and told, not passed
  as started

12. waits to mark it delivered

```
old:
    expect(r.early).toBe("{}")
new:
    expect(r.early).toBe(STANDS)
```
-  why (commit): 5669dfa2d A second website order is held and told, not passed
  as started

##  packages/host-prod/tests/runner.test.ts

13. sends reminders, pushes, holds the quiet hours, and no repeats

```
old:
    expect(sched(stepsA)).toEqual(["scheduler", "paid", "jobs", "tool-wait",
    "lessons-export", "site-bar", "delivery", "mail-outbox", "commerce-release",
    …
new:
    expect(sched(stepsA)).toEqual(["scheduler", "paid", "jobs", "tool-wait",
    "lessons-export", "site-bar", "delivery", "mail-outbox", "commerce-release",
    …
```
-  why (commit): e559482b6 A chat reply waits for its checker: no send past an
  open talk

##  packages/host-prod/tests/talk-silent-seat.test.ts

14. is asked afresh each turn, then the task stops

```
old:
    expect(await consults(h)).toEqual([["blocked", "no-progress"]])
new:
    expect(await consults(h)).toEqual([["blocked", "consult"]]) (+3 more)
```
-  why (commit): f85aa9349 NOT FOR JOINING yet: a silent talk never leaves a
  dead task

15. buys no run again after a crash that follows its record

```
old:
    expect(await consults(h)).toEqual([["blocked", "no-progress"]])
new:
    expect(await consults(h)).toEqual([["blocked", "consult"]])
```
-  why (commit): f85aa9349 NOT FOR JOINING yet: a silent talk never leaves a
  dead task

16. closes no talk on a spent run taken again

```
old:
    expect(await consults(h)).toEqual([["blocked", "no-progress"]])
new:
    expect(await consults(h)).toEqual([["blocked", "consult"]])
```
-  why (commit): f85aa9349 NOT FOR JOINING yet: a silent talk never leaves a
  dead task

##  packages/intake-reader/tests/read.test.ts

17. reads plain text and refuses what is not text

```
old:
    expect(await reader({bytes: new TextEncoder().encode("a,b\n1,2"), extension:
    "csv", purpose: "other"})).toMatchObject({ok: true, text: "a,b\n1,2"}) (+3
    more)
new:
    expect(await reader({client: "demo", bytes: new
    TextEncoder().encode("a,b\n1,2"), extension: "csv", purpose:
    "other"})).toMatchObject({ok: true, text:… (+3 more)
```
-  why (commit): e9398c0a5 One kept answer for every paid reading in the app;
  unreadable files set aside

18. sees the picture in a Word file that has no text

```
old:
    expect(await reader({bytes: docxPicture(), extension: "docx", purpose:
    "other"})).toMatchObject({ok: true, text: "Seen in Word"})
new:
    expect(await reader({client: "demo", bytes: docxPicture(), extension:
    "docx", purpose: "other"})).toMatchObject({ok: true, text: "Seen in Word"})
```
-  why (commit): e9398c0a5 One kept answer for every paid reading in the app;
  unreadable files set aside

19. says image-only with no model, and when the model fails

```
old:
    expect(await a.reader({bytes: pngOf(), extension: "png", purpose:
    "other"})).toEqual({ok: false, reason: "image-only"}) (+2 more)
new:
    expect(await a.reader({client: "demo", bytes: pngOf(), extension: "png",
    purpose: "other"})).toEqual({ok: false, reason: "image-only"}) (+2 more)
```
-  why (commit): e9398c0a5 One kept answer for every paid reading in the app;
  unreadable files set aside

20. stops on time and on size

```
old:
    expect(await a.reader({bytes: pngOf(), extension: "png", purpose:
    "other"})).toEqual({ok: false, reason: "image-only"}) (+1 more)
new:
    expect(await a.reader({client: "demo", bytes: pngOf(), extension: "png",
    purpose: "other"})).toEqual({ok: false, reason: "image-only"}) (+1 more)
```
-  why (commit): e9398c0a5 One kept answer for every paid reading in the app;
  unreadable files set aside

##  packages/intake-reader/tests/svg.test.ts

21. refuses a script, a handler and a link out, with the reason

```
old:
    expect(await reader({bytes: bad(inner), extension: "svg", purpose:
    "other"})).toEqual({ok: false, reason: "unreadable"})
new:
    expect(await reader({client: "demo", bytes: bad(inner), extension: "svg",
    purpose: "other"})).toEqual({ok: false, reason: "unreadable"})
```
-  why (commit): e9398c0a5 One kept answer for every paid reading in the app;
  unreadable files set aside
