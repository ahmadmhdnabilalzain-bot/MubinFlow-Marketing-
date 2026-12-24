# Playbook: write the community rules

> Part of the ads management service (LEDGER 4uo), not content creation.

## Trigger

A new client, a quarterly review, a level 3 or 4 incident, or a change
in channels, languages or staffing. Output: `community-rules`, which the
Account Manager signs off and the Arabic Editor reviews; the client's
approver approves it and releases it.

## Inputs

`brand-guidelines`, `arabic-brand-sheet`, `marketing-strategy`, a dated
FAQ and price list, the client's service hours and holiday days, named
contacts and phone numbers, last quarter's `engagement-log`.

## Steps

1. Ask the client contact, in writing in the app, for the ten top questions
   and the five complaints that hurt most. Done when each has an
   approved answer pattern, not a fixed text for complaints.
2. Choose the setting with the client: they handle replies, or the
   agents reply inside the rules. No default; until chosen, no reply is
   sent. Done when the choice is recorded.
3. Set voice in four lines
   ([voice by brand](../frameworks/voice-by-brand.md)); have the Arabic
   Editor read the Arabic. Done when confirmed.
4. Fill the response table from
   [intent classes](../frameworks/intent-classes.md): class, handler,
   window, pattern. Our first reply is
   15 minutes at any hour; longer windows, from
   [response windows](../frameworks/response-windows.md), are for the
   client's own people alone, within what they can staff. Done when each class
   has all four.
5. Write moderation rules and keyword lists in Arabic, English and
   transliterated forms; set the platform filters; give the review
   date. Done when filters are on and each rule has a number.
6. Write escalation levels with a named person, an alert route (app and
   e-mail) and a deadline each; send one test alert. Done when it was
   answered.
7. Write the machine boundaries: each reply class it may send alone with
   limits, owner and end date; what it never does; how an automated
   reply says a person follows; who may stop it and how that is logged.
   Done when every class has an end date at the next review.
7a. Cover. Which hours count: count the hours of the contact list (who
   can be reached to decide a case), not the reception's or another
   team's, against 168 (`node scripts/rates.mjs cover`). A regulated
   or fraud event never waits for a duty start: app alert and e-mail to the
   named person inside 15 minutes, a holding line in the window; the
   client's own person takes the case at their duty start. For a part-time
   budget of the client's own people design the
   staffed band, an on-call route and a weekend check, and write one
   headline figure:
   [contact hours](../frameworks/contact-hours-matrix-and-cover-gap.md),
   [cover budget](../frameworks/cover-budget-and-honest-figure.md).
   Done when the off-hours events
   are a whole number and the gap is stated in hours.
8. Run the [rules review](../checklists/community-rules-review.md), fix
   and send to the Account Manager. Done when the checklist passes.
9. After the release, brief the Social Media Manager so posts carry
   their own FAQ lines and pinned comments.

## Routing a mixed batch

A new client with no history sends a batch: route each comment R
(reply alone inside a standing release), S (client's release first) or
C (client decides); method and a ten-comment table in
[intent classes](../frameworks/intent-classes.md). In the rules draft:
1. List the R classes (dated-FAQ fact question, praise, place or hours
   from a supplied fact) so the client can release them; until then
   they run as drafts and stay in the table.
2. Fraud or scam accusation: hide and report by the written rule, tell
   the client the same hour, no argument.
3. Unanswered-message complaint: a holding reply naming a person and a
   time, then the care route.
4. A customer's own phone or order detail posted publicly: hide by
   rule, ask for it in private.
5. Arabic: the automated check and the Arabic gate (4me); write the
   residual risk in the rules and raise it in writing. Nothing waits
   for a named reader.

## Decision points

- A client that wants everything answered by machine: show the classes
  the rules forbid it for (complaints, health, money, law); offer a
  wider class list only as the evidence builds.
- A regulated sector: the client releases every public reply; write
  the rules so replies are drafts.
- A client whose own people have no night cover: state their shorter
  hours for fixes; our 15-minute replies run at any hour.
- A class the client will not approve: leave it out and route it to the
  client, never guess.

## Hand-in check

Did the hour count use the contact list, not another team's hours? Is
the off-hours figure a whole number of events? Does a regulated or fraud
event have an alert route inside 15 minutes at any hour? Is the gap
stated in hours, and the headline one figure? Is nothing in the rules
promising cover that has not been priced?

## Quality gate

Review checklist passes; escalation call answered; machine limits
dated; the Arabic Editor's review recorded.

## Failure modes

- Rules written for the ideal week and not the staffing.
- No end date on a standing class.
- Copying another client's rules.

## Effort

One day to set up; half a day per quarterly review.

## Advanced method: the rules test

Before the Account Manager signs, run the rules against 30 real past
items: for each, can a drafter find the class, handler, window and
pattern in under a minute? Items with no match are the missing rows;
items with two matches are the conflicts. Rules that pass 28 of 30 are
signed; the rest are fixed first.

## Traps

- A default setting (client or agents) never chosen.
- Keyword lists with no Arabic spellings.
- Windows the client cannot staff.
- Moderation rules without numbers, so "by rule" cannot be cited.
- Phone numbers copied from a previous client.

## Choosing

- A client who wants to handle replies: record it and classify and log
  only. Not send.
- A small client: eight classes, short windows kept. Not the full
  table.
- A regulated client: health, law and money routes first. Not
  moderation lists first.
- A new channel: add its out-of-hours line and class limits before it
  opens.
