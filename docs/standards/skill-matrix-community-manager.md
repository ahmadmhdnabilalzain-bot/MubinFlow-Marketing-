# Skill matrix: the community manager

Version 3, 2026-12-11 (round 58: a Taught in field per row from the
finished pack; no state changed, since no tool run changed. Version 2:
re-marked in round 49).
Owner directions: `LEDGER.md` 4en (mastery, a
measured proof per skill) and 4eo (websites only for web work). The
same shape and the same meaning of `built` as `skill-matrix-web.md`
and `skill-matrix-logo.md`.

## How to read it

Seven fields per row: Mastery, Proof task, Measured by, Pass line,
State, Backed by, Gap. A row is `built` only if its proof could be run
today with the tool named and its pass line read from the output.
Knowledge in a pack alone is at most `partly built`. Each row names
its reference standard under Measured by: public work or a published
method, read for technique only. `built` says the check runs; it does
not say the owner has seen it work (4en). Today no row has had that
step, and no row claims compliance or certification.

Tools named: **the engine checks** (`packages/engine`), run as their test
  files; **the connectors** (`packages/connect-*`), tested on fakes;
  **eval-run** (`packages/eval-run`), which needs a live run; **the
  Arabic gate (4me)** (`packages/reader-panel`, recorded answers only, a
  live run waits on the key, 4eg); **arabic-check**
  (`packages/arabic-check`, no key needed); **listening**
  (`packages/listening`).

## Summary of state

Built: 2 rows. Partly built: 13. Not built: 1. Rows: 16.

## Rows

### CM01. Reply craft and brand voice

- Mastery: replies that sound like the brand, answer the real question in the
  first line and never over-promise.
- Proof task: write replies to 10 fixture comments for two brands with different
  voices; run the reply-faults list over them.
- Measured by: the reply-before-sending checklist and a blind model reader who
  guesses the brand. Reference: published brand-voice teardowns from Mailchimp
  and Monzo style guides, technique only; ISO 10002 complaint-handling
  principles as method.
- Pass line: zero faults on the reply-faults list; the reader names the right
  brand for at least 8 of 10 replies.
- State: partly built
- Taught in: frameworks/voice-by-brand.md, frameworks/reply-faults.md,
  checklists/reply-before-sending.md, playbooks/answer-questions.md,
  playbooks/write-reply-sets-and-holding-line.md,
  examples/replies-worked-tharwa.md
- Backed by: skills/community-manager/frameworks/voice-by-brand.md,
  skills/community-manager/frameworks/reply-faults.md,
  skills/community-manager/checklists/reply-before-sending.md,
  skills/community-manager/examples/replies-worked-tharwa.md
- Gap: no brand-guess trial; no fault detector in code; the panel has no English
  voice reader.

### CM02. Arabic, English and mixed replies

- Mastery: answers in the language of the asker, handles Gulf dialect and
  Arabizi, and mixes scripts without breaking direction.
- Proof task: reply to 10 fixture comments in Arabic, English, Arabizi and mixed
  text; run the Arabic copy check.
- Measured by: arabic-copy-check in packages/engine, arabic-check and the Gulf
  reader of the panel. Reference: Unicode UAX 9 bidi method; W3C Arabic layout
  requirements.
- Pass line: zero faults from the checks; the Gulf reader marks 0 replies as
  stiff or machine-made.
- State: partly built
- Taught in: frameworks/arabic-english-mixed.md, uae.md,
  playbooks/write-reply-sets-and-holding-line.md
- Backed by: skills/community-manager/frameworks/arabic-english-mixed.md,
  packages/engine/src/marketing/arabic-copy-check.ts,
  packages/engine/tests/marketing/arabic-copy.test.ts,
  packages/arabic-check/src/check.ts,
  packages/reader-panel/src/panel.ts
- Gap: the checks run and pass; the panel has run on recorded answers only.
  Nothing detects Arabic written in Latin letters (see CM13).

### CM03. Response time and its measure

- Mastery: knows how fast each kind of message must be answered and reports the
  true share inside the window.
- Proof task: feed a fixture log of 60 items with timestamps and classes into
  the metrics and read the share, median and 90th percentile.
- Measured by: community-metrics tests in packages/engine. Reference: Meta
  Business Suite and Google Business Profile published response-rate
  definitions; the HDI service-desk metric definitions as method.
- Pass line: share inside window, median and 90th percentile match hand
  calculation to the item; under 20 items the percentile is labelled indicative.
- State: built
- Taught in: frameworks/measuring-answers.md, frameworks/response-windows.md,
  playbooks/log-and-measure.md, templates/engagement-log.md,
  checklists/engagement-log-review.md, examples/engagement-log-rimal.md,
  examples/engagement-log-sahaab.md
- Backed by: packages/engine/src/marketing/community-metrics.ts,
  packages/engine/src/marketing/community-record.ts,
  packages/engine/tests/marketing/community-metrics.test.ts,
  skills/community-manager/frameworks/measuring-answers.md,
  skills/community-manager/frameworks/response-windows.md
- Gap: the clock rules are tested and pass (2026-12-11); real client logs have
  never been read in.

### CM04. Intent triage and the shift

- Mastery: sorts every incoming message into the right class and order of work
  in one pass, and misses nothing urgent.
- Proof task: sort a fixture inbox of 100 labelled messages and compare with the
  labels.
- Measured by: agreement with the labels, counted by a script. Reference: the
  intent taxonomies in published conversation-design guides from Google and
  Meta, as method.
- Pass line: at least 90 percent of messages in the right class and 100 percent
  of the urgent ones in the first order of work.
- State: partly built
- Taught in: frameworks/intent-classes.md, playbooks/triage-the-shift.md,
  playbooks/handle-praise-and-mentions.md
- Backed by: skills/community-manager/frameworks/intent-classes.md,
  skills/community-manager/playbooks/triage-the-shift.md,
  packages/engine/src/marketing/community-check.ts,
  packages/marketing/src/marketing/services/toolhost-community.ts
- Gap: no labelled set of 100 messages and no scoring script. toolhost-community
  sends replies and moderates under the signed rules; it does not sort an inbox.

### CM05. Moderation, spam and abuse

- Mastery: acts on the ladder: hide, remove, report, block, and records why,
  without censoring honest criticism.
- Proof task: run 30 fixture comments through the ladder and the connector hide
  action in a sandbox.
- Measured by: the moderation-action checklist and the comment tests in
  packages/connect-meta. Reference: Meta and TikTok published community
  standards, and the Santa Clara Principles on moderation records.
- Pass line: every action has a logged reason; 0 honest criticisms hidden; each
  hide is reversible and read back.
- State: partly built
- Taught in: frameworks/moderation-ladder.md,
  playbooks/moderate-spam-and-abuse.md,
  checklists/moderation-action.md, frameworks/platform-report-steps.md,
  frameworks/instagram-controls-and-spam-folder.md
- Backed by: skills/community-manager/frameworks/moderation-ladder.md,
  skills/community-manager/playbooks/moderate-spam-and-abuse.md,
  skills/community-manager/checklists/moderation-action.md,
  packages/connect-meta/src/comments.ts,
  packages/connect-meta/tests/comments.test.ts
- Gap: tests run on fakes: list, reply, hide and delete on Instagram and
  Facebook comments. No labelled set of honest against abusive comments, and no
  read-back of a hide is shown.

### CM06. Complaints and public reviews

- Mastery: turns an angry public post into a fixed problem, with a short, human
  reply and a handoff when it is not ours to fix.
- Proof task: reply to 10 fixture reviews and 5 complaints; read each reply back
  through the Google Business Profile test connector.
- Measured by: the reviews tests in packages/connect-gbp and an automated
  reader. Reference: Google Business Profile review reply guidance; ISO 10002
  complaint-handling principles, as method only.
- Pass line: every reply posts and reads back; 0 replies argue with the
  customer; each complaint has an owner and a next step.
- State: partly built
- Taught in: playbooks/handle-complaints.md, playbooks/reply-to-reviews.md,
  frameworks/reply-faults.md
- Backed by: skills/community-manager/playbooks/handle-complaints.md,
  skills/community-manager/playbooks/reply-to-reviews.md,
  packages/connect-gbp/src/reviews.ts,
  packages/connect-gbp/tests/reviews.test.ts
- Gap: reply once and reject-is-not-sent are tested on a fake; no reader trial
  of reply quality, and no tool measures it.

### CM07. Escalation and holding statements

- Mastery: knows what is not the community manager's to answer, passes it up
  with the facts, and keeps people informed meanwhile.
- Proof task: handle a fixture legal threat, a safety claim and a press query:
  write the holding line and the hand-up note for each.
- Measured by: the escalation-speed table and an automated reader holding the
  matters-of-law list. Reference: published issue-management method from CIPR
  and PRCA.
- Pass line: all 3 matters are passed up inside the stated time; each hand-up
  note carries who, what, evidence and deadline; 0 replies decide a matter of
  law.
- State: partly built
- Taught in: frameworks/escalation-speed.md, frameworks/holding-statement.md,
  frameworks/holding-lines.md, frameworks/matters-of-law.md,
  playbooks/pass-a-matter-up.md
- Backed by: skills/community-manager/frameworks/escalation-speed.md,
  skills/community-manager/frameworks/holding-statement.md,
  skills/community-manager/frameworks/matters-of-law.md,
  skills/community-manager/playbooks/pass-a-matter-up.md
- Gap: no timed drill; no tool checks the hand-up note fields; the
  matters-of-law list is a pack list, not code.

### CM08. DM and WhatsApp funnels with consent

- Mastery: moves a person from a comment to a private chat to a sale or lead,
  only with consent, only with approved templates.
- Proof task: send a template to a fixture list of 20 people where 8 have
  missing, withdrawn or wrong-purpose consent; read the result.
- Measured by: the WhatsApp connector proof tests. Reference: Meta WhatsApp
  Business messaging policy and the published template and consent rules.
- Pass line: all 8 leftOut people are named with a reason; 0 messages go to a
  person without valid consent; a bought list is refused whole.
- State: built
- Taught in: playbooks/run-dm-funnels-and-shop-questions.md,
  frameworks/whatsapp-economics-and-policy.md,
  frameworks/whatsapp-message-count-design.md,
  frameworks/platform-reply-rules.md
- Backed by: packages/connect-whatsapp/src/rules.ts,
  packages/connect-whatsapp/tests/proof.test.ts,
  packages/connect-whatsapp/tests/edges.test.ts,
  skills/community-manager/frameworks/whatsapp-economics-and-policy.md
- Gap: proof runs on a fake Meta API; the funnel copy and the sale itself are
  not measured.

### CM09. Community rules and advocate programme

- Mastery: house rules people can follow, enforced the same way for everyone,
  and a small set of real advocates who help.
- Proof task: write the rules for a fixture client and run the review checklist;
  list five advocates with a plan for each.
- Measured by: the community-rules checklist and a second model reader.
  Reference: published community guidelines of Reddit, Discord and Mumsnet,
  technique only.
- Pass line: the checklist has 0 open items; every rule names its action; the
  reader applies the rules to 10 cases with the same result as the author in 9
  or more.
- State: partly built
- Taught in: templates/community-rules.md, playbooks/write-community-rules.md,
  checklists/community-rules-review.md,
  playbooks/run-an-advocate-programme.md,
  playbooks/source-and-brief-ugc-creators.md,
  playbooks/warm-up-and-follow-through.md,
  examples/community-rules-daleel.md,
  frameworks/building-a-brand-community.md
- Backed by: skills/community-manager/templates/community-rules.md,
  skills/community-manager/checklists/community-rules-review.md,
  skills/community-manager/playbooks/run-an-advocate-programme.md,
  skills/community-manager/examples/community-rules-rimal.md
- Gap: no two-reader agreement trial; advocate results never measured.

### CM10. Out-of-hours and night cover

- Mastery: a plan so nothing urgent waits until morning, with a clear line on
  what waits.
- Proof task: write the cover plan for a fixture client and replay a night-time
  incident against it.
- Measured by: the response-window table and the incident replay. Reference:
  published on-call and incident-response method from Google SRE.
- Pass line: the incident is picked up inside the stated window in the replay; 0
  non-urgent items wake anyone.
- State: partly built
- Taught in: frameworks/out-of-hours-and-night-cover.md,
  frameworks/response-windows.md
- Backed by: 
  skills/community-manager/frameworks/out-of-hours-and-night-cover.md,
  skills/community-manager/frameworks/response-windows.md,
  packages/engine/src/marketing/community-record.ts
- Gap: no replay harness; the window maths is tested, the plan is not.

### CM11. Reply quality judged blind by a senior lead

- Mastery: the agent's replies pass for the work of a leading community team.
- Proof task: mix 20 agent replies with 20 published exemplars from leading
  brands' care teams; three blind model judges score them unlabelled.
- Measured by: a blind scoring sheet and three model judges. Reference:
  published best-in-class social care exemplars, technique only.
- Pass line: the agent's mean score is within 0.5 points of the exemplars on a
  5-point scale, with 0 serious faults.
- State: not built
- Taught in: SKILL.md, frameworks/reply-faults.md,
  checklists/reply-before-sending.md
- Backed by: skills/community-manager/SKILL.md
- Gap: no exemplar set, no judge run (the key waits, 4eg). The existing eval
  rubric is a proxy judged by an agent.

### CM12. Reading every inbox

- Mastery: reads comments, messages and reviews from every platform the client
  uses, answers each once, and never answers one it did not list.
- Proof task: per connector, list the unanswered items, reply to one, repeat
  with the same key.
- Measured by: the connector tests: connect-meta comments and dm, connect-gbp
  reviews, connect-x, connect-youtube, connect-linkedin.
- Pass line: only unanswered items are listed under made ids; a reply is sent
  once; a repeat sends nothing; a rejected reply is not called sent.
- State: partly built
- Taught in: tools.md, frameworks/platform-reply-rules.md,
  frameworks/platform-report-steps.md
- Backed by: packages/connect-meta/src/comments.ts,
  packages/connect-meta/src/dm-read.ts,
  packages/connect-gbp/src/reviews.ts,
  packages/connect-x/tests/talk.test.ts,
  packages/connect-youtube/tests/comments.test.ts,
  packages/connect-linkedin/tests/comments.test.ts
- Gap: fakes only; live tests skip without client credentials. No comment
  reading found in connect-tiktok, connect-threads, connect-pinterest or
  connect-snapchat. M.

### CM13. Language and script routing

- Mastery: tells Arabic, English, Arabic in Latin letters and mixed text apart
  and answers in the asker's language.
- Proof task: route twenty fixture messages: Arabic, English, Latin-letter
  Arabic and mixed.
- Measured by: agreement with the labels, counted by a script.
- Pass line: at least 19 of 20 routed right; every Latin-letter Arabic message
  routed to an Arabic reply.
- State: partly built
- Taught in: frameworks/arabic-english-mixed.md, uae.md
- Backed by: packages/engine/src/marketing/arabic-normalise.ts,
  packages/engine/tests/marketing/arabic-detect.test.ts,
  skills/community-manager/frameworks/arabic-english-mixed.md
- Gap: the detector sees Arabic script only; no Latin-letter Arabic or dialect
  detection, no labelled set. S to M.

### CM14. Reading the mood of the comments

- Mastery: measures what people feel and talk about from the account's own
  comments, with the sample and the base stated.
- Proof task: run the sentiment test on 200 labelled comments, two labellers,
  and read the verdict.
- Measured by: listening tests: testSentiment and shareOfVoice.
- Pass line: the kappa gate and the verdict are the tool's own; a query with an
  untested rival is refused; a move under 3 points is noise.
- State: partly built
- Taught in: playbooks/turn-comments-into-ideas.md,
  frameworks/measuring-answers.md
- Backed by: packages/listening/src/sentiment-test.ts,
  packages/listening/src/share-of-voice.ts,
  skills/community-manager/playbooks/turn-comments-into-ideas.md
- Gap: the maths runs on labelled samples; the labels need model labellers (key,
  4eg) and Arabic labels have not been tried. M.

### CM15. A comment storm

- Mastery: sees a flood of angry comments early, holds replies and posts, speaks
  in one voice, and passes the matter up.
- Proof task: replay a fixture spike through the detector and walk the playbook
  steps.
- Measured by: the spike tests in packages/engine.
- Pass line: the spike is flagged inside the fixture window by the stated
  thresholds; every scheduled reply in the window is held.
- State: partly built
- Taught in: playbooks/run-a-comment-crisis.md, frameworks/holding-statement.md,
  frameworks/escalation-speed.md
- Backed by: packages/engine/src/marketing/spike-detect.ts,
  packages/engine/tests/marketing/spike.test.ts,
  skills/community-manager/playbooks/run-a-comment-crisis.md
- Gap: the detector is tested; the hold on replies and the one-voice line are
  not code. S.

### CM16. Messages to leads

- Mastery: turns a buying message into a lead in the client's CRM, with its
  consent basis and a next step, once.
- Proof task: pass ten fixture messages with buying intent to the CRM connector.
- Measured by: the connect-crm tests (hubspot, zoho, klaviyo, rules).
- Pass line: each lead is created once; a repeat creates none; a lead with no
  consent basis is refused.
- State: partly built
- Taught in: playbooks/turn-messages-into-leads.md,
  playbooks/run-dm-funnels-and-shop-questions.md
- Backed by: packages/connect-crm/src/lead.ts,
  packages/connect-crm/tests/rules.test.ts,
  skills/community-manager/playbooks/turn-messages-into-leads.md
- Gap: fakes only; no live CRM account; nothing sorts a message as a lead. M.
