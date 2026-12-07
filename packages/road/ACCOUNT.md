# The road of one client

## Sign-up

The client proved an e-mail, accepted the terms by version and holds an
account.

- client: rimal-cafe-da86f2
- terms: placeholder-0

## Set-up

Business, content choice, the two sums, the platforms and the silence rule
were saved through the set-up service.

- client: rimal-cafe-da86f2

## Link x

The client signed in with x; the token is sealed in the database, and the host
wrote the platform's capability rows.

- client: rimal-cafe-da86f2
- rows: 21

## Link tiktok

The client signed in with tiktok; the token is sealed in the database, and the
host wrote the platform's capability rows.

- client: rimal-cafe-da86f2
- rows: 21

## Open the client

The operator set the cost table, and the host opened the client: its switch
and a copy of the operator's tables.

- client: rimal-cafe-da86f2
- already: false

## Study

38 agent runs, each a unit of the queue, made the brief, the dossier, nine
assessments, the recommendation (reviewed) and the win plan.

- waiting: ["client-approve client-brief v1","release access-checklist
  v1","client-approve agency-recommendation v1"]
- units: [{"state":"done","n":38}]

## Tier chosen

The client approved the recommendation with the standard tier; the budget was
rewritten from it.

- budgets: {"contentCreating":"392.27","boostingAndOthers":"200.00"}

## Order and payment

The client chose the standard tier (an order of priced lines, VAT its own
line) and paid on the hosted page; the provider's call-back went through the
queue once and an invoice was numbered.

- order: rimal-cafe-da86f2-2026-12
- grossFils: 58443
- invoice: INV-operator-own-2026-00001

## The plan and the calendar

37 decisions of the owner over 6 rounds; the plan is in force at level 1 and
the month's calendar is released.

- decisions: ["release-document client-brief v1","approve-document
  arabic-brand-sheet v1","approve-document brand-guidelines
  v1","approve-document marketing-strategy v1","release-document
  arabic-brand-sheet v1","release-document brand-guidelines
  v1","release-document marketing-strategy v1","plan community-rules
  v1","release-document onboarding-pack v1","approve-document copy-deliverable
  v1","approve-document copy-deliverable v1","approve-document copy-deliverable
  v1","approve-document copy-deliverable v1","approve-document copy-deliverable
  v1","approve-document copy-deliverable v1","approve-document copy-deliverable
  v1","approve-document design-deliverable v1","approve-document
  design-deliverable v1","approve-document design-deliverable
  v1","approve-document design-deliverable v1","approve-document
  video-deliverable v1","approve-document video-deliverable
  v1","approve-document video-deliverable v1","release-document copy-deliverable
  v1","release-document copy-deliverable v1","release-document copy-deliverable
  v1","release-document copy-deliverable v1","release-document copy-deliverable
  v1","release-document copy-deliverable v1","release-document copy-deliverable
  v1","release-document design-deliverable v1","release-document
  design-deliverable v1","release-document design-deliverable
  v1","release-document design-deliverable v1","release-document
  video-deliverable v1","release-document video-deliverable
  v1","release-document video-deliverable v1"]

## The piece chain

Creative direction starts by itself; the seven pieces' briefs, copy, plans,
cuts, grades and sounds were made by the agents through the queue; 3 films
were rendered (final, by the film's maker through media_render) and cited by
hash; 4 designs and 3 films were released. Nothing is left for the walk to do.

**Does not fit:** the tools and the Store (release_request names a post that
must already be stored, and no service or tool stores one: only the worker and
`changes` replace posts), so the agents' pieces never become posts or actions;
the road enters those

- documents:
  {"access-checklist:released":1,"agency-recommendation:released":1,"arabic-bran
  d-sheet:released":1,"assessment-arabic:signed-off":1,"assessment-conversion:si
  gned-off":1,"assessment-copy:signed-off":1,"assessment-design:signed-off":1,"a
  ssessment-lifecycle:signed-off":1,"assessment-paid:signed-off":1,"assessment-s
  earch:signed-off":1,"assessment-social:signed-off":1,"assessment-website:signe
  d-off":1,"brand-guidelines:released":1,"budget-allocation:released":1,"client-
  brief:released":1,"community-rules:released":1,"competitor-watch:signed-off":1
  ,"composite-pass:draft":3,"content-calendar:released":1,"content-pillars:signe
  d-off":1,"copy-deliverable:released":7,"creative-brief:draft":7,"creative-dire
  ction:released":1,"design-deliverable:released":4,"engagement-log:draft":1,"ge
  neration-plan:signed-off":4,"grade-pass:draft":3,"marketing-strategy:released"
  :1,"measurement-plan:signed-off":2,"onboarding-pack:released":1,"performance-d
  ashboard:signed-off":1,"production-plan:signed-off":4,"project-plan:signed-off
  ":1,"research-dossier:signed-off":1,"roadmap-90d:signed-off":1,"rough-cut:sign
  ed-off":3,"sound-pass:draft":3,"status-report:draft":1,"task-log:draft":1,"tre
  nd-watch:signed-off":1,"video-brief:signed-off":3,"video-deliverable:released"
  :3,"win-plan:signed-off":1}
- pieces: 3
- mediaJobs: 3
- posts: 0
- actions: 0

## Media

A picture (a 4:5 still of a composition) and a film (its final render) were
made on the studio; nothing was bought. The still came out a PNG and was
written as the JPEG of Instagram's feed profile by the finishing package's
picture export, and passed that profile's checker.

- picture: rimal-cafe-da86f2/media/842bdc40708e4dd218901df1.jpg
- film: rimal-cafe-da86f2/media/55a3698c30150dd9864652b1.mp4

## Meta on

The operator turned Meta on (a second host over the same database); the
client's Instagram was linked with the operator's app, the way in that needs
no return address.

- client: rimal-cafe-da86f2

## A picture is not finished

Two designs were exported through film_finish. One has no production plan
(only a generated or video piece gets one) and the export needs one signed:
refused. The other has a plan, a queued unit ran, and the engine refused it:
the plan names no ratio.

**Does not fit:** the rules (production-plan is started only for a generated
or video piece; export-picture needs a signed production plan, so a picture
that is not generated cannot be exported or made a post) and the scripted plan
(a video plan, with no ratios); no tool stores the request sheet, so the road
stored it

- plain: rim-202612-001
- generated: rim-202612-005
- why: not-ready: the signed production plan names no ratio the picture is
  designed for

## A film is not finished

The film editor asked for the rough cut to be conformed and was refused: the
film is made of generated assets the quality reviewer has not accepted.

**Does not fit:** the generation (media_make needs a provider key, none is
stored, so no asset is made or accepted) and the finishing tool (conform waits
for them); no tool stores the timeline it works from, either

- answer: not-ready: assets not yet accepted: steam-plate, pour-plate,
  cup-plate, steam-motion, pour-motion, cup-motion, music-bed, voice-line

## Pieces wait for the client

Four pieces (an Instagram picture, a TikTok film, two posts on X) wait in the
client's queue, each shown with the hash of its payload.

**Does not fit:** the piece chain (gap: nothing starts creative-direction), so
no agent's release_request stored these posts; the road entered the post and
the held action the call would have stored

- pieces: ["instagram image","tiktok short-video","x text","x text"]
- limited: 1

## The client answers

The owner released two pieces (each action is now allowed by that person,
naming the release), sent one back with a comment (its post is now
changes-requested and its action cancelled with the comment) and left one
unanswered.

- released: 2
- returned: changes-requested
- silent: held

## Published at the hours

The due-action unit published the Instagram picture and the TikTok film once
each, through the connectors' own ledgers; asked again, it sent nothing more.

- instagram: 18001
- tiktok: 7312345678901234567

## Silence

The piece nobody answered was released by the client's own rule (48 hours, in
the setting) and published once; the client's screen says it went out because
no answer came.

**Does not fit:** the licence read (a client who has sent none is "unsure",
which a person must release): the road states the operator's verdict
"not-regulated" on the profile

- action: done
- post: public
- allowedBy:
  {"by":"silence-rule","setting":"silenceApprovesAfterHours","hours":48}

## Silence refused

A piece of a client whose licence is unsure, and an action that spends money,
were left unanswered past the client's hours: neither was released by the
rule, and nothing was sent.

- sent: 0

## Thirty days

The service ticked a day at a time from 2026-12-11; each day's reading was a
unit of the queue; a picture a day was released by the client and published by
the worker through Meta. TikTok and X give totals, so a day of theirs is the
difference of two readings, marked as derived.

- readings: {"instagram":{"read":32},"tiktok":{"read":32},"x":{"read":32}}
- published: 13

## Judged and alarmed

Each Instagram post was read at 1, 24, 72 hours and 7 days; the ninth, whose
reach was 30 against a median of 100, was judged behind and raised an alarm
once; the week of low reach raised one more.

- verdicts: {"too-few-to-judge":6,"as-expected":3,"ahead":4,"behind":1}
- alarms: {"post-behind":1,"week-behind":1}

## Alarms answered

The account manager answered the alarm about a post the day it was raised; the
week's alarm nobody answered went up to the operations manager, once, who
answered it.

- answeredByAccountManager:
  ["post-behind/00000000-0000-4000-8000-000000c0001d"]
- sentUp: 1
- stillOpen: 1

## Learning note

The analyst had the note of week 51 written from the 72-hour judgements of its
posts; every finding names its posts.

- findings: ["hook \"new today at\" worse (early-sign, 2 posts)","hook
  \"question for you\" better (early-sign, 3 posts)"]

## The next calendar

In January the calendar for the new month was held because it ignored the
signed note of week 51; the agent cited the note in the header's own field,
with the week and what changed because of it, and the calendar was kept.

- held: 1
- cited: {"week":"2026-W51","applied":true,"line":"more questions to the
  audience, as the note found they did better"}

## The month is invoiced

The January order was paid and numbered; the year of the invoice follows its
date.

- invoices: ["INV-operator-own-2026-00001","INV-operator-own-2027-00001"]
