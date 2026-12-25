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

## CRO exam files that stay gone

The agent now has one job: check each page before the client approves a
website. "Held" counts questions that named only pages the agent still
has. Several of those pages were rewritten for the new job. The new m14
exam asks at least one question on every page the agent has.

| File (.md) | Count | Held | Reason |
|---|---|---|---|
| d16-questions | 16 | 7 | depth exam: test tools, funnels |
| d38-questions | 35 | 12 | depth exam: analytics, tests |
| d38-questions-2 | 35 | 17 | depth exam: tests, payments |
| d38-questions-3 | 24 | 7 | depth exam: surveys, research |
| d62-questions | 20 | 4 | depth exam: chat tracking, tests |
| d62-questions-2 | 23 | 3 | depth exam: tools, research |
| d85-questions | 9 | 5 | analytics and tool set-up |
| f5-questions | 19 | 0 | research panels, test engineering |
| f5-questions-2 | 21 | 0 | research panels, test engineering |
| j8-questions | 20 | 0 | test statistics |
| j8-questions-2 | 20 | 0 | test statistics, test programme |
| questions-bar | 21 | 12 | earlier job, incl. split tests |
| questions-growthbook-f6 | 10 | 0 | a test tool |
| questions-tools | 18 | 0 | test and recording tools |
| questions-tools-2 | 18 | 0 | test and recording tools |
| senior-website-questions | 13 | 0 | tests on live sites, demo funnel |

16 files, 322 questions, 67 of them held.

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
