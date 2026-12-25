# Exam floors after the five services

Questions are counted by their headings. "Main" is commit 918e661a94.
The new questions are in `exam-floors.patch`, beside this file.

## Floors restored, with new questions

| Exam (agent) | Floor on main | Floor before | Floor now | New |
|---|---|---|---|---|
| d17 (managing director) | 27 | 23 | 27 | 13 |
| f2 (business kit) | 30 | 25 | 30 | 17 |
| j3 (business kit) | 30 | 10 | 30 | 27 |
| m7 (business kit) | 30 | 28 | 30 | 5 |
| m7 (graphic designer) | 30 | 27 | 30 | 8 |
| j4 (community) | 30 | none | 30 | 31 |
| j9 (creative director) | 30 | 25 | 30 | 18 |
| h6 (film producer) | 30 | 12 | 30 | 30 |
| g5 (costing) | 30 | none | 30 | 19 |
| m14 (conversion) | 30 | none | 40 | 40 |

208 new questions. Each key names its page. Where the old page is gone,
the new question examines the nearest skill the agent still has.

| Exam | Old subject | New subject |
|---|---|---|
| d17 | procurement, contracts | the same pages |
| f2 | kit print items | paper, imposition, finishes, colour |
| j3 | sector documents | type, images, templates |
| m7 kit | e-invoice | preflight, digital card, guidelines |
| m7 designer | store pictures, sign permits | composition, fonts |
| j4 | owned communities | moderation, response times, cover, law |
| j9 | outdoor, email, cinema, events | ideas, web, dynamic ads |
| h6 | shoot budget, crew, permits | versions, takes, rights, voice |
| g5 | shoot and talent costs | ad spend, quotes, licences |
| m14 | research, test tools, consent | the one check before approval |

m14: main's pages for choosing a research method, the test platform,
consent and test branches, prototype tests and UAE benchmarks left with
their packs of work, so those subjects are gone.

## CRO exam files

The agent now has one job: check each page before the client approves a
website. 16 exam files (322 questions) had left. 67 of them named only
pages the agent still has. Each was read against its page: 35 are back,
word for word, in their old files; 32 stay out. Main had no test on
these files; `tools/landed-cro-kept.test.mjs` now holds each floor.

| File (.md) | On main | Back (floor) |
|---|---|---|
| d16-questions | 16 | 2 |
| d38-questions | 35 | 10 |
| d38-questions-2 | 35 | 13 |
| d62-questions | 20 | 2 |
| d62-questions-2 | 23 | 1 |
| questions-bar | 21 | 7 |

### Of the 67, the 32 that stay out

| Question | Reason |
|---|---|
| d16 Q8, Q9 | page rewritten: research is by task-visitor runs |
| d16 Q13 | page rewritten: multi-step now from 8 fields, not 6 |
| d16 Q14 | page rewritten: no test ranking on it now |
| d16 Q15 | repeat of m14 Q18 |
| d38 Q18 | page rewritten: 24 by 24 size no longer stated |
| d38 Q31 | repeat of m14 Q37 |
| d38 Q42 | repeat of m14 Q38 |
| d38 Q48 | page rewritten: no drop-in-conversion check |
| d38 Q60 | page rewritten: 24 by 24 size no longer stated |
| d38 Q67 | repeat of d38 Q45, which is back |
| d38 Q73 | page rewritten: no order of evidence now |
| d38 Q74 | page rewritten: a finding no longer needs a date |
| d38 Q85 | repeat of d38 Q51, which is back |
| d38 Q86 | repeat of m14 Q38 |
| d38 Q92, Q93, Q94 | page rewritten: tools left the page |
| d62 Q8 | repeat of m14 Q16 |
| d62 Q10 | outside the job: traffic figures |
| d62 Q25 | outside the job: advert Quality Score |
| d62 Q32 | page rewritten: the sweep figures left |
| d85 Q1, Q2, Q3, Q8, Q9 | page rewritten: tools left the page |
| bar Q6 | page rewritten: 24 by 24 size no longer stated |
| bar Q9 | repeat of m14 Q21 |
| bar Q15 | page rewritten: review now runs the Arabic gate |
| bar Q16 | page rewritten: no reader count now |
| bar Q17 | outside the job: conversion log after launch |

Three are "outside the job" although their words are still on the page.

### Files with nothing kept

| File (.md) | Count | Reason |
|---|---|---|
| d38-questions-3 | 24 | 7 judged above; rest analytics, research |
| d85-questions | 9 | tool set-up; those tools left |
| f5-questions | 19 | research panels, test engineering |
| f5-questions-2 | 21 | research panels, test engineering |
| j8-questions | 20 | test statistics |
| j8-questions-2 | 20 | test statistics, test programme |
| questions-growthbook-f6 | 10 | a test tool |
| questions-tools | 18 | test and recording tools |
| questions-tools-2 | 18 | test and recording tools |
| senior-website-questions | 13 | tests on live sites, demo funnel |

In the six files that are back, the questions not listed above asked
about pages that left the agent.

## Gemini unit d27

`evals/gemini/d27-questions.md` is gone: 13 questions, which is all the
file held on main. They examined speech transcription and film making
and editing with Gemini (pages `audio-models.md`, `omni-prompting.md`,
`omni-edit-extend.md`, `omni-faults.md`). Those pages left the pack:
Gemini now writes a note on a finished film and makes no film.

## Gone with their packs

g6 and m2 examined the email specialist, whose pack is gone.

## Kept as they were

g7 lowered only a count of sources and l8 only a count of map lines.
Neither is an exam floor.
