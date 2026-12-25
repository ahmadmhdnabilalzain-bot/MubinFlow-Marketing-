# Ledger enforcement audit: 1a to 4ck

Read-only audit of every owner and lead decision from 1a to 4ck.
Question: does the code enforce it, or does it exist only as
text? Graded by reading the files named below and running the
five proofs in `docs/audit/proof-1a-4ck.md`. A grade says
whether a test or check would fail if the rule were broken.
Only the five proofs were run; the other grades come from
reading the code and the test names, not from a full test run.

## Counts

Entries: 113. By class: rule 94, fact 10, superseded 9.

Rules by grade:

- enforced: 34
- partial: 40
- text only: 13
- missing: 3
- conflict: 4
- total rules: 94

## What the grades mean

- enforced: a named test or check fails when the rule breaks.
- partial: enforced on one path; the gap names the other path.
- text only: written in a pack, brief or doc; nothing fails.
- missing: nowhere in the repository.
- conflict: the repository contradicts it; both sides quoted.
- n/a: a fact, or superseded by a later entry (named).

## The pattern behind the partials

Most rules are enforced inside the coded flow: the tool host
(`artifact_submit`, `site_look`, the render ledger) and the
pure rules in `packages/engine`. A brief written by hand, a
lab script or a lead-run page does not pass through them, so
the same rule is silent there. Several engine rules also have
no caller outside their own tests: `marketingRightSize` (4i),
`marketingExpectation` (4h), `marketingProposalPrice` (4ch),
the whole preflight (4ba). They pass their tests and guard
nothing in a live run.

## Conflicts

- 4y: Ledger: 'a video deliverable needs the client's approval every time'.
  Data: video-deliverable is clientApproval unless-standing and waivedBy
  released-content-calendar. Set it to always, or log the owner's answer.
- 4az: Ledger: 'The client's whole part is the one-time set-up'. Code: a
  'Questions for me' page and brief section 13 ask free-text questions.
  Remove them or record the owner's leave.
- 4bo: Ledger 4bo replaces 'prices to follow' and says a proposal with no
  total is not shown. The schema still allows pricesToFollow: true and tests
  it. Remove the literal.
- 4br: Ledger: 'no questions document is made for a client'. Code: brief
  section 13 and the 'Questions for me' page. Remove, or log leave.

## Missing

- 4bm: No 'Consider Arabic' box, no ground record and no English-only rule.
  packages/package-plan/src/plan.ts alternates en and ar for every package.
  Add the setting, the ground and a refusal.
- 4bp: No host check refuses a question whose answer was read. The brief
  still routes name, licence, address and phone as set-up fields. Add the
  refusal in brief-standing and test it.
- 4bq: Settings hold replies, arabicCheck and silence only. The offers,
  WhatsApp or platform, emirate or UAE, messages and comments choices do not
  exist. BRIEF_ONE_QUESTION is still asked.

## Summary table

| ID | Entry | Class | Grade |
|---|---|---|---|
| 1a | Session and repository rules | rule | text only |
| 1b | Direction for the module | rule | partial |
| 3a | Repository was empty; main created | fact | n/a |
| 3b | Roster of 17 agents | superseded | n/a |
| 3c | Public repository rules applied here | rule | text only |
| 3d | No pull requests | superseded | n/a |
| 3e | Knowledge packs are Agent Skills | rule | enforced |
| 3f | Eight shared packs beside role packs | rule | partial |
| 3g | Every changeable fact carries its source | rule | partial |
| 3h | Agents act within limits a person sets | rule | enforced |
| 3i | Reference material, read only | superseded | n/a |
| 3j | Corrections after an independent check | rule | partial |
| 3k | Rate limit: no helper agents | rule | text only |
| 3l | No line limit on a pack's source list | rule | enforced |
| 3m | One agency: hand-off rules after cross-check | rule | partial |
| 3n | Fixture clients carry cost assumptions | rule | text only |
| 3o | A shallow pack is rewritten, not patched | fact | n/a |
| 3p | Stage 2 design calls | rule | enforced |
| 3q | Rulings while packs met the standard | rule | enforced |
| 3r | A schema is the test of an example | rule | enforced |
| 3s | What the reviews of stage 2 changed | fact | n/a |
| 3t | Released documents are read from templates | rule | enforced |
| 3u | Agents are given the shape of what they submit | rule | enforced |
| 3v | Stage 2 closed | rule | enforced |
| 4a | Lead's reading: levels, person, review button | rule | enforced |
| 4b | Payment, platforms and route | rule | enforced |
| 4c | The content selection box | rule | partial |
| 4d | Two budgets, and who invoices | rule | partial |
| 4e | Editing skills for the content agents | rule | partial |
| 4f | Content pricing and providers | rule | enforced |
| 4g | Boosting money and the margin | superseded | n/a |
| 4h | What the client is shown to expect | rule | partial |
| 4i | The right output for each platform | rule | partial |
| 4j | Charging, VAT and the pilot | rule | enforced |
| 4k | Buy at cost, and two attempts at most | rule | enforced |
| 4l | A scheduling platform where needed | rule | partial |
| 4m | The client's own keys | rule | enforced |
| 4n | Full access on each platform | rule | partial |
| 4o | Everything an agency needs from a client | rule | partial |
| 4p | Who handles comments and replies | rule | enforced |
| 4q | Competitor study and monthly watch | rule | partial |
| 4r | No one will review the Arabic | rule | enforced |
| 4s | What the media agents must master | rule | partial |
| 4t | Applied, and better than the best | rule | text only |
| 4u | A way to watch and to listen | rule | enforced |
| 4v | A preview of every approved piece | rule | partial |
| 4w | An Arabic expert among the agents | rule | enforced |
| 4x | The media creator blueprint | rule | partial |
| 4y | Which approvals a standing release waives | rule | conflict |
| 4z | Charging, as the first billing review settled | rule | enforced |
| 4aa | Rules the second round of reviews settled | rule | enforced |
| 4ab | Publishable by the leader of the category | superseded | n/a |
| 4ac | A full toolbox for making video | superseded | n/a |
| 4ad | The studio inside the product, and top five | rule | partial |
| 4ae | The craft of the render itself | rule | partial |
| 4af | Repository public for the whole build | rule | text only |
| 4ag | A new lead, and standing rules restated | rule | text only |
| 4ah | The lead's calls on taking over | rule | partial |
| 4ai | Text over a picture: the plate is withdrawn | rule | partial |
| 4aj | The agents hold the skills; module proves it | rule | partial |
| 4ak | Shared skills read; scene route; GSAP | rule | enforced |
| 4al | The path of one piece through the module | rule | enforced |
| 4am | The media maker runs on Fable 5.2 | superseded | n/a |
| 4an | The first run: expert decides, one week | fact | n/a |
| 4ao | Speed, and content that earns attention | rule | enforced |
| 4ap | Stronger than any agency in Dubai | rule | enforced |
| 4aq | No outside workflow tool in the product | rule | text only |
| 4ar | Model for made media chosen on quality | rule | partial |
| 4as | The bar for film is a studio's trailer | rule | partial |
| 4at | The whole agency recommends before content | rule | enforced |
| 4au | Film is edited, not only generated | rule | enforced |
| 4av | More agents; editing software of first rank | superseded | n/a |
| 4aw | A client's papers; a study of rivals | rule | partial |
| 4ax | Rivals: five leaders in the city | rule | enforced |
| 4ay | Film judged by watching and hearing it | rule | enforced |
| 4az | Client's part is set-up only; full control | rule | conflict |
| 4ba | Rival study is ours; a library by field | rule | partial |
| 4bb | The repository is the lead's to set up | rule | partial |
| 4bc | A field is a speciality and a grade | rule | partial |
| 4bd | Six phases, a proof at each, best tools | rule | partial |
| 4be | The lead's calls on 4bd | rule | enforced |
| 4bf | Eight specialists; path of a generated film | rule | enforced |
| 4bg | What the connections found, and what follows | fact | n/a |
| 4bh | The price, what a client sees, interfaces | rule | partial |
| 4bi | Search work is priced apart | rule | enforced |
| 4bj | The example client, and no waiting for keys | rule | text only |
| 4bk | Build to the end without stopping | rule | text only |
| 4bl | Phase 1 is not accepted as it stands | rule | enforced |
| 4bm | Arabic content only on one of two grounds | rule | missing |
| 4bn | The client never sees how work was made | rule | partial |
| 4bo | Every option carries its total price | rule | conflict |
| 4bp | The client is not asked what can be found | rule | missing |
| 4bq | The five questions a client is asked | rule | missing |
| 4br | The five are tick boxes | rule | conflict |
| 4bs | Monthly terms, sign-up, the app's place | rule | partial |
| 4bt | Keys for media providers, and no test spend | rule | partial |
| 4bu | Apify dropped; rivals through Firecrawl | rule | partial |
| 4bv | Editing: Blender on rented machines | rule | partial |
| 4bw | The lead builds nothing; workers do | rule | text only |
| 4bx | Each agent masters its step's platforms | rule | partial |
| 4by | Every agent masters its job at the top | rule | partial |
| 4bz | Up to 15 sub-sessions, checked every 5 min | superseded | n/a |
| 4ca | Each agent compared with a 20-year senior | fact | n/a |
| 4cb | The assessment may sit in the repository | fact | n/a |
| 4cc | The minimum bar is a senior capability list | rule | partial |
| 4cd | The lead writes to Higgsfield itself | fact | n/a |
| 4ce | Build the Gulf Arabic reader as an agent | rule | enforced |
| 4cf | ScrapeCreators key on the free tier | fact | n/a |
| 4cg | The trial runs on the owner's own website | rule | text only |
| 4ch | Costing by an agent; price is five times cost | rule | partial |
| 4ci | Three content packages, by frequency | rule | partial |
| 4cj | Paid services and commercial use | rule | text only |
| 4ck | Confirm the app can serve a global brand | fact | n/a |

## Evidence, gap and fix by entry

The table is split because evidence paths cannot fit in 80
columns. Per-entry evidence, gap and fix:

- `ledger-enforcement-1a-4ck-detail-1.md`: 1a to 4h
- `ledger-enforcement-1a-4ck-detail-2.md`: 4i to 4an
- `ledger-enforcement-1a-4ck-detail-3.md`: 4ao to 4bu
- `ledger-enforcement-1a-4ck-detail-4.md`: 4bv to 4ck

The same rows are in `org/ledger-map/1a-4ck.json`.
