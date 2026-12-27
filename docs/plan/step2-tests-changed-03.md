# Step 2: changed assertions, part 3 of 9

Compared: main 030b8e90ab with 7504760691. Old and new show the
first assertion that left and the first that came.

##  packages/marketing/tests/marketing/services/talk-share-s.test.ts (continued)

44. the seat above asked again answers again

```
old:
    expect((await answer(x.r, t.id, t.to, "Yes.")).ok).toBe(true)
new:
    expect((await answer(x.r, t.id, t.to, "Yes.\nArabic: نعم.")).ok).toBe(true)
```
-  why (commit): de2da4002 Support: one record of the passed words, checked by
  hash at sending

##  packages/marketing/tests/marketing/services/talk-stands.test.ts

45. on a document is met by its next version, filed in the walk

```
old:
    expect(owed.map((c) => c.id)).toContain(id)
new:
    expect(owed!.map((c) => c.id)).toContain(id)
```
-  why (commit): 77c3ef6f6 Keep the earlier call shape of the intake asking

##  packages/marketing/tests/marketing/services/talk-unclosed.test.ts

46. is given three turns, told once by name, and stays held

```
old:
    expect(told[0]!.refersTo).toContain('${t.asker}-with-${t.to}')
new:
    expect([told[0]!.owner, told[0]!.figures]).toEqual(["account-manager",
    expect.stringContaining('${t.asker} with ${t.to}')])
```
-  why (commit): 73f200984 Talk: a silent seat is told to the account manager

##  packages/marketing/tests/marketing/support-answer.test.ts

47. leaves the entry open when the drafter fails, and retries

```
old:
    expect(bad.failed).toBe(1)
new:
    expect(bad.deferred).toBe(1) (+1 more)
```
-  why (commit): 43d419a58 Support: every failed or empty draft is one ask on
  the one clock

##  packages/media-gen/tests/lock.test.ts

48. refuses a reading with no pictures and a name for a model

```
old:
    expect(readLock({model: "m", limits, session: session(undefined) as never},
    {...look, pictures: []})) .rejects.toThrow(/pictures/)
new:
    expect(readLock({client: "demo", model: "m", limits, session:
    session(undefined) as never}, {...look, pictures: []}))
    .rejects.toThrow(/pictures/)
```
-  why (commit): e9398c0a5 One kept answer for every paid reading in the app;
  unreadable files set aside

##  packages/media-gen/tests/paid-asks.test.ts

49. lists every door that sends, each under the limit

```
old:
    expect(text(file), file).toContain(how.startsWith("limited") ? "limited(" :
    "elevenSend(")
new:
    expect(text(file), file).toContain(how.startsWith("limited") ? "limited(" :
    how.startsWith("paidCall") ? "paidCall(" : "elevenSend(")
```
-  why (commit): ff904c5c8 Join e70531064e

##  packages/media-gen/tests/paid-jobs.test.ts

50. lets go of a job that ended with an error

```
old:
    expect((await runFalOp(ctx(q.http, jobs), op()) as any).ok).toBe(true) (+1
    more)
new:
    expect(bad.seen.filter((r) => r.method === "POST")).toHaveLength(2) (+2
    more)
```
-  why (commit): 6e3968be2 Paid calls: one table says what each failure does, on
  every road

##  packages/reader-panel/tests/blind.test.ts

51. offers pictures through view_picture only when given

```
old:
    expect(v.images.length).toBe(1) (+1 more)
new:
    expect(shown).toEqual([1, 0])
```
-  why (commit): bab26fb9e Tests: three checks assert outside the callback that
  swallowed them

##  packages/worker-service/tests/ads-cap-talk.test.ts

52. %s: once a pass, 3 in all, then held with its alarm

```
old:
    expect(w.asks).toHaveLength(3)
new:
    expect(w.asks).toHaveLength(4) (+2 more)
```
-  why (commit): 44aff483e Click-cap talk: a silent seat is asked again at the
  talk's wake times

53. is opened anew by the answer to its alarm, and shown

```
old:
    expect(w.asks).toHaveLength(3)
new:
    expect(w.asks).toHaveLength(5)
```
-  why (commit): 44aff483e Click-cap talk: a silent seat is asked again at the
  talk's wake times

##  packages/worker-service/tests/ads-crisis.test.ts

54. retries a pause that failed, and says so

```
old:
    expect(mail.some((m) => m.en.includes("could not pause"))).toBe(true)
new:
    expect(mail.some((m) => m.en.includes("could not pause"))).toBe(false) (+1
    more)
```
-  why (commit): 6700274e1 Ads: a stopped campaign's row follows its state
  whoever stopped it; a failed pause is told to the team alone

##  packages/worker-service/tests/ads-mend.test.ts

55. is said to the client and the team, never silent

```
old:
    expect((await r.msgs()).map((m) => m.en).join(" ")) .toContain("could not
    pause")
new:
    expect((await r.msgs()).map((m) => m.en).join(" ")) .not.toContain("could
    not pause")
```
-  why (commit): d4a82df24 Merge remote-tracking branch
  'origin/claude/w-closed-loop' into claude/w-talks-i2

##  packages/worker-service/tests/ads-switch.test.ts

56. says so, files it, and still stops the other

```
old:
    expect(said).toContain("could not pause")
new:
    expect(said).not.toContain("could not pause")
```
-  why (commit): 6700274e1 Ads: a stopped campaign's row follows its state
  whoever stopped it; a failed pause is told to the team alone

##  packages/worker-service/tests/film-rehearsal.test.ts

57. stops and names it without %s

```
old:
    expect(q!.reasons.join(" ")).toContain(part)
new:
    expect(piece.reasons!.join(" ")).toContain(part) (+1 more)
```
-  why (commit): b26a4aa00 The social order's send road judges the films it
  sends; held film tests read the film's row

##  packages/worker-service/tests/round2-posts.test.ts

58. becomes a post at its slot, held for the client

```
old:
    expect(post).toMatchObject({platform: "instagram", kind: "short-video",
    dueAt: "2026-12-28T15:30:00.000Z", words: "Fresh today.\n\nطازج اليوم."})
new:
    expect(post).toMatchObject({platform: "instagram", // a film names its
    frame-rate class, or no platform takes it kind: "short-video", rateClass:
    "film… (+1 more)
```
-  why (commit): ff904c5c8 Join e70531064e

##  packages/worker-service/tests/support-answer.test.ts

59. a tick answers an open entry and records the job state

```
old:
    expect(m.ok && m.records.some((x) => x.record.reason === "support-reply" &&
    x.record.to === "owner@placeholder.example")) .toBe(true)
new:
    expect(await sent()).toBe(false) (+3 more)
```
-  why (commit): b9d2b1298 Support and intake watch: no seat passes its own
  words

60. reads the JSON object out of the answer

```
old:
    expect(readDraft('{"en":"","ar":"x","settled":true}')).toBeNull()
new:
    expect(readDraft('{"en":"","ar":"x","settled":true}')) .toEqual({ok: true,
    en: "", ar: "x", settled: true})
```
-  why (commit): 3daec3956 Test: empty words are read as an answer, counted as
  one

##  packages/worker-service/tests/talk-held-search-d.test.ts

61. is asked again after the answer and confirmed

```
old:
    expect(await w.alarms()).toHaveLength(1)
new:
    expect((await w.alarms()).map((a) => a.subject)) .toEqual(['talk ${(await
    w.talk()).id}'])
```
-  why (commit): 899358df1 NOT FOR JOINING yet: one row that opens, on the other
  app channels

62. is held again with a second alarm when still silent

```
old:
    expect(await w.alarms()).toHaveLength(2)
new:
    expect((await w.alarms()).map((x) =>
    x.owner).sort()).toEqual(["account-manager", "account-manager"])
```
-  why (commit): fea9a2609 NOT FOR JOINING yet: the held search test counts the
  Operations alarm

##  tests/journeys/front-walk.test.ts

63. takes a comment on a post and sends it back; a member cannot answer
  (English)

```
old:
    expect(text).toContain("Sent back, with the maker")
new:
    expect(text).toContain("Sent back, with our team") (+1 more)
```
-  why (commit): b7b07b886 A piece no maker takes up reads as with our team

##  tools/adjust-check.test.mjs

64. a pass hands on the reviewer\'s own words

```
old:
    assert.deepEqual(got, ['approved', 'The headline reads well.', 'I made the
    headline larger.'])
new:
    assert.deepEqual(got.slice(0, 3), ['approved', 'The headline reads well.',
    'I made the headline larger.']) (+1 more)
```
-  why (commit): 973097599 Build review: the code hands over the build and keeps
  its hash
