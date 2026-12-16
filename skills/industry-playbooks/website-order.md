# The website order: who makes, who reviews, what done means

Verified: 2026-12-16. No client is named here. The flow is defined in
`org/artifacts.json` and the lifecycle files; the record in
`org/step-record.json`. [judgment] tags mark house choices.

## The rule that comes first

- Website Arabic is Modern Standard Arabic, no dialect (LEDGER 4ke).
  The arabic-editor checks it. The gulf-reader reads `website-copy`
  for the cultural read only, never for dialect or grammar.
- The gulf-reader reviews a website only when it holds Arabic copy.
- UAE only: no other country's law, calendar, regulator or market.
- No claim of compliance, certification or regulator acceptance.

## The steps, in order

Each step needs the one before it signed off. Nothing starts early.

1. **Business read and brief.** `assessment-website` and the
   `client-brief` are signed off first. The account-manager writes
   `website-brief`: goals, pages, audience, proof, limits.
   Reviewer: marketing-strategist, who checks it against the business
   read. Sign-off: operations-manager.
2. **Concept** (LEDGER 4ku, 4kz). Nothing starts without the signed
   chain in the job folder, ours included: `client-brief`,
   `research-dossier`, `marketing-strategy`, `brand-guidelines`,
   `assessment-website`, `website-brief`. The `creative-direction` of a
   website follows the chosen concept (LEDGER 4ll). The
   creative-director writes `website-concept`: five whole landing-page
   designs, each with its message, headline, look and feel, layout and
   section order, type, palette, hero, suite, work shown, motion and a
   full-page picture prompt; the page map, tone and look of the site come
   from the chosen one. The writer reads and cites the `marketing-strategy`,
   the `brand-guidelines`, the `website-brief` and the
   `product-screen-inventory`. At least eight concepts are written before
   the owner sees five; the creative-director reviews each for fit and
   the business read's reaction wanted; every point is answered, done or
   refused with a reason; each is fixed or replaced until five are
   approved; a rejected concept stays in the record. Distinct means a
   different whole design (headline, message, lead belief, hero, layout
   and palette). The idea stage checks fixed facts and the suite only;
   the build rules (the sector file's hero judgement, a real screen, stock
   looks) run on the chosen design and its pictures. Before the owner
   sees the five, they are judged blind beside the owner's own five and
   must not be beaten (`tools/concept-bench.mjs`). The writer is shown
   the client's approved lessons and cites them; each rejected or
   returned concept becomes a lesson candidate (LEDGER 4lb) and stays in
   the record. Reviewer:
   marketing-strategist. Sign-off: creative-director. The client approves
   the idea, page map and words; the picture look is step 3's.
   Our own site: the owner sees the five approved, each with its idea,
   screens or world and prompt, and a one-page sheet, and gives a recorded
   go (LEDGER 4ld); the owner's comments go back into the loop, a dropped
   concept is replaced and feeds the lessons. A client job: the client
   never sees or approves a concept; the creative-director's approval of
   the five is final.
3. **Concept pictures** (LEDGER 4kp). No picture call before five
   concepts are approved and, on our own site, the owner's go is on them. The
   generation-specialist, who makes them and does not sign, turns each
   approved concept into a prompt and reviews it before a paid call. One
   picture per approved concept, made directly by the picture model: the
   whole landing page designed that way (a long page, not a hero scene).
   Blender only where a real object must keep its exact shape. The
   creative-director ranks the pictures against the owner's or the
   client's references, each `premium` or `not premium` (a `not premium`
   picture returns), and approves one. Artifact:
   `website-concept-pictures`. Reviewers: quality-reviewer (spelling,
   artefacts), marketing-strategist (fit to the business read).
   Sign-off: creative-director. On a client job the client then sees the
   five pictures and selects: the pick, the order and comments are
   recorded, and a picture turned down feeds the lessons. The owner and
   the client do not approve the pictures themselves. A picture shown to a
   client is a watermarked preview
   (LEDGER 4kv); the clean original is released only when the order is
   paid and the picture approved. A rejected look is retired, not
   polished: words, logic and legal text carry over.
4. **Copy and the picture set**, both from what is signed.
   - `website-copy`: the copywriter writes every page in English and
     Modern Standard Arabic, from the signed concept. Reviewers:
     arabic-editor (language), gulf-reader (culture). Sign-off:
     creative-director.
   - `website-visuals`: the generation-specialist plans the pictures from
     the winner: the list follows where each is used on the page and how
     many elements move; each moving element is its own layer, made by
     edit prompts on the same base so the layers line up. Approved
     pictures are changed by edits, never redrawn from zero. Every word
     in a picture is checked for spelling. The graphic-designer makes
     the graphics. Reviewers: creative-director, quality-reviewer.
     Sign-off: creative-director, not the client.
5. **Design.** The page is designed around the approved pictures. The
   words a visitor reads or clicks (headline, buttons, prices, legal
   lines) are live text in code, never pixels.
6. **Motion** (LEDGER 4kq). After the approved set, never before: the
   web-developer writes animation concepts (how the layers move,
   scroll and enter), each shown as a short preview, in
   `website-motion`. Reviewers: quality-reviewer, cro-specialist. The
   creative-director approves one; it is applied in a build round.
7. **Build rounds.** The web-developer builds `website-build` from the
   signed copy, pictures and motion. Each round gets one review from
   each of quality-reviewer, cro-specialist, seo-specialist and
   creative-director. The next round starts only on their findings.
   Sign-off: operations-manager.
8. **QA.** `qa-report` (tracking, links, speed, access) on the build.
   Reviewers: seo-specialist, cro-specialist. Sign-off:
   operations-manager.
9. **Launch.** The project-manager prepares `website-launch`. The
   operations-manager signs off, then the client approves. Only a
   person releases the site live. Spend and what the public sees at
   launch still go to the owner.

## The order file (LEDGER 4kh)

One shared file per order, `org/order-file.json` gives its format.
Every agent reads it before work, so no one works from memory.

- **Assembled at intake**: `client-brief`, the business read,
  `assessment-website` and the copy, design and Arabic assessments,
  `research-dossier`, `competitor-watch`, and captures of the client's
  current site (`node --import tsx tools/capture.mjs <url> --out <dir>`).
- **Grows**: each signed-off step is added, and the version goes up.
- **Read**: every maker and reviewer is given it, and cites it in
  their points (for example the arabic-editor quotes
  `assessment-arabic`). The record holds `orderFileVersion`, the
  version read. A step with no version is never done.

## The loop: back and forth until everyone agrees (LEDGER 4kf)

Every step runs the review loop of `docs/standards/hand-offs.md`,
"Points, rounds and returns". No step is one-way.

1. Each reviewer raises **points**: an id, the words, the rule it
   rests on, the section, and a kind: `blocking` or `note`. A point
   blocks only on a fault of fact, a broken rule, a figure with no
   basis, harm to the client, or the reviewer's own department unable
   to deliver.
2. The maker fixes each point or **answers with a reason**.
3. The reviewer **closes** the point or **holds** it.
4. The step closes only when every reviewer has closed every blocking
   point. A note never blocks.
5. Each trip back to the maker is a **return**. After two returns the
   signer decides; a further return goes to the signer's lead, then to
   the owner. A new blocking point after the first return must rest
   on a fault of fact or rule, or on what the revision brought in.

Example, `website-copy`, round 1 then round 2:

- arabic-editor raises P1, blocking, rule "Modern Standard Arabic, no
  dialect", section Home: the headline uses a Gulf dialect word.
- gulf-reader raises P2, note, section About: the greeting reads cold.
- copywriter answers P1: "Rewritten in Modern Standard Arabic." Return
  1. Answers P2: "Kept: the brief asks for a formal tone."
- arabic-editor closes P1, fixed. gulf-reader closes P2, answered.
- Every blocking point is closed, so creative-director may sign off.
  Had P1 been held twice, the creative-director would decide.

The record holds every point, its answer, each return and who closed
what, so the back-and-forth can be read afterwards. A record with an
open blocking point is never marked done.

## What "done" means

- A maker is done when the artifact meets its template and the
  maker's own checks pass, and the report says so with evidence.
- A reviewer is done when each finding is written with where, what
  and the fix, and a verdict is given.
- A step is done when the sign-off agent has signed it off. A finding
  left open blocks sign-off.
- A build round is done when its four reviews are in and every
  finding is fixed or answered.

## The record

Every step writes one record to `org/step-record.json`'s format, one
per maker round and one per review. A record holds: artifact, role,
kind (make, review or sign-off), model, round, started, finished
(UAE time), files, verdict (approved, changes-asked, rejected), cost
in USD, and the number of findings a reviewer raised (0 for a maker).

- Write it when the step ends, not later.
- Cost is what the step spent, 0 if nothing was paid for.
- A report adds the records up per agent: rounds, findings, cost and
  time, so the lead sees each agent's work and efficiency.

## Common mistakes

- Writing Arabic in a Gulf dialect on a page.
- Asking the gulf-reader to fix grammar, or the arabic-editor to rule
  on culture.
- Making a final visual before its prompt is reviewed.
- Copying a grey clay layout into the picture model: the picture model
  works from the concept prompt; Blender only for a real object's exact
  shape.
- Drawing text a visitor reads or clicks (headline, button, price, legal
  line) into a picture: it is live text in code.
- Redrawing an approved picture from zero instead of editing it: the
  layers drift off the base.
- Showing the owner or the client, for approval, what the creative
  director approves (the concepts, the pictures, the set, the motion).
- Sending a client the clean original of a picture before the order is
  paid and the picture approved: only the watermarked preview goes.
- Polishing a rejected look instead of retiring it and carrying over
  the words, logic and legal text.
- Deciding the motion before the pictures are approved.
- Writing five concepts and stopping: eight are written, five approved.
- Judging concepts for difference and not for fit, or dropping the
  product for a metaphor in a software business.
- A review point left unanswered in the next version.
- Starting a concept or a picture without the signed chain.
- The maker of a picture step signing it.
- Starting a build round before the previous round's findings are
  answered.
- Skipping the record because the step was small.
