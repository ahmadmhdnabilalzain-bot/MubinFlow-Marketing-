# A turn that lacks a point is sent back

A live walk of the Arabic gate's talk (channel `arabic-approve`) with
stand-in seats. No model was called and nothing was paid for. The engine,
the gate and the refusal are the real code.

The first reader refuses a line four times, so the talk goes up to the
creative director. The stand-in seat adds the points list to its task as a
real model door does (`marketingPointsNow`), so what is shown as asked and
sent back is what a model would be sent.

Two runs: in the first the ruling lacks its list of changes, then comes
whole and is filed. In the second it never comes whole: nothing of it is
filed, the talk stays open and one row says who left what out.

Note: a reply that is sent back is counted as silence, so the talk also
holds the engine's line "gave no words when asked" for it. The "left out"
row says what was in fact missing.

```
=== first reply lacks the list of changes, then whole ===
> creative-director asked (2037 characters; points list in it: true)
  replies WITHOUT the list of changes
> creative-director asked (2182 characters; points list in it: true)
  Sent back. A decision must say: every change to the piece, or why it has
      none.
  replies with the list of changes

The talk as filed:
  arabic-editor ask: [a] the wording is wrong | Change to: سجّل الدخول إلى
      حسابك.
  copywriter answer: I put that line right.
  arabic-editor again: [a] the wording is wrong | Change to: سجّل الدخول إلى
      حسابك.
  copywriter answer: I put that line right.
  arabic-editor again: [a] the wording is wrong | Change to: سجّل الدخول إلى
      حسابك.
  copywriter answer: I put that line right.
  arabic-editor again: [a] the wording is wrong | Change to: سجّل الدخول إلى
      حسابك.
  creative-director event: The manager is asked. 04ab7877ccbc7de0
  creative-director event: creative-director gave no words when asked
  creative-director ruling: Rewrite line one in plain words. [points:
      piece,why,facts,keep,done,sides,changes,decision,reason,each,falls]
  arabic-editor confirm: I have the ruling and leave it held. [points:
      piece,why,facts,keep,done,answers]
  copywriter confirm: I have the ruling and leave it held. [points:
      piece,why,facts,keep,done,answers]
state confirmed, stands false, ruler asked 2 time(s), text approved false

=== a manager that never gives the list ===
> creative-director asked (2037 characters; points list in it: true)
  replies WITHOUT the list of changes
> creative-director asked (2182 characters; points list in it: true)
  Sent back. A decision must say: every change to the piece, or why it has
      none.
  replies WITHOUT the list of changes
> creative-director asked (2248 characters; points list in it: true)
  Sent back. A decision must say: every change to the piece, or why it has
      none.
  replies WITHOUT the list of changes

The talk as filed:
  arabic-editor ask: [a] the wording is wrong | Change to: سجّل الدخول إلى
      حسابك.
  copywriter answer: I put that line right.
  arabic-editor again: [a] the wording is wrong | Change to: سجّل الدخول إلى
      حسابك.
  copywriter answer: I put that line right.
  arabic-editor again: [a] the wording is wrong | Change to: سجّل الدخول إلى
      حسابك.
  copywriter answer: I put that line right.
  arabic-editor again: [a] the wording is wrong | Change to: سجّل الدخول إلى
      حسابك.
  creative-director event: The manager is asked. 04ab7877ccbc7de0
  creative-director event: creative-director gave no words when asked
  creative-director event: creative-director gave no words when asked
  creative-director event: creative-director gave no words when asked
  creative-director event: creative-director left out: Sent back. A decision
      must say: every change to the piece, or why it has none.
  creative-director event: creative-director gave no confirmation.
state open, stands undefined, ruler asked 3 time(s), text approved false
```

## The manager's take-back (31 December, stand-in seats)

The real engine on a real talk, no model call: the manager first answers
with no points, is sent back with the reasons and answers again.

```text
asking 1: seat answers with no points
asking 2: seat answers with every point
managing-director [event]: managing-director was sent back: Sent back. A
    decision must say: the client, order, piece and version it is about.
    Sent back. A decision must say: wha...
managing-director [ruling] +points: It may go on.
managing-director [event]: the manager took the earlier decision back
quality-reviewer [confirm] +points: I have it.
generation-specialist [confirm] +points: I have it.
state: confirmed, askings of the take-back: 2
```

## A turn written by code (31 December, stand-in seat)

The real store wrapper on a real talk, no model call: code opens a talk,
the author's first answer lacks a point, is sent back and answers again.
The stand-in gives every point there is, so more keys than a question
needs are filed.

```text
asking 1 of copywriter: first asking
asking 2 of copywriter: sent back with 1 reasons
copywriter [ask]: Which offer leads?
points filed: piece, why, facts, keep, done, result, material, decided,
    open, made, choices, checked, doubts, undone, known, tried, missing,
    ways, waiting, answers, changes, seen, conditions, sides, decision,
    reason, each, falls, point, ground, harm, instead, happened, asked, way,
    stops, needs
piece, filled by code: client cafe, talk walk3 of channel consult
```

## The live host seat through the real door (31 December)

`packages/host-prod/tests/points-seat.test.ts`: a test host, the pointed
store, the real knowledge door and usage log; only the model command is
stood in. Order, then job and service on the usage line:

- no order: INT-intake-cafe,
  website, logo-and-identity, social-content
  and seo-geo, social-campaigns
- web1: C-0001-J001,
  website
- find1: C-0001-J002,
  seo-geo
