# Landed tests on the five-services version

Base `b17f98eeff`. Run: `node tools/tmp.mjs --tsx node --test <file>`,
two minutes a file. Cause (a): the page or rule belongs to a service the
owner cut (LEDGER 5di). Cause (b): the page was moved or renamed.

Counts: (a) 13 whole cases deleted, plus entries inside kept cases.
(b) 3 moves. (c) none.

## (a) Whole cases deleted

- j10 graphic "3 playbook, gate and fictional examples": the print and
  site playbook was cut.
- j2 "4 script and its test pass": `creator-roi` script, no creators.
- j4 "playbooks have a gate, an invented example and Choosing": both
  community playbooks were cut.
- l3 "4 the script runs and its tests pass": `loyalty-liability`, no
  loyalty work.
- managing-director "F6 pitches under a capacity limit": pitch
  qualification was cut.
- marketing-strategist "property is not named as a served sector": the
  offline and earned media page was cut.
- j4 "30 or more questions, a third expert, 6 selection": the subject
  (owned communities) went with 13 of its 14 pages; one page on account
  safety cannot carry 30 questions. Its three questions stay in evals.
- org-7, six cases on the five package routes (routes, services, pins,
  two skip lists, always service): packages no longer exist.
- sound-design "F3 refresh cadence on a venue screen": broadcaster intake
  was cut; the kept framework assert stays in a new, smaller case.

`l3` "2 runs are stated and paid tools marked" is now "2 what was not
run is said": its loyalty and ABM asserts went, the rest stays.

## (a) Entries deleted from a kept case (the page was cut)

- d38: lifecycle strategy, naming, effectiveness case.
- depth-d1: WhatsApp economics. depth-d77: PR and comms.
- f3: Facebook groups and events, Snap lenses, TikTok shop and live.
- g3: negotiation framework and its example.
- g7: influencer lift. g10: event delivery, event case, production
  coordination.
- g8: meeting protocol, negotiation moves, remote meetings, QBR, price
  rise talk, chase payment, four examples.
- j2: creator contracts, rate cards, ambassadors, creator ROI,
  partnership ads, creator deal.
- j3: tender pack, event sector.
- j4: eleven community frameworks. j5: Discord, Telegram, Slack, forums,
  chatbot, WhatsApp setup, channel opening.
- j10: wayfinding, stand design, clinic wayfinding, print and site
  playbook (the case for it now runs only where a unit has a playbook).
- l1: programmatic. l3: ABM, trade, PR, loyalty and their plans.
- l4: workshop method, discovery workshop, workshop case.
- m6: live settings, shoot logistics, live playbook and case.
- m10: hybrid plan, DCP, event and documentary, UAE rates, two playbooks.
- m11: creators inside, channel chooser page, member content month.
- m16: creator scripts.
- managing-director: proposal anatomy, proposal checks, pricing under
  pressure, "no creator is booked until", "[unverified]" in that example.
- marketing-analyst: mix model spec. marketing-strategist: effectiveness
  case. operations-manager: two worked examples. project-manager: tender
  costing. org-7: proposal template and checks, film producer `tools.md`.

## Source ids

Where a case walked a range of source ids, or asked for at least N of
them, and some left with their pages, it now names the exact ids that
remain: depth-d77, f3, g8, j2, j3, j4, j5, j10, l3, m6, m10. That is stricter
than a minimum count.

## (b) Moved or renamed

- m17: `agency-scorecard` is now `media-runner-scorecard`.
- managing-director F2: contract exits and pay-when-paid are checked in
  `checklists/sign-off-checks.md`, routed to `contract-terms.md`.
- l2 and m17: sources of a merged pack were appended after their own
  block, so the read-date check now reads only the unit's own ids.

## (c) Restored

None. No cut exam question pointed at a page that still exists.

## Exam questions written

The lead's ruling: no floor goes down. Each new question names a page
that exists and a heading in it.

| Unit | Added |
| --- | --- |
| d9 sound design | 3 |
| d5 copywriter | 1 |
| f3 social media | 1 |
| g10 project manager | 1 |
| j2 social media | 10 |
| j5 community (`j5-questions-2.md`) | 10 |
| l1 performance lead | 1 |
| l3 marketing strategist | 13 |
| l4 client onboarding | 1 |
| m6 social media | 5 |

One older d9 question (generated bed for a radio spot) is rewritten
for a paid social ad: radio is not sold.

## After the lead's last points

- j10 graphic "what ran is stated": a real run is now on the lettering
  page (`gd-stem-weight.mjs`, output in `gd-stem-weight.txt`).
- The Marsa example was a jar label. Packaging is not sold, so it is now
  a business card (`marsa-card-proof-and-lettering.md`).
- `tools/held-floors.test.mjs` names the seven held packs and holders in
  place of a count of eight; crm-email is gone.

## The exams under the word test

`tools/lib/five-services.mjs` over `evals/`: 124 unlisted lines in 73
files before, 57 lines in 34 files after. No question was removed and
no heading count changed. The 57 are kept (rows with reasons sent to
the packages worker): the client's own material, a refusal, a source
or technical term, a case id that filed results name.

- Questions on making or selling something outside the five now ask
  about one of the five, from the pack's own page.
- Business kit S5 is a new budget (AED 350) over cards, letterheads,
  envelopes and a stamp.
- Compliance mastery 6 and 8 (email list, WhatsApp blast) are now two
  website-form consent cases.
- Retrieval: five queries reworded; three of them pointed at removed
  sections and now point at kept ones. Ranks with the search, index
  built in a scratch copy: lg-27 1st, cm-13 9th, nl-08 3rd, nl-17 1st.
  lg-19 is outside the top 10, as it was before the rewording.

## The client word test

No mark in the sources says which text a client reads, so
`tools/client-ai-word.test.mjs` names the eight files and the intake
folder exactly. Taking one out of the list was run and turns it red.

## Ran

- 132 test files that read `evals/`, and every landed test: the landed
  tests pass.
- Red, with the same failing names at the commit before this work:
  audit-finish-invoice-vat, captions, package-sizes, retrieval-rerank,
  rules-u01, rules-u07, senior-bar, skill-matrix.
- The knowledge index is out of date at this base, and 39 other
  retrieval questions point at sections that no longer exist.

## Craft maps after the pruning (share 3, 77546bdac4 and later)

Moved, so the map names the new page: the 16 sound pages now in
`sound-design/library/sound-craft/`, and five renamed pages
(deck-and-proposal, cut-native-style, service-orders, vendors,
media-runner-scorecard). Two lines in the operations and
managing-director maps were re-joined by the pruning and are unwrapped.

Cut, so the expectation is taken out by name in its test:

- f1 email design; f2 promotional products; g3 and g8 negotiation
  craft; g8 quarterly review; g12 UAE HR administration.
- h5 T70; m9 T70 and T77; j4 three topics; j5 three topics; j7 sonic
  logo and signage.
- m10 T60, and nine film-producer lines named in the test.
- m15 two logo-designer and thirteen creative-director lines.
- producer-h6 T37 and T44; sound-craft T32, T55 and T58.
- f3 source S5310; depth-d1 source S12017.

Map headers keep their first counts; m10 and m15 add the named cut
lines to the lines listed, so a header cannot drift unnoticed. A
lowered header and a missing held line were both tried: each turns its
test red. All landed tests pass.

## The business-kit and logo-designer exams read by meaning

Rewritten onto what we sell, with their rubrics where one exists:
business-kit S1, S3, S4 (stretch), scenarios 3, 5, 7, 10, B4, F7, F8,
P3, W3-4, W4-3; questions F2 S1, M7 Q28 and Q31, D13 Q47, D39 Q4.
Five J3 questions cited pages that are gone (Q16, Q18, Q21, Q23, Q33);
each is now asked of a standing sector page, so the count stays. F7
gained its own rubric. Logo-designer asks for logo work throughout;
only stretch S2 changed (logo files for the client's wrap supplier).

## The retrieval questions pointing at removed sections

39 questions expected a section that is gone. Where the matter stands
on another page the question now expects it there; the rest are new
questions on standing pages, mostly for work we no longer sell. nc-06
kept its live section and lost the dead one. Still 318 questions, with
the same count of each type, service and step.

With the knowledge index rebuilt (not committed here): retrieval 15 of
15, rerank 13 of 13; exact recall at 3 is 68 of 72 (floor 92.6 per
cent), held-out 53.1 (floor 50). The four exact misses (lg-15, lg-22,
sc-18, ns-14) are not questions changed here. Several new paraphrase
and none questions rank below ten on words alone, as such asks do.

## The eight reds handed to this share

- audit-finish-invoice-vat: its worked example was removed; the test
  now reads every account-manager page, so it is stricter.
- captions: pysubs2 was not installed in this container. No change.
- package-sizes: three lines still sold 16 or 30 pieces; now 12 or 24.
- retrieval-rerank: stale knowledge index, and one more question whose
  section a later commit removed (with lg-28, whose page another share
  cut). Repointed.
- rules-u01: asked for retired routes. It now checks the five service
  chats, their intakes, and that social and paid share no artifact.
- rules-u07: the conversion specialist's stretch paper went with its
  old job. Five new cases for the contact check.
- senior-bar: the pack had lost its reference-first link. Restored.
- skill-matrix: mended on claude/w-services-words-org; not repeated
  here, so it stays red on this branch until the join.

The new stretch paper has not been run against an agent.
