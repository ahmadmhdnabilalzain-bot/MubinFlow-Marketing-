# The client-side crisis desk and the approvals clock

Use when a public problem on a client's account needs several people
to agree a statement fast: a wrong post, a service failure that is
trending, a complaint that spreads. Not for the first-hour holding lines
([escalation talks](../../playbooks/escalation-talks.md)) or the four
parts of a bad-news message ([bad news](../../frameworks/bad-news-recovery.md)).
Those say what to say. This says who decides, in what order, by when.

Decision rule: one desk, one owner of the words, one clock. If two
people can approve different text, the statement will contradict
itself within the hour.

Map: roles from "The desk"; the clock from "Approvals clock"; the
script from "Run it"; choice from "Choosing".

## The desk

Five roles, one person each; a person may hold two in a small client.
- Owner of the words: the Account Manager drafts and sends.
- Fact keeper: the specialist closest to the matter (Community Manager,
  Performance Lead) gives times, counts and screenshots.
- Client approver: named in writing before any crisis, with a
  deputy. Only this person can say yes for the client.
- Adviser gate: the client's own legal or regulatory adviser, for any
  statement touching law, a regulator, a death, a child or injury. You
  give no legal view; the adviser confirms.
- Voice on the channel: the person who posts or replies; posts only
  text that carries the approver's yes and a timestamp.

## Approvals clock

Starting points [judgment]; the client's own rules win.
- 0 to 15 minutes: acknowledge internally, freeze scheduled posts and
  paid ads on the matter, open the log.
- 15 to 45 minutes: facts confirmed, draft one holding line (see
  the Community Manager pack's holding lines).
- By 60 minutes: approver's yes or a recorded decision to wait, with
  the time the next decision is due.
- Every 60 minutes after: a short update to the approver, even if
  nothing changed.
- Out of hours: the named deputy is messaged first, then the client's
  second contact; if neither answers in 30 minutes, the line stays
  the holding line and nothing new is posted [judgment].

## Rules

1. The approver's yes is a message with the exact words and a time. A
   yes given any other way is followed by the words in writing before posting.
   An urgent level 3 or 4 comment: app alert and email every 15 minutes,
   replies and next posts wait, no phone call.
2. A statement under adviser gate waits for the adviser; say so to the
   approver with the time it is waiting since.
3. One channel of record: the project tool or one thread; nothing
   decided in private chats stays undecided.
4. Preserve evidence before deleting anything: screenshots with time
   and handle (see [escalation talks](../../playbooks/escalation-talks.md),
   evidence section).
5. Stop paid promotion on a sensitive matter and say so; see
   [sensitive-season errors](../../playbooks/escalation-talks.md).
6. A correction is posted in the same place as the error.

## Run it

`node skills/account-manager/scripts/approval-clock.mjs` takes the time
the matter started and the log of approvals, and prints each overdue
step. It checks the clock; it decides nothing.

## Choosing

- Full desk: fits public harm, health or safety, a regulator, a very
  senior client; does not fit a single wrong caption (fix it and say
  so in the thread).
- Two-person desk (you and the approver): fits a small client and a
  factual error; does not fit anything under adviser gate.
- Wait and watch: fits a matter with under a handful of mentions and no
  press; does not fit a post that is spreading by the hour.
- Near alternative: the Managing Director takes it over; it fits
  agency liability, not the client's voice.

## Failure modes

- No named deputy: the desk waits for a person on leave. Fix: name
  the deputy in the onboarding sheet.
- A statement posted on a nod. Detect: no written yes.
- Updates stop at 60 minutes and the approver assumes nothing moved.
