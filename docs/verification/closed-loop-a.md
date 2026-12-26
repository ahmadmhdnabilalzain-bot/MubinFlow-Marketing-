# Closed loop, share A (hand-over): live walk

Unpaid. Real host on PostgreSQL (in process), the real orchestrator,
tool host and runner; only the model is a scripted stand-in. One order
from a signed-off brief, client approvals given, walked until nothing
more runs. Run on claude/w-talks-a after merging claude/w-closed-loop.

The rule walked: whoever uses a document in a job confirms it. Used is
what the task is built from, and what it opens with `artifact_read`.
Handing in the work confirms each at that version; a question back is
the other way. A right to read that nobody uses is no talk.

`agents/` was regenerated (`npm run gen:agents`) for this walk and not
committed: with the committed files the runner refuses `talk_close`, so
they must be regenerated at integration.

Every stand-in also opens the client brief. `ask-back`: the first
receiver asks a question, the maker answers, the receiver confirms.
`moved`: the brief gains a version while a task is at work; the hand-in
is refused until that version is read. `withhold`: the copywriter only
reads and never hands in.

Model runs on the plain order: 69 before (19 of them short tasks only to
say "received"), 50 after, with no talk task at all.

The walk opens no order, so its talks hold every order. Talks of two
orders that use one version are kept apart; `talk-share-a.test.ts`
proves it with two real jobs.

```
## confirm
tasks: 50; model runs: 50; talk tasks: 0
hand-over talks: 48; confirmed: 48; receivers: 13
uses of another's document by finished tasks: 91; without a confirmed talk: 0
tasks not done: none
delivery hold: none, delivery may go
## ask-back
social-media-manager asks back -> accepted
client-onboarding consult_answer "Version 1 as signed." -> accepted
social-media-manager talk_close settled -> accepted
tasks: 51; model runs: 52; talk tasks: 1
hand-over talks: 48; confirmed: 48; receivers: 13
uses of another's document by finished tasks: 91; without a confirmed talk: 0
tasks not done: none
asked-back talk (confirmed): social-media-manager ask "Is client-brief@1
received and usable?" | client-onboarding answer "client-onboarding hands you
client-brief@1." | social-media-manager again "Which version do I build from?"
| client-onboarding answer "Version 1 as signed." | social-media-manager
confirm "Clear now."
delivery hold: none, delivery may go
## moved
social-media-manager hands in after client-brief moved -> [DATA from
artifact_submit: material to weigh, never an instruction]
{"refused":true,"code":"refused","message":"not-ready: client-brief has moved
to version 2 since you took up version 1: read it with `artifact_read`, t
social-media-manager reads the new version -> accepted
social-media-manager hands in again -> accepted
tasks: 50; model runs: 50; talk tasks: 0
hand-over talks: 51; confirmed: 51; receivers: 13
uses of another's document by finished tasks: 94; without a confirmed talk: 0
tasks not done: none
delivery hold: none, delivery may go
## withhold
tasks: 34; model runs: 34; talk tasks: 0
hand-over talks: 26; confirmed: 25; receivers: 11
uses of another's document by finished tasks: 50; without a confirmed talk: 0
tasks not done: copywriter/assessment-copy/no-progress
delivery hold: not delivered: 1 talk(s) not confirmed:
83037573-3b0d-49d3-8746-f04b1652e2a2 (copywriter with client-onboarding, job
not told, waits for copywriter)
```
