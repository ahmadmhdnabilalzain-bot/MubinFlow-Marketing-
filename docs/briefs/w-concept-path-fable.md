ROLE: WORKER

# W-CONCEPT-PATH: recommend the concept path (Fable, advice only)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Your role: advise, do not build

The owner (LEDGER 4yd): a Fable session diagnoses and writes the
recommendation only; a Sonnet worker builds it after the owner reads
it. You change NO code, test, pack, order or job file. Your only
output is one document, pushed, and a short message to the lead.

## The question (owner's words)

"what's the most practical way that wouldn't compromise on the
output? Because yeah, it worked on Gemini for this case. Maybe for
another case, it will start giving random stuff."

The answer must hold for every client of the website service, not
only our own site (order mubinflow-ae-site).

## What we have now (facts)

- The website concept path: intake, client brief, assessment, a
  concept council (several model members debate one idea per
  concept), the creative director's team writes the concepts, three
  creative-director reviews, about 25 gate files, a fresh-eyes check,
  then preview pictures, then the owner or client picks. Code:
  tools/visual-flow*.mjs, tools/lib/make-concept*.mjs,
  tools/lib/concept-*.mjs, tools/lib/visual-flow-council.mjs,
  tools/lib/brief-coverage.mjs, tools/lib/fresh-eyes.mjs, the gate
  registry (claude/w-converge, docs/plan/w-converge-spec.md).
- Measured on order mubinflow-ae-site (spend/2026-12-*.jsonl, job
  INT-mubinflow-ae-site): USD 156.83 so far and no approved concept.
  website-concept 47 calls, USD 76.28, 60.4M input tokens; council
  96 calls, USD 41.49, 72.4M input tokens; concept-preview 54 calls,
  USD 16.12. One concept attempt takes 25 to 40 minutes; each concept
  call reads about 1.3M tokens (packs, lessons, rival libraries, ban
  lists, earlier versions). The concept document is 27 fields per
  concept, 60 to 75 KB for a set.
- Repairs were slow because the maker saw gates only after submitting,
  one fault at a time, and re-sent the whole document per fix. That
  is being fixed (W-CONVERGE-APPLY: pre-submit artifact_check, every
  fault at once, field-level patches). Read
  docs/verification/w-converge.txt for the replay (57 of 57 refusal
  reasons caught before submit).
- The owner rejected earlier concepts as metaphors that do not read
  as a software company (LEDGER 4xr-4xt): rings, globes, still-life
  objects, a building. Latest set, version 30: git history of
  claude/w-own-site-3 (jobs/mubinflow-ae-site/runs/
  website-concept-creative-director-submit.jsonl at e547bd619).
- The brief now (amendments 11 and 12 in jobs/mubinflow-ae-site/
  order.json on claude/w-own-site-3; LEDGER 4ya, 4yb): two live
  products only, brand definition, Vision, AI wording, rivals.

## What Gemini did (the owner's test)

The owner pasted the brief into a plain Gemini chat. In about one
minute it returned five concepts with text and four first-screen
pictures. Its text, verbatim, is in
docs/briefs/attachments/gemini-concepts-2026-12-21.md. Its pictures
(described there) showed the real product screens, both product
names, a clear headline and two actions; they also carried faults:
misspelled company and product names, a wrong licence number and
year, the wrong domain, broken Arabic, wording the brief forbids, and
effects our rules ban (cursor-following, gold glows). Gemini's ideas
overlap ours (precision rings, ribs, glass planes); the difference is
form (about 150 words a concept, product showcase central), speed and
pictures.

## What to deliver

docs/plan/concept-path-review.md (at most 80 characters a line):
1. Root causes of the slowness and of the weak concepts, ranked, each
   with evidence from the code and the run records.
2. The recommended concept path for every client: its steps, what each
   reads (and what it must not read), which model per step, what is
   checked and when, and the output format the client sees (text and
   pictures). Say what is removed or moved later (council, reviews,
   packs, gates) and why quality does not drop.
3. How it stays good for other clients where a plain chat would
   drift ("random stuff"): which guard rails stay, where the sector
   study and the brief enter, how a weak set is caught before the
   client sees it.
4. Targets: time, cost and quality bar per concept set, and how each
   is measured on a live run.
5. A build plan a Sonnet worker can follow: files, steps, tests, the
   order of work, what stays compatible with the converge fix and the
   build path (claude/w-build-rehearsal).
6. Risks and what you are unsure of.

## Out of scope

Any code or data change. No paid call. LEDGER.md, HANDOVER.md.

## Branch and report

Branch `claude/w-concept-path` from `origin/claude/magical-wright-yhgtbn`;
commit only docs/plan/concept-path-review.md; push there only; no pull
request. Time limit 60 minutes. Report by send_message to the lead
session `session_01VEtrwk35GCShxK7z6Jiygu`: the path to the document
and a five-line summary. Then stop.
