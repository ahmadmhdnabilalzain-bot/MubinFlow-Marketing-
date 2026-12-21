# Concept path review: a practical path that keeps the output

W-CONCEPT-PATH, 2026-12-21. Advice only: no code, order or job file is
changed by this unit. A Sonnet worker builds it after the owner reads it.

The owner's question: "what's the most practical way that wouldn't
compromise on the output? ... Maybe for another case, it will start
giving random stuff." And, later the same day: "How can we actually
generate good concepts that are really high standard and benchmark and
everything quickly without wasting this much of tokens and hours
looping in the same errors."

Scope, as the owner set it: our own site (order mubinflow-ae-site) must
pass first. The path is designed so the same steps serve clients later;
no other client is run or invented now.

## 0. The answer in short

Gemini was strong where a model is strong (ideas, form, speed, a
picture) and wrong where a model is weak (names, licence, year, domain,
Arabic, banned words and effects). Our path is the reverse: exact on
facts, slow and weak on ideas. So split the work by who is good at it:

- **Models write short concept cards and make the art.** About 150
  words a concept, the real product on the first screen, read from one
  page of input instead of 1.3M tokens.
- **Code owns every fact.** Names, statuses, licence, domain, year,
  footer, actions and colours are filled in from the order's records;
  no model types them and no image model draws them.
- **Make more than we show, then choose.** Twelve cards from three
  independent writers, cut to five by code gates, a blind judge and a
  reader who has not seen the brief.
- **Pictures come with the cards,** not after 25 gates.
- **The long document and every gate stay,** but run once, on the one
  concept the client picks, before the build.

Why the loop repeats the same errors: it repairs a long document one
field at a time and never replaces the idea. The new path never repairs
an idea. A weak card is dropped and another takes its place.

Expected: a set in about 10 minutes for about USD 6, against 25 to 40
minutes an attempt and USD 169 with no approved set. Both figures for
the new path are estimates until the live run in section 5.

## 1. Root causes, ranked

Evidence base: the spend records on `claude/w-own-site-3` at 8ed38ad9b
(job INT-mubinflow-ae-site, last row per call), the run log of version
30 (`website-concept-creative-director-submit.jsonl` at e547bd619) and
the code on that branch. The records have moved on since the brief was
written: I count USD 192.76 for the job; website-concept 57 calls, USD
109.13, 60.8M input tokens; council 101 calls, USD 44.05, 79.0M;
concept-preview 54 calls, USD 16.12.

### 1a. Why the concepts are weak

1. **The form asks for a metaphor, so it gets one.** The review task
   and the distinct gates ask for five that differ in "big idea, story,
   structure and visual world" (4rf); `heroTreatment` is a rendered
   object and the product sits in a later field, `productAndWork`.
   Version 30's own summary, after thirty versions and rule 4xt: "a
   precision mechanism of eight machined rings ... a still life of
   eight sectors ... a Dubai globe in graphite relief". These are the
   classes the owner rejected. Gemini's form had three bullets a
   concept and one of them was "Product Showcase": the product was
   central by construction, not by a rule added afterwards.
2. **The idea is frozen first and polished after.** The council picks
   the idea; the maker "may not change" it (`KEEP_NOTE` in
   `make-concept.mjs`; code measures 60% shared words). Reviews can
   then only correct fields. Review 3 of version 30 reads "The council
   stands and no re-sit is asked. The open point is one field". When
   the idea class is wrong, the loop cannot reach it.
3. **Rules arrive as prohibitions, one per past rejection.**
   `KEEP_NOTE`, `DESIGN_NOTE`, `NAMES_NOTE` and the notes joined to
   them are several thousand characters of "never" (4rb, 4xr, 4xs,
   4xt, am-12, am-16, am-23). The maker's system prompt in version 30
   is 180 KB. A model given that writes to avoid faults; a banned
   object is swapped for its neighbour (rings, then ribs).
4. **The judged thing is not the thing the client judges.** Three
   creative-director reviews read a 67 KB JSON document. The owner
   judges a first screen in seconds. The picture is made last, so the
   one signal that decided every rejection is measured after the
   money is spent.
5. **Review finds wording, not weakness.** Review 3 lists ten points;
   all ten are field wording (`leadBelief`, `distinct.name`,
   `statement`). The reviewer shares the maker's context and family.

6. **The second test agrees.** A plain ChatGPT chat made three picture
   sheets in about 30 seconds. Its strongest first screen is a hero
   plus two large product cards, each with an app screen and its own
   action: the pattern the brief asks for, reached with no council.
   Its faults are of two kinds. Missing assets (an invented logo
   mark, made-up figures on screens) are expected from a chat given
   only pasted text. Defaults (Dubai skyline, gold glow, orbits,
   "intelligent", "UAE and beyond", a Watch Video button with no
   video) are what a model reaches for unprompted; our checks must
   catch these for every client.

### 1b. Why heavy context makes the ideas worse

A plain chat reads about one page and spends all of its attention on
one question: what should this company's first screen be? Our maker
reads 180 KB before that question and most of it is about something
else.

- **Attention is shared out.** Packs, lessons, rival libraries, ban
  lists and earlier versions all compete with the brief. The brief is
  a small part of what the model reads, so it is a small part of what
  shapes the idea.
- **Examples anchor.** Earlier versions and rejected concepts are in
  the context as text. A model shown thirty near-misses writes the
  thirty-first; it does not start again.
- **A ban names the thing.** "No rings, no globes, no still life"
  keeps those objects in view. The model moves to the nearest
  neighbour (ribs, a shaft, a relief), which is the pattern in the
  version history.
- **The task becomes "avoid refusal".** With 18 gates and three
  reviews described in the prompt, the safest output is a cautious
  one. Risk and freshness are what the rules punish.
- **Two jobs in one call.** Having the idea and filling 27 exact
  fields are different work. Done together, the exact fields win,
  because they are what gets refused.

The lesson is not "use less knowledge". It is: give the idea step one
page, and give the knowledge to the steps that need it (section 2).

### 1c. Why it is slow and dear

1. **Context mass times turns.** One maker session of version 30: 15
   turns, 3.1M cached input tokens, 561 seconds, on a 180 KB system
   prompt plus eight artifact reads. Council calls average 0.78M
   input tokens each over 101 calls.
2. **Document mass.** 27 fields a concept, eight concepts written
   whole (`WRITTEN_MIN = 8`: five shown plus three rejected "each a
   whole concept of its own"). That session wrote 121,203 output
   tokens and sent the 72 KB document four times. Three of the eight
   are written to be thrown away.
3. **Gates after submit, one fault at a time.** Already diagnosed and
   in repair (W-CONVERGE-APPLY). Still needed; see section 6.
4. **A senior model writes each picture prompt.** concept-preview: 40
   Opus calls cost USD 15.56; the 14 image calls cost USD 0.55. The
   picture itself is 3.5% of the picture step.
5. **Every brief change re-runs all of it,** because the unit of
   rework is the whole set through the whole path.

## 2. The recommended path, for every client

Unchanged upstream: intake, signed client brief, website assessment,
sector study, suite record, kept brand, screen inventory.

| # | Step | Who | Reads | Writes |
|---|------|-----|-------|--------|
| 1 | Concept sheet | code | order records | one page, about 6 KB |
| 2 | Draft cards | 3 writers at once | the sheet only | 12 cards |
| 3 | Card gates | code | cards, order | faults; drops |
| 4 | Choose | blind judge + fresh reader | sheet, cards | 6 ranked |
| 5 | First screens | code + image model | card, real files | 6 pictures |
| 6 | Picture check | fresh reader with sight | picture only | pass or remake |
| 7 | Show five | client or owner | card + picture | pick or steer |
| 8 | Expand the pick | maker, then gates | pick + full records | full concept |

### Step 1. Concept sheet (code, no model)

One page built by code from the signed records: who the client is in
one line; the offer, each product and status copied from the suite
record; the audience; what the first screen must do; kept colours and
type; the real assets on file (screens, photographs, logo); three to
five sector patterns from the sector study, each with what a visitor
in that sector expects to see first; the client's own taste words; and
at most ten hard limits generated from the gate list (`gateBrief`,
from W-CONVERGE), never written by hand.

This is where the brief and the sector study enter, and the only place.
`brief-coverage.mjs` moves here: it proves the sheet carries every item
of the brief, once, on 6 KB, instead of on every concept.

Past rejections enter as one positive line each ("the product on
screen is the hero of the first screen"), capped in number. They do
not enter as ban lists or earlier versions.

### Step 2. Draft cards (three writers, in parallel, one call each)

Each writer reads the sheet and nothing else: no packs, no lessons
library, no rival libraries, no ban lists, no earlier versions, no
other writer's work. Each returns four cards. Three lenses, one a
writer: product-led (the working screen is the picture), sector-led
(starts from a sector pattern), brand-led (starts from the client's
own words). Models: the creative director's model for one, Sonnet for
two; a seat on another vendor if one is already wired (unsure, see 7).

A card is seven short fields, about 150 words:

- `name` and `angle` (one line);
- `firstScreen`: what a visitor sees in three seconds, naming which
  real asset is in view and where;
- `headline` and `lead`, with facts as slots (`{product:1}`,
  `{action:primary}`), never typed out;
- `look`: colour roles from the kept palette, type, material;
- `motion`: one signature movement;
- `sectorPattern`: one of the sheet's list, and why it fits.

What the council gave is kept in a cheaper form. Its value was more
than one mind and a choice among drafts; that is steps 2 and 4. The
debate rounds go: they cost 79M input tokens and pulled five ideas
toward one family.

### Step 3. Card gates (code, free, milliseconds)

The W-CONVERGE gate list, run on the card fields: the word check
(4rb), AI wording (4yb), banned effects, sector pattern in the list,
distinctness between cards, contrast computed from the colour roles,
every product present. The fact gates (names, status, licence, footer)
have nothing to refuse on a card, because those are slots.

A card that fails is dropped, or patched once at field level through
`artifact_check`. Twelve are drafted and five are needed: dropping is
cheaper than repairing, and no gate is loosened.

### Step 4. Choose (two calls)

- The creative director's seat ranks the surviving cards blind to
  their writer, on a fixed rubric: reads as this client's business in
  three seconds (4xt); the product or the work is the hero; the whole
  offer is there (4xr, 4xs); differs from the others on the first
  screen (4rf); can be built by the build path. It keeps six.
- The fresh reader (`fresh-eyes.mjs`, a model that has not seen the
  brief) reads each card and answers one question: what does this
  company sell, and to whom? A wrong answer drops the card.

### Steps 5 and 6. First-screen pictures

The picture is built in two layers so that Gemini's fault class cannot
occur:

- **Art layer (image model).** The existing preview route (Nano
  Banana 3 edit) makes the visual with no lettering and no drawn
  interface. The prompt is assembled by code from the card
  (`preview-prompt.mjs`), not written by a senior model.
- **Fact layer (code).** Wordmark, navigation, headline, lead, both
  actions, Live and Coming soon marks, footer with licence and year,
  and the real screen files are set over the art by code from the
  order's records, as real text in real fonts. Arabic, when shown, is
  typeset text approved by the Arabic editor, never generated pixels.

Then the fresh reader, with sight, is shown the picture alone and asked
the same question. A fail is remade once; a second fail drops the card
and the sixth takes its place.

### Step 7. What the client sees

Five concepts, each a card of about 150 words beside its first-screen
picture, with exact names and facts. The client picks one, or steers
("more like 3", "2 with the look of 4"). A steer re-runs steps 2 to 6
with one line added to the sheet: minutes and a few dollars, not a new
attempt.

### Step 8. Expand the pick, then every gate

Only the picked card becomes the full written concept of today's
contract (`MarketingWrittenConcept`, 27 fields), by one maker session
using `artifact_check`, then one creative-director review, then all 18
concept gates and the Arabic headline gate. Now the full records are
read, because now they are needed. The build consumes exactly what it
consumes today.

### Where assets, facts and rules live, so the idea step stays light

Nothing we know is thrown away. Each kind of knowledge is used by the
step that needs it and kept out of the step it harms.

| Knowledge | Idea step (2) sees | Used in full by |
|-----------|--------------------|-----------------|
| Logo files | "wordmark on file" | fact layer, step 5 |
| Real screens | a list: name, what it shows | fact layer, step 5 |
| Names, status | slots | slot filler, by code |
| Licence, year, domain | nothing | fact layer, footer |
| Actions allowed | slots, from the brief | fact layer; card gate |
| Wording rules | ten lines at most | card gates, step 3 |
| Banned effects | ten lines at most | card gates, step 3 |
| Sector study | 3 to 5 patterns | judge's rubric, step 4 |
| Packs, lessons | nothing | step 8, the pick |
| Rival libraries | nothing | judge's rubric, step 4 |
| Earlier versions | nothing | nobody; kept on file |

Against the faults of the two plain chats:

| Fault seen | What stops it |
|------------|---------------|
| Invented logo mark | kept logo file set by code |
| Made-up figures on screens | real screen files placed, none drawn |
| Misspelt names, wrong licence, year, domain | slots from records |
| Watch Video with no video | actions are slots from the brief |
| Broken Arabic | typeset text, approved by the editor |
| "intelligent", "UAE and beyond" | word gates on every card |
| Skyline, gold glow, orbits, cursor effects | effects gate; rubric |

### What is removed or moved, and why quality holds

| Today | New path | Why the output does not drop |
|-------|----------|------------------------------|
| Council debate | writers + blind choice | variety, choice kept |
| 8 concepts x 27 fields | 12 cards; 27 for the pick | client judges a card |
| 3 reviews of the set | 1 ranking; 1 review of pick | reviews found wording |
| 18+ gates on the set | card gates; all on the pick | nothing built ungated |
| Packs, lessons, rivals | sheet; records at step 8 | read where needed |
| Picture last | picture with the card | deciding signal first |
| Model types facts | code fills slots | no fact fault possible |

## 3. Why it stays good for the next client

A plain chat drifts for four reasons; each has an answer in the path.

1. **It has no source of facts, so it invents them.** Here no model
   writes a fact. This holds for any client because it reads the
   order's records, not a prompt someone tuned for one client.
2. **It has no sector grounding, so it goes generic.** The sheet
   carries the sector study's patterns and every card must build on
   one named pattern; the fresh reader then tests that a stranger
   reads the right business.
3. **One sample is one roll of the dice.** Gemini's five were one
   draw. We draw twelve from three independent writers and keep five;
   a bad draw is dropped, not shown.
4. **Nothing checks its bans.** The gate list runs on every card and
   every gate runs on the pick.

A weak set is caught before the client sees it by, in order: the card
gates, the blind ranking, the fresh reader on text, the fresh reader on
the picture, and a floor: if fewer than five cards survive, step 2 runs
once more; if still fewer, the set is held and the lead is told, with
the reasons. No short or weak set is shown.

The proof, on our own order first (rule 4lk: concepts must beat a
plain chat). The baseline is already on file and cost nothing: Gemini's
five and the ChatGPT sheets in the brief's attachment. The existing
blind bench (`concept-bench.mjs`) shuffles our five with the plain
chat's, labels removed, and a judge who has not seen the brief scores
each on: reads as this business at first glance, idea strength, and
fidelity to the brief. Our set is shown only when it is not beaten.
The same bench, unchanged, is what a later client's set would run
against a fresh plain-chat call from that client's brief; that is for
after this order passes, and nothing is built for it now.

One more guard, against the path growing back: a test fails when a
draft call's input passes 20,000 tokens or the sheet passes 8 KB. A new
lesson must become a gate or one sheet line.

## 4. Targets and how each is measured

| Target | Bar | Measured by |
|--------|-----|-------------|
| Time, sheet to five shown | 10 min; cards 2 min | first, last spend `at` |
| Cost a set, pictures in | USD 6 | spend rows by step |
| Cost of expanding the pick | USD 4 | rows, step concept-expand |
| Input a draft call | 20,000 tokens | row `units`; a test |
| Fact faults in what is shown | 0 | slots diffed with records |
| Reads as the right business | 5 of 5 pictures | fresh reader's answers |
| Beats a plain chat | not beaten, this order | blind bench record |
| Cards clean at first check | 8 of 12 | gate faults in the run log |
| Sets until a pick or a steer | at most 2 | order record |

The time and cost bars are my estimates from token counts, not
measurements. The live run in section 5 replaces them with real ones;
if a set costs over USD 12 or takes over 20 minutes, stop and report.

## 5. Build plan for the Sonnet worker

Branch from the integration branch after W-CONVERGE-APPLY is merged.
Each step is proved before the next. No gate is loosened or removed.

1. **Sheet.** `tools/lib/concept-sheet.mjs` (pure) and its test: build
   the sheet from an order; reuse `order-context.mjs`,
   `brief-coverage.mjs`, `sector-notes.mjs`, `gateBrief`. Prove on the
   stored own-site order. USD 0.
2. **Card contract.** `packages/contract/src/marketing-concept-card.ts`
   (seven fields, slot syntax) and a slot filler in
   `tools/lib/concept-slots.mjs` that reads the suite record and the
   kept brand. Test: a card with a typed product name is refused.
3. **Card gates.** `tools/lib/gate-rules-card.mjs`: the subset of
   `gate-rules-concept.mjs` that applies, registered the same way, so
   `artifact_check` serves cards. Prove by cutting version 30's five
   down to cards as a fixture and replaying them. USD 0.
4. **Writers and choice.** `tools/lib/concept-cards.mjs` (three seats,
   parallel, models and network passed in) and
   `tools/lib/concept-select.mjs` (blind ranking; reuse
   `fresh-eyes.mjs`). Tests with fakes. Spend steps `concept-cards`
   and `concept-select`.
5. **First live run, text only,** on mubinflow-ae-site. Expect under
   USD 2. File the output; stop and show the lead before pictures.
6. **Pictures.** `tools/lib/concept-frame.mjs`: the fact layer, set by
   code over the art and captured with `tools/capture.mjs`. Reuse
   `preview-run.mjs`, `preview-image.mjs`, `preview-facts.mjs`; build
   the prompt by code. Keep the preview record's concept fingerprint so
   `preview-flow.mjs` still matches pictures to concepts.
7. **Expansion.** `tools/lib/concept-expand.mjs`: turn the pick into
   the record `make-concept.mjs` already takes as "the concepts to
   keep", so the maker, `docProblems`, the review and the gates run
   unchanged on one concept. `WRITTEN_MIN` and the five-picks check in
   `councilRunProblems` apply to the card stage on this path.
8. **Flow.** A `cards` command in `tools/visual-flow.mjs` and one
   switch on the order (`conceptPath`), so running orders finish on
   the old path. Remove the switch and the old path once the bench
   and the own-site order pass; do not keep two paths.
9. **Build compatibility.** Run `tools/build-rehearsal.test.mjs` from
   `claude/w-build-rehearsal` on an order that came through the cards
   path: pick lock, start on pick, Arabic headline approval, the
   client's concept list (`mine-concepts.ts`, `shown-options.ts`).
10. **Bench and rule map.** Point `concept-bench.mjs` at the cards
    and the plain-chat baseline on file, with the three criteria of
    section 3; add the checks of sections 3 and 4 to
    `org/ledger-map/`. Second live run with pictures on
    mubinflow-ae-site; file both runs. No other order is run.

Compatible with the converge fix: it is a precondition. Cards use
`artifact_check` and the gate list as data; step 8 is the gated step
that fix was built for. Compatible with the build path: the build
still receives one approved `MarketingWrittenConcept` and one pick.

## 6. Risks and what I am unsure of

- **Owner rules.** The council, the count of written concepts, the
  three reviews and 4rf were owner decisions. This path meets their
  purpose differently. I did not read the ledger (lean rule 1), so the
  lead should check each rule's words; changing how they are met is
  the owner's call. Rule 4lk already asks for the bench.
- **A card can hide a weak page.** A pick could fail a gate at step 8.
  Guard: every gate that can run on a card runs before it is shown,
  and "can be built" is in the rubric. If it still fails, the client
  is told plainly and offered the next ranked concept.
- **Taste cannot be gated.** No check predicts that the owner or a
  client likes a set. The real protection is that a rejected set now
  costs minutes and a few dollars, so the path can be steered.
- **The fact layer may make five look alike** if one frame carries
  them all. It needs several layout forms chosen from the card. Try
  one card both ways (frame over art; art alone with text set over
  it) before building step 6 in full. I have not tested either.
- **Clients with no product screens** (a clinic, a contractor): the
  hero is their photographs or made work. The sheet's asset list must
  drive this; a thin asset list gives thin pictures, and the path
  should say so at intake, not at the concept.
- **A third vendor's seat.** I saw a vendor field on council members
  but did not confirm a non-Anthropic writer is wired. Three writers
  on two Anthropic models still give independent drafts.
- **My spend totals differ from the brief's** (USD 192.76 against
  156.83) and token units are absent on early rows, so token totals
  understate. Either the records moved on or my grouping (last row a
  call) differs from the lead's; the ranking of causes does not
  depend on it.
- **Parts of the two-layer picture may exist already** (a wordmark
  composite, screen placement in `preview-screens.mjs`). I read the
  preview code's head only; the worker should reuse before writing.
