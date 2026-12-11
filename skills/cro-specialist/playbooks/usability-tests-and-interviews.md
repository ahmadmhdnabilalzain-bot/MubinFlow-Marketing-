# Playbook: usability tests, interviews and exit surveys

Trigger: the funnel shows where people leave and the cause is unknown;
a new page or prototype needs checking before launch; or a hypothesis
needs evidence beyond analytics. Output: a research note with
findings, severity and hypotheses, graded B
([user research](user-research.md) holds the method choice and the
evidence grade). Effort: 2 to 4 days for a round of five.

The CRO specialist owns research on pages and flows. Blind task
visitors (`task-visitor`) do the tasks; the agent writes the plan, the
script, the screener, the analysis and the note. Findings are model
runs, never quoted as what people said (`docs/standards/
automated-review.md`).

## What a senior does and refuses

- Tests tasks, not opinions: "find the price and book", not "do you
  like this page?".
- Runs small rounds of five to six people per audience group, then
  fixes and tests again; one big round finds the same problems twice
  [S74][S75].
- Refuses to recruit colleagues, to lead the participant, or to
  report a count of five as a percentage.
- Marks a finding "lead" when only one source shows it.

## Plan

1. Question and decision: what will change if the answer is X?
2. Audience groups: for example first-time patients, women 24 to 45,
   Arabic-first readers, 50-plus owners. One round per group.
3. Method: moderated think-aloud on a phone is the default for
   pages [S102]; unmoderated remote when budget is tight; interviews
   for motives and objections.
4. Tasks: three to five, each with a start page, a goal sentence in
   the person's words and a success rule ("books or reaches WhatsApp
   with the right topic").
5. Screener: five to seven questions that check the audience,
   recent behaviour and device, and exclude staff and agency people
   [S103]. Ask about behaviour, not whether they like a thing.
6. Recruiting route in the UAE: the client's customer list or
   WhatsApp contacts with consent, a panel or agency, community
   groups, ads to a lookalike audience. The agent never messages
   anyone; contacting the client's own customers is the client's
   choice, and the client approves wording;
   consent as in the data-protection file of the compliance pack
   ([compliance pack](../../compliance/SKILL.md)).
7. Incentive: a voucher or a fee set by the client; stated up front;
   never conditional on a good answer.
8. Consent and privacy: say what is recorded, who sees it, how long
   it is kept; no payment card or health data in recordings; a
   participant may stop at any time
   ([replay and privacy](../frameworks/session-replay-and-privacy.md)).
9. Language: run the Arabic round with an Arabic-speaking host and script lines
   that passed the gulf-reader's attested-usage check
   (`../../gulf-reader/frameworks/attested-usage.md`); do not translate the
   script on the fly.

## Session script (moderated, 30 to 45 minutes)

1. Welcome and consent (3 minutes): purpose, "we test the page, not
   you", recording, right to stop.
2. Warm-up (5): "Tell me about the last time you looked for a
   clinic / technician / coffee online." Open questions first
   [S112].
3. Tasks (20): read each task aloud; ask the person to think aloud
   [S102]; the host stays silent; if stuck for a minute, ask "what are
   you looking for?"; never name the button.
4. Follow-up (7): "What almost stopped you? What did you expect to
   happen? What would you tell a friend?" Ask why only after the
   behaviour has happened.
5. Close (2): thanks, incentive, who to ask.

Rules for the host: ask neutral prompts ("what are you thinking?");
do not defend the design; do not give hints; keep to the script;
take timestamps for stuck points and quotes.

## Interviews (motives and objections)

A 20 to 30 minute call per person with customers, lost leads and
people who did not buy. Questions: what prompted the search, what
else they compared, what they feared, what decided it, what they
would change. Use open questions and the funnel technique: start
broad, then narrow into the detail [judgment]. Read 10 to 15 for a theme;
stop when new calls add nothing.

## Exit and post-action surveys

A one-question exit prompt on pricing or checkout ("What stopped you
today?" with five options and "other"), and a post-booking question
("What nearly stopped you?"). Rules in
[survey design](../frameworks/survey-design.md): one question, shown
once, not on arrival, not covering the action; Arabic and English;
50 answers before a theme counts [judgment]. Consent first.

## Analysis and the note

1. Log every stuck point with the task, time and quote.
2. Tag by theme: findability, understanding, trust, effort, error,
   price, language.
3. Rate severity: 1 cosmetic, 2 slows, 3 stops a task, 4 stops
   most people [judgment]. Rank by severity, then by how many people.
4. Keep counts as counts: "4 of 6 failed to find the price".
5. Triangulate with analytics and recordings; a finding needs two
   sources, otherwise it is a lead ([user research](user-research.md)).
6. Write the note: question, method, people (roles, no names),
   findings with quotes, severity, hypotheses with ICE scores,
   limits. Send to the performance-lead; feed the backlog
   ([backlog](hypotheses-and-backlog.md)).

## Failure modes

- Leading ("Do you see the green button?"). Catch: the host script
  has no names of page items.
- Wrong people. Catch: the screener's exclusion list.
- Treating a quote as a trend. Catch: counts beside every theme.
- Testing the staging page on a laptop only. Catch: run on a real
  mid-range phone, live or staging link.
- Recordings shared with names. Catch: remove personal data before
  circulation.

## Worked example (fictional)

Tharwa Advisory's corporate tax page. Question: why do visitors read
and not enquire? Audience: owners of small firms in Dubai, half Arabic
first. Six interviews and five phone tests per language, run by a
person at the client. Task: "find out whether you need to register and
how to ask for help". Finding: 4 of 5 English and 3 of 5 Arabic
participants did not find the free-call route below the fold; 3 of 5
Arabic participants called the form "official" and delayed. Hypotheses
(grade B): move the WhatsApp route up; shorten the form. The agent
sends the note; the client releases changes (LEDGER 4a).
