# Playbook: usability tests, interviews and exit surveys

Verified: 2026-12-14 (method file; no vendor page governs it; the Choosing
and traps sections added today are the agency's own judgment.)

Trigger: the funnel shows where people leave and the cause is unknown;
a new page or prototype needs checking before launch; or a hypothesis
needs evidence beyond analytics. Output: a research note with
findings, severity and hypotheses, graded B
([user research](user-research.md) holds the method choice and the
evidence grade). Effort: 2 to 4 days for a round.

No recruiting. No step in this playbook waits for a person: no panel,
no customer list, no incentive, no host, no scheduled call
(`LEDGER.md` 4cx, 4er). The default method is the blind task-visitor
round. Real visitors enter only as data the client already holds.

The CRO specialist owns research on pages and flows. Blind task
visitors (`task-visitor`) do the tasks; the agent writes the plan, the
script lines, the analysis and the note. Findings are model runs,
never quoted as what people said (`docs/standards/
automated-review.md`).

## What a senior does and refuses

- Tests tasks, not opinions: "find the price and book", not "do you
  like this page?".
- Runs small rounds of five to six visitors per audience group and per
  language, then fixes and runs again; one big round finds the same
  problems twice [S74][S75].
- Refuses to recruit anyone, to lead the visitor, or to report a count
  of five as a percentage.
- Refuses to quote a model run as what people said.
- Marks a finding "lead" when only one source shows it.

## Plan

1. Question and decision: what will change if the answer is X?
2. Audience groups: for example first-time patients, women 24 to 45,
   Arabic-first readers, 50-plus owners. One round per group and per
   language; write each group as a short visitor brief of need,
   device and prior knowledge, matched to the research goal [S103].
3. Method: the blind task-visitor round, on a phone-sized screen
   first. Exit survey on the live page for real visitors' reasons.
   Existing call notes, chat logs and reviews for motives and
   objections.
4. Tasks: three to five, each with a start page, a goal sentence in
   a visitor's words and a success rule ("books or reaches WhatsApp
   with the right topic").
5. Isolation: each run is a clean session. It gets only the page and
   the task sentence: no brief, no code, no earlier run, no names of
   page items. Give no hint and read no transcript to the next run.
6. Second source, chosen now: name the analytics step, the recordings
   or the call notes the client already holds that will confirm or
   contradict each expected finding.
7. Privacy: a task-visitor round records no person. Recordings and
   notes of real visitors the client already holds carry the consent
   and masking already in place; use them only inside that consent
   ([replay and privacy](../frameworks/session-replay-and-privacy.md);
   [compliance pack](../../compliance/SKILL.md)). No payment card or
   health data in anything circulated.
8. Language: Arabic runs use script lines that passed the gulf-reader's
   attested-usage check (`../../gulf-reader/frameworks/attested-usage.md`),
   written in Arabic, not translated on the fly. No host is used.
9. Success line for a round: as in the blind task visitors check
   (`docs/standards/automated-review.md`): 4 of 5 complete the task and
   no step stalls the same way more than once in 5.

## Running a round

1. One task sentence per run, read as given. No warm-up, no
   welcome, no follow-up question from a host.
2. Record for each run: time, steps, where it stalled (step, element,
   what it said it expected, as in think-aloud practice [S102]).
3. After the task, the only question asked is the same fixed one for
   every run: "What nearly stopped you?" (an open question
   [S112]). Never "why" before the behaviour has happened.
4. Run on a throttled mobile connection for the first screen, then
   on desktop; staging or live link, never a design file only.
5. Keep every run's record. Do not tidy a run out because it failed.

## Existing call notes, chats and reviews (motives and objections)

No new contact. Read what the client already holds: call notes, chat
logs, enquiry forms, reviews. Pull what prompted the search, what was
compared, what was feared, what decided it. Read 10 to 15 for a theme
and stop when new ones add nothing [judgment]. Quote the source row,
never a person's name, and write "none held" if the client has none;
do not ask for new calls.

## Exit and post-action surveys

A one-question exit prompt on pricing or checkout ("What stopped you
today?" with five options and "other"), and a post-booking question
("What nearly stopped you?"). Real visitors answer on the page, so no
recruiting. Rules in [survey design](../frameworks/survey-design.md):
one question, shown once, not on arrival, not covering the action;
Arabic and English; 50 answers before a theme counts [judgment].
The consent already on the site applies; add nothing that asks for
contact details.

## Analysis and the note

1. Log every stall with the task, time and what the run said.
2. Tag by theme: findability, understanding, trust, effort, error,
   price, language.
3. Rate severity: 1 cosmetic, 2 slows, 3 stops a task, 4 stops
   most runs [judgment]. Rank by severity, then by how many runs.
4. Keep counts as counts: "4 of 6 runs failed to find the price".
5. Grade: model-run evidence is a lead until a second source agrees
   (analytics, recordings or notes the client holds); two sources
   make it a finding ([user research](user-research.md)).
6. Write the note: question, method, visitor groups (no names),
   findings with run counts, severity, second source, hypotheses with
   ICE scores, limits. Send to the performance-lead; feed the backlog
   ([backlog](hypotheses-and-backlog.md)).

Residual risk line, copied into every note: "Model runs miss real
emotion, hesitation and the reasons a person leaves for an hour and
returns. The runs show where a task breaks, not how people felt. The
second source and the live exit survey carry that gap."

## Rounds inside a participant cap [S33012]

Numbered check when a client or budget fixes the total number of
participants:

1. Qualitative study: test 5 per round, not the whole cap at once;
   more people through the same round add little [S33012].
2. Split the cap into rounds of 5, with a fix between each. A cap of 15
   is three rounds of 5, not one of 15. Leftover under 5: add it to
   the last round.
3. Different audiences that behave differently each get their own
   group: 3 to 4 per group when the experience overlaps, close to 5
   when it does not (patients and doctors) [S33012].
4. A study meant to give numbers needs at least 20; card sorting at
   least 15 per user group; eyetracking heatmaps 39 [S33012]. Under
   these a cap is a pilot: say so.
5. No recruiting by this agent: the cap counts task-visitor runs the
   client's authorised user arranges, or existing notes.

Worked case: cap of 12, two groups (first-time buyers and returning
buyers, Arabic-first). Three each per group for the first round
(6 runs), fix the top problem, 6 runs again. The 12 are never one
round of 12, and no rate is quoted from 12.

## Choosing

- A flow with an unknown drop step: moderated test with five people of the
  target segment, think-aloud, one task each.
- Quick check of a prototype: unmoderated with a task and a success
  measure; do not read it as a rate.
- Motives and objections: interviews about the last purchase, not future
  intent.
- Arabic flow: sessions in Arabic by a native moderator; a translated
  script from English misses wording problems.
- Under five people available: run what you have, label it a pilot.

## More traps

- Leading the participant to the answer.
- Debriefing before everyone has finished and merging notes early.
- Treating one participant's quote as a finding.

## Failure modes

- Leading ("Do you see the green button?"). Catch: the task sentence
  names no page item.
- A run that sees the brief or an earlier run. Catch: clean session
  each time, only page and task.
- Treating a model run as a person's voice. Catch: "run" in every
  count; no quote marks around run output.
- Treating a quote as a trend. Catch: counts beside every theme.
- Testing the staging page on a laptop only. Catch: phone-sized
  screen and a throttled connection first.
- Recordings shared with names. Catch: remove personal data before
  circulation.

## Worked example (fictional)

Tharwa Advisory's corporate tax page. Question: why do visitors read
and not enquire? Audience groups: owners of small firms, English and
Arabic. Six blind task-visitor runs per language, clean sessions. Task:
"find out whether you need to register and how to ask for help".
Finding: 4 of 6 English and 3 of 6 Arabic runs did not find the
free-call route below the fold; 3 of 6 Arabic runs stalled at the form
heading and expected a plainer request. Second source: the client's
existing page recordings show the same scroll stop, and 9 of 12
existing call notes open with "how much". Hypotheses (grade B, two
sources): move the WhatsApp route up; shorten the form. Residual risk
line included. The agent sends the note; the client releases changes
(LEDGER 4a).
